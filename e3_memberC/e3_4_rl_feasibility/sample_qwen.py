"""Sample eight scripts per E3.2 evaluation task from the whitelisted inputs."""
import argparse
import hashlib
import json
import os
import re
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "e0_e1_memberA/e1_pipeline"))
from prompts import GEN_SYSTEM, GEN_USER  # noqa: E402

FENCE = re.compile(r"```(?:javascript|js|mjs)?\s*\n(.*?)```", re.S)
PHONE = re.compile(r"(?<!\d)1[3-9]\d{9}(?!\d)")
LOCAL_ROUTE_RULE = (
    "使用任务的起始路由及页面上下文。齐爱农使用 hash 路由，BookStack 使用普通路径。"
    "页面快照中的日期时间是观测值，涉及相对日期时应根据本轮起点推导。"
)
AINONG_RULE = "应用是齐爱农管理后台，hash 路由；`openSession('depot_admin', '/#/booking/quota')` 这样的写法即可直达页面；"


def digest(text):
    return hashlib.sha256(text.encode()).hexdigest()


def make_payload(task, context, model):
    system = GEN_SYSTEM.replace(AINONG_RULE, LOCAL_ROUTE_RULE)
    if task["app"] == "bookstack":
        system = system.replace(
            'openSession("depot_admin", "/#/booking/quota")',
            'openSession("bookstack_admin", "/")',
        ).replace("Element Plus 的类名（如 `.el-table__body-wrapper tbody tr`）", "上下文实际可见的 DOM 类名")
    if AINONG_RULE in system or (task["app"] == "bookstack" and "/#/" in system):
        raise ValueError("The prompt still contains an app-incompatible route")
    user = GEN_USER.format(
        app=task["app"], requirement=task["nl_requirement"].strip(),
        page_context=PHONE.sub("[合成账号已隐去]", context).strip(),
        group_label="原始需求直供", representation="本轮无中间表征。",
    )
    user += f'\n起始路由：{task["start_url"]}\n角色别名：{", ".join(task["roles_and_sessions"])}\n'
    return {
        "model": model, "messages": [
            {"role": "system", "content": system}, {"role": "user", "content": user},
        ],
        "temperature": 0.7, "max_tokens": 6000, "stream": False, "enable_thinking": False,
    }


def sample(job):
    task_id, index, payload, cache, destination, endpoint, api_key = job
    stem = f"{task_id}-{index:02}"
    serialized = json.dumps(payload, ensure_ascii=False)
    request_path = cache / f"{stem}.request.json"
    response_path = cache / f"{stem}.response.json"
    if request_path.exists() and request_path.read_text() != serialized:
        raise ValueError(f"Input changed for {stem}; use a new run directory")
    request_path.write_text(serialized)
    request = Request(endpoint, data=serialized.encode(), headers={
        "Authorization": f"Bearer {api_key}", "Content-Type": "application/json",
    })
    started = time.monotonic()
    if not response_path.exists():
        for attempt in range(3):
            try:
                with urlopen(request, timeout=180) as response:
                    response_path.write_bytes(response.read())
                break
            except (HTTPError, URLError, TimeoutError) as error:
                transient = not isinstance(error, HTTPError) or error.code in {408, 429, 500, 502, 503, 504}
                if not transient or attempt == 2:
                    return {"task_id": task_id, "sample": index, "error": type(error).__name__,
                            "http_status": getattr(error, "code", None)}
                time.sleep(2 ** (attempt + 1))
    reply = json.loads(response_path.read_text())
    choice = reply["choices"][0]
    content = choice["message"].get("content") or ""
    match = FENCE.search(content)
    code = (match.group(1) if match else content).strip()
    if code:
        code += "\n"
        (destination / f"{stem}.spec.mjs").write_text(code)
    return {
        "task_id": task_id, "sample": index, "model": reply.get("model"), "usage": reply.get("usage", {}),
        "finish_reason": choice.get("finish_reason"), "request_sha256": digest(serialized),
        "script_sha256": digest(code) if code else None, "wall_ms": round((time.monotonic() - started) * 1000),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--runtime", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--contexts", type=Path, help="Optional refreshed context files by task ID")
    parser.add_argument("--tasks", nargs="+", help="Subset of dual-defect evaluation tasks")
    args = parser.parse_args()
    args.runtime.mkdir(parents=True, exist_ok=True)
    args.output.mkdir(parents=True, exist_ok=True)
    tasks = json.loads((ROOT / "frozen/tasks_frozen.json").read_text())["tasks"]
    eligible = {task["task_id"] for task in tasks if task["in_e32_dual_bug_subset"]}
    if args.tasks and not set(args.tasks) <= eligible:
        parser.error("All selected tasks must belong to the dual-defect evaluation subset")
    inputs = json.loads((ROOT / "shared/agent_inputs_whitelist.json").read_text())["tasks"]
    endpoint = os.environ["OPEN_MODEL_BASE_URL"].rstrip("/") + "/chat/completions"
    jobs = []
    for task in inputs:
        task_id = task["task_id"]
        if task_id not in (args.tasks or eligible):
            continue
        context_path = args.contexts / f"{task_id}.md" if args.contexts else None
        if context_path is None or not context_path.is_file():
            context_path = ROOT / task["page_context_path"]
        context = context_path.read_text()
        payload = make_payload(task, context, os.environ["OPEN_MODEL_NAME"])
        jobs.extend((task_id, index, payload, args.runtime, args.output, endpoint,
                     os.environ["OPEN_MODEL_API_KEY"]) for index in range(1, 9))
    with (args.runtime / "generation.jsonl").open("w") as record, ThreadPoolExecutor(max_workers=6) as pool:
        for result in pool.map(sample, jobs):
            record.write(json.dumps(result, ensure_ascii=False) + "\n")
            record.flush()
            print(result["task_id"], result["sample"], result.get("finish_reason", result.get("error")), flush=True)


if __name__ == "__main__":
    main()
