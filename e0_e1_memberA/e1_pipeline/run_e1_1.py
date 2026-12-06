#!/usr/bin/env python3
"""E1.1 四组意图表征：26 条任务 × 4 组（非思考模式，5 并发）。

用法示例：
  python e0_e1_memberA/e1_pipeline/run_e1_1.py --dry-run          # 只渲染 prompt，不调模型
  python e0_e1_memberA/e1_pipeline/run_e1_1.py --concurrency 5    # 正式跑

产物：
  e0_e1_memberA/e1_1_representations/<group>/<task_id>.json   单次表征 + meta
  runtime/e1_1_run_record.jsonl                                按 contracts/run_record.schema.json
"""
from __future__ import annotations

import argparse
import json
import os
import sys
import threading
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(Path(__file__).resolve().parent))
from prompts import GROUP_SPECS, build_messages  # noqa: E402

API_KEY = os.environ.get("DEEPSEEK_API_KEY", "")
BASE_URL = os.environ.get("DEEPSEEK_BASE_URL", "https://api.deepseek.com/v1").rstrip("/")
MODEL = os.environ.get("E1_MODEL", "deepseek-flash")
THINKING = os.environ.get("E1_THINKING", "off")
MAX_TOKENS = int(os.environ.get("E1_MAX_TOKENS", "4000"))
TEMPERATURE = float(os.environ.get("E1_TEMPERATURE", "0"))
TIMEOUT = int(os.environ.get("E1_TIMEOUT", "180"))
RETRIES = int(os.environ.get("E1_RETRIES", "2"))
# 可选：不同网关对「关闭思考」的字段不同，用 JSON 覆盖，例如
#   E1_THINKING_PARAM='{"thinking": {"type": "disabled"}}'
THINKING_PARAM = json.loads(os.environ.get("E1_THINKING_PARAM", "{}") or "{}")

RUNS = ROOT / "e0_e1_memberA/e1_1_representations"
RECORD = ROOT / "runtime/e1_1_run_record.jsonl"
_lock = threading.Lock()


def load_tasks() -> list[dict]:
    manifest = json.loads((ROOT / "frozen/tasks_frozen.json").read_text(encoding="utf-8"))
    return manifest["tasks"]


def read_context(spec: dict) -> str | None:
    path = ROOT / spec["page_context_path"]
    if not path.is_file() or path.stat().st_size == 0:
        return None
    return path.read_text(encoding="utf-8")


def call_model(messages: list[dict]) -> tuple[dict, int]:
    payload = {
        "model": MODEL,
        "messages": messages,
        "temperature": TEMPERATURE,
        "max_tokens": MAX_TOKENS,
        "stream": False,
    }
    payload.update(THINKING_PARAM)
    body = json.dumps(payload).encode("utf-8")
    request = urllib.request.Request(
        f"{BASE_URL}/chat/completions",
        data=body,
        headers={
            "Authorization": f"Bearer {API_KEY}",
            "Content-Type": "application/json",
        },
    )
    started = time.time()
    with urllib.request.urlopen(request, timeout=TIMEOUT) as response:
        data = json.loads(response.read().decode("utf-8"))
    return data, int((time.time() - started) * 1000)


