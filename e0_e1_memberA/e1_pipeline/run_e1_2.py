#!/usr/bin/env python3
"""E1.2 下游生成：把四组表征各喂给同一个脚本生成器，产出可回放的 .spec.mjs。

前置：先跑 run_e1_1.py，产出 e1_1_representations/<group>/<task_id>.json。

用法：
  python e0_e1_memberA/e1_pipeline/run_e1_2.py --groups E1-A,E1-B,E1-C-noDep,E1-C --concurrency 5

产物：
  e0_e1_memberA/e1_2_scripts/<group>/<task_id>.spec.mjs
  runtime/e1_2_run_record.jsonl
"""
from __future__ import annotations

import argparse
import json
import os
import re
import subprocess
import sys
import tempfile
import threading
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
from prompts import build_gen_messages  # noqa: E402
from run_e1_1 import call_model  # noqa: E402

SCRIPTS = ROOT / "e0_e1_memberA/e1_2_scripts"
RECORD = ROOT / "runtime/e1_2_run_record.jsonl"
_lock = threading.Lock()

CODE_BLOCK = re.compile(r"```(?:javascript|js|mjs)?\s*\n(.*?)```", re.S)


def load_tasks() -> list[dict]:
    manifest = json.loads((ROOT / "frozen/tasks_frozen.json").read_text(encoding="utf-8"))
    return manifest["tasks"]


def read_text(path: str) -> str | None:
    target = ROOT / path
    if not target.is_file() or target.stat().st_size == 0:
        return None
    return target.read_text(encoding="utf-8")


def representation(group: str, task_id: str) -> str | None:
    path = ROOT / f"e0_e1_memberA/e1_1_representations/{group}/{task_id}.json"
    if not path.is_file():
        return None
    data = json.loads(path.read_text(encoding="utf-8"))
    return data.get("representation")


def extract_code(text: str) -> str:
    match = CODE_BLOCK.search(text)
    code = match.group(1) if match else text
    return code.strip() + "\n"


def syntax_ok(path: Path) -> bool:
    try:
        result = subprocess.run(
            ["node", "--check", str(path)],
            capture_output=True,
            text=True,
            timeout=60,
        )
        return result.returncode == 0
    except Exception:  # noqa: BLE001
        return False


def generate(task: dict, group: str, spec: dict, context: str, rep: str) -> dict | None:
    messages = build_gen_messages(group, spec["nl_requirement"], context, rep, task.get("app", "ainong"))
    try:
        data, wall_ms = call_model(messages)
    except Exception as error:  # noqa: BLE001
        print(f"FAIL {task['task_id']} {group}: {type(error).__name__}: {error}", file=sys.stderr)
        return None

    choice = data["choices"][0]
    code = extract_code(choice["message"]["content"])
    out = SCRIPTS / group / f"{task['task_id']}.spec.mjs"
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(code, encoding="utf-8")

    usage = data.get("usage", {})
    record = {
        "exp_id": "E1.2",
        "run_id": f"e1_2_{group.lower().replace('-', '_')}_{task['task_id']}",
        "task_id": task["task_id"],
        "group": group,
        "model": data.get("model"),
        "thinking_mode": os.environ.get("E1_THINKING", "off"),
        "script_path": str(out.relative_to(ROOT)),
        "syntax_valid": syntax_ok(out),
        "wall_ms": wall_ms,
        "input_tokens": usage.get("prompt_tokens", 0),
        "cached_input_tokens": usage.get("prompt_cache_hit_tokens", 0),
        "output_tokens": usage.get("completion_tokens", 0),
        "reasoning_output_tokens": usage.get("completion_tokens_details", {}).get("reasoning_tokens", 0),
        "cost_cny": 0,
        "timestamp_utc": datetime.now(timezone.utc).isoformat(timespec="seconds"),
    }
    return record


def main() -> int:
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--groups", default="E1-A,E1-B,E1-C-noDep,E1-C")
    cli.add_argument("--split", default="eval")
    cli.add_argument("--tasks", default="")
    cli.add_argument("--concurrency", type=int, default=5)
    args = cli.parse_args()

    if not os.environ.get("DEEPSEEK_API_KEY"):
        print("缺少 DEEPSEEK_API_KEY", file=sys.stderr)
        return 2

    wanted = {item.strip() for item in args.tasks.split(",") if item.strip()}
    groups = [item.strip() for item in args.groups.split(",") if item.strip()]
    jobs = []
    missing = []
    for task in load_tasks():
        if args.split != "all" and task["split"] != args.split:
            continue
        if wanted and task["task_id"] not in wanted:
            continue
        spec = json.loads((ROOT / task["spec_path"]).read_text(encoding="utf-8"))
        context = read_text(spec["page_context_path"])
        for group in groups:
            rep = representation(group, task["task_id"])
            if context is None or rep is None:
                missing.append(f"{task['task_id']}/{group}")
                continue
            jobs.append((task, group, spec, context, rep))

    print(f"待生成 {len(jobs)} 份；缺上下文或表征 {len(missing)} 项")
    records = []
    with ThreadPoolExecutor(max_workers=args.concurrency) as pool:
        futures = [pool.submit(generate, *job) for job in jobs]
        for future in as_completed(futures):
            record = future.result()
            if record:
                records.append(record)
                with _lock:
                    RECORD.parent.mkdir(parents=True, exist_ok=True)
                    with RECORD.open("a", encoding="utf-8") as handle:
                        handle.write(json.dumps(record, ensure_ascii=False) + "\n")

    valid = sum(1 for item in records if item["syntax_valid"])
    print(f"生成 {len(records)}/{len(jobs)} 份，语法有效 {valid} 份")
    return 0 if len(records) == len(jobs) else 1


if __name__ == "__main__":
    raise SystemExit(main())
