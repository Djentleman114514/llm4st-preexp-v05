#!/usr/bin/env python3
"""E1.2 回放：把生成脚本按组串行跑一遍 Playwright，落回放结果与 run_record。

用法：
  python e0_e1_memberA/e1_pipeline/run_e1_2_replay.py --replays 1

依赖：
  - 前后端已启动（AINONG_FRONTEND_URL / AINONG_BACKEND_URL）
  - 基线 SQL 与账号文件已配置（reset-db.sh 需要的环境变量）
产物：
  runtime/e1_2_replay.json          每组每个脚本的通过/失败与错误摘要
  runtime/e1_2_run_record.jsonl     追加 replay_clean_pass 字段
"""
from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SCRIPTS = ROOT / "e0_e1_memberA/e1_2_scripts"
RESULT = ROOT / "runtime/e1_2_replay.json"
RECORD = ROOT / "runtime/e1_2_run_record.jsonl"


def run_group(group_dir: Path, replays: int) -> list[dict]:
    report = ROOT / "runtime" / f"playwright-{group_dir.name}.json"
    env = dict(os.environ)
    env["LLM4ST_REPLAYS"] = str(replays)
    # 结果走 config 里的 json reporter 输出文件，stdout 在 Windows 下不可靠
    env["LLM4ST_RESULT_JSON"] = str(report)
    if report.exists():
        report.unlink()
    npx = shutil.which("npx") or shutil.which("npx.cmd") or "npx"
    # 目录参数在 testDir='.' 下不稳定，改为显式文件列表（POSIX 分隔符）
    files = [path.resolve().as_posix() for path in sorted(group_dir.glob("*.spec.mjs"))]
    command = [
        npx,
        "playwright",
        "test",
        *files,
    ]
    process = subprocess.run(
        command,
        cwd=ROOT,
        env=env,
        capture_output=True,
        text=True,
        timeout=3600,
    )
    (ROOT / "runtime").mkdir(parents=True, exist_ok=True)
    try:
        data = json.loads(report.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        print(f"  未能读取报告 {report.name}", flush=True)
        return []

    results: list[dict] = []

    def walk(suite: dict) -> None:
        for spec in suite.get("specs", []):
            file_name = spec.get("file", "")
            outcomes = []
            for test in spec.get("tests", []):
                for item in test.get("results", []):
                    outcomes.append(item.get("status"))
                    if item.get("error"):
                        outcomes.append("error")
            passed = bool(outcomes) and all(status == "passed" for status in outcomes)
            results.append(
                {
                    "task_id": Path(file_name).stem.replace(".spec", ""),
                    "group": group_dir.name,
                    "script_path": str(Path(file_name)),
                    "replays": len(outcomes),
                    "outcomes": outcomes,
                    "passed": passed,
                }
            )
        for child in suite.get("suites", []):
            walk(child)

    for suite in data.get("suites", []):
        walk(suite)
    return results


def main() -> int:
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--replays", type=int, default=1)
    cli.add_argument("--groups", default="")
    args = cli.parse_args()

    groups = [item.strip() for item in args.groups.split(",") if item.strip()]
    all_results: list[dict] = []
    for group_dir in sorted(SCRIPTS.iterdir()):
        if not group_dir.is_dir():
            continue
        if groups and group_dir.name not in groups:
            continue
        scripts = list(group_dir.glob("*.spec.mjs"))
        if not scripts:
            continue
        print(f"回放 {group_dir.name}: {len(scripts)} 份", flush=True)
        all_results.extend(run_group(group_dir, args.replays))

    RESULT.write_text(json.dumps(all_results, ensure_ascii=False, indent=2), encoding="utf-8")

    RECORD.parent.mkdir(parents=True, exist_ok=True)
    with RECORD.open("a", encoding="utf-8") as handle:
        for item in all_results:
            handle.write(
                json.dumps(
                    {
                        "exp_id": "E1.2",
                        "run_id": f"e1_2_replay_{item['group'].lower().replace('-', '_')}_{item['task_id']}",
                        "task_id": item["task_id"],
                        "group": item["group"],
                        "model": os.environ.get("E1_MODEL", "deepseek-flash"),
                        "thinking_mode": os.environ.get("E1_THINKING", "off"),
                        "script_path": item["script_path"],
                        "replay_clean_pass": item["passed"],
                        "replay_clean_runs": item["replays"],
                        "wall_ms": 0,
                        "timestamp_utc": datetime.now(timezone.utc).isoformat(timespec="seconds"),
                    },
                    ensure_ascii=False,
                )
                + "\n"
            )

    total = len(all_results)
    passed = sum(1 for item in all_results if item["passed"])
    print(f"回放完成 {total} 份，通过 {passed} 份（{passed}/{total}）")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