def run_one(task: dict, group: str, spec: dict, context: str, dry_run: bool) -> dict | None:
    requirement = spec["nl_requirement"]
    messages = build_messages(group, requirement, context)
    if dry_run:
        out = ROOT / "runtime/dryrun" / group
        out.mkdir(parents=True, exist_ok=True)
        (out / f"{task['task_id']}.json").write_text(
            json.dumps(messages, ensure_ascii=False, indent=2), encoding="utf-8"
        )
        return None

    last_error = None
    for attempt in range(RETRIES + 1):
        try:
            data, wall_ms = call_model(messages)
            choice = data["choices"][0]
            usage = data.get("usage", {})
            record = {
                "exp_id": "E1.1",
                "run_id": f"e1_1_{group.lower().replace('-', '_')}_{task['task_id']}",
                "task_id": task["task_id"],
                "group": group,
                "model": data.get("model", MODEL),
                "thinking_mode": THINKING,
                "wall_ms": wall_ms,
                "input_tokens": usage.get("prompt_tokens", 0),
                "cached_input_tokens": usage.get("prompt_cache_hit_tokens", 0),
                "output_tokens": usage.get("completion_tokens", 0),
                "reasoning_output_tokens": usage.get("completion_tokens_details", {}).get(
                    "reasoning_tokens", 0
                ),
                "cost_cny": 0,
                "timestamp_utc": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            }
            out = RUNS / group / f"{task['task_id']}.json"
            out.parent.mkdir(parents=True, exist_ok=True)
            out.write_text(
                json.dumps(
                    {
                        "task_id": task["task_id"],
                        "group": group,
                        "model": record["model"],
                        "thinking_mode": THINKING,
                        "attempt": attempt,
                        "representation": choice["message"]["content"],
                        "finish_reason": choice.get("finish_reason"),
                        "usage": usage,
                    },
                    ensure_ascii=False,
                    indent=2,
                ),
                encoding="utf-8",
            )
            return record
        except Exception as error:  # noqa: BLE001
            last_error = f"{type(error).__name__}: {error}"
            time.sleep(1.5 * (attempt + 1))
    print(f"FAIL {task['task_id']} {group}: {last_error}", file=sys.stderr)
    return None


def main() -> int:
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--groups", default="E1-A,E1-B,E1-C-noDep,E1-C")
    cli.add_argument("--split", default="all", help="all|dev|eval")
    cli.add_argument("--tasks", default="", help="逗号分隔的 task_id，只跑这些")
    cli.add_argument("--concurrency", type=int, default=5)
    cli.add_argument("--dry-run", action="store_true")
    args = cli.parse_args()

    if not args.dry_run and not API_KEY:
        print("缺少 DEEPSEEK_API_KEY：请设置环境变量或先用 --dry-run", file=sys.stderr)
        return 2

    wanted = {item.strip() for item in args.tasks.split(",") if item.strip()}
    tasks = [
        task
        for task in load_tasks()
        if (args.split == "all" or task["split"] == args.split)
        and (not wanted or task["task_id"] in wanted)
    ]
    groups = [item.strip() for item in args.groups.split(",") if item.strip()]
    for group in groups:
        if group not in GROUP_SPECS:
            print(f"未知分组: {group}", file=sys.stderr)
            return 2

    pairs: list[tuple[dict, str, dict, str]] = []
    skipped: list[str] = []
    for task in tasks:
        spec = json.loads((ROOT / task["spec_path"]).read_text(encoding="utf-8"))
        context = read_context(spec)
        if context is None:
            skipped.append(task["task_id"])
            continue
        for group in groups:
            pairs.append((task, group, spec, context))

    print(f"任务 {len(tasks)} 条，缺页面上下文跳过 {len(skipped)} 条：{','.join(skipped) or '-'}")
    print(f"待执行 {len(pairs)} 次（{len(tasks) - len(skipped)} × {len(groups)}）")

    records: list[dict] = []
    with ThreadPoolExecutor(max_workers=args.concurrency) as pool:
        futures = [
            pool.submit(run_one, task, group, spec, context, args.dry_run) for task, group, spec, context in pairs
        ]
        for future in as_completed(futures):
            record = future.result()
            if record:
                records.append(record)
                with _lock:
                    RECORD.parent.mkdir(parents=True, exist_ok=True)
                    with RECORD.open("a", encoding="utf-8") as handle:
                        handle.write(json.dumps(record, ensure_ascii=False) + "\n")

    if args.dry_run:
        print("dry-run 完成，prompt 落在 runtime/dryrun/<group>/")
        return 0

    total_in = sum(item["input_tokens"] for item in records)
    total_cached = sum(item["cached_input_tokens"] for item in records)
    total_out = sum(item["output_tokens"] for item in records)
    print(f"完成 {len(records)}/{len(pairs)} 次")
    print(f"tokens: in={total_in} cached={total_cached} out={total_out}")
    return 0 if len(records) == len(pairs) else 1


if __name__ == "__main__":
    raise SystemExit(main())
