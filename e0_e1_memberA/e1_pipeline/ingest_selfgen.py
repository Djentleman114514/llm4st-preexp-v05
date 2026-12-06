#!/usr/bin/env python3
"""把 harness 自生成的表征批次落成 E1.1 产物格式。

原 `run_e1_1.py` 走 API；本脚本用于「模型即 harness」的自生成模式：
输入 .local/selfgen/e1_1_batch*.json，输出
  e0_e1_memberA/e1_1_representations/<group>/<task_id>.json
  runtime/e1_1_run_record.jsonl（model=deepseek-harness-selfgen，无 token 计费）
"""
from __future__ import annotations

import glob
import json
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SELFGEN = ROOT / ".local/selfgen"
RUNS = ROOT / "e0_e1_memberA/e1_1_representations"
RECORD = ROOT / "runtime/e1_1_run_record.jsonl"
MODEL = "deepseek-harness-selfgen"


def main() -> int:
    written = 0
    parse_fail = []
    records = []
    for path in sorted(glob.glob(str(SELFGEN / "e1_1_batch*.json"))):
        data = json.loads(Path(path).read_text(encoding="utf-8"))
        for task_id, groups in data["tasks"].items():
            for group, content in groups.items():
                out = RUNS / group / f"{task_id}.json"
                out.parent.mkdir(parents=True, exist_ok=True)
                out.write_text(
                    json.dumps(
                        {
                            "task_id": task_id,
                            "group": group,
                            "model": MODEL,
                            "thinking_mode": "off",
                            "attempt": 0,
                            "representation": content,
                            "finish_reason": "stop",
                        },
                        ensure_ascii=False,
                        indent=2,
                    ),
                    encoding="utf-8",
                )
                written += 1
                if group != "E1-A":
                    body = content.strip()
                    if body.startswith("```"):
                        body = body.split("\n", 1)[1].rsplit("```", 1)[0]
                    try:
                        json.loads(body)
                    except Exception as error:  # noqa: BLE001
                        parse_fail.append(f"{task_id}/{group}: {error}")
                records.append(
                    {
                        "exp_id": "E1.1",
                        "run_id": f"e1_1_{group.lower().replace('-', '_')}_{task_id}",
                        "task_id": task_id,
                        "group": group,
                        "model": MODEL,
                        "thinking_mode": "off",
                        "wall_ms": 0,
                        "cost_cny": 0,
                        "timestamp_utc": datetime.now(timezone.utc).isoformat(timespec="seconds"),
                    }
                )

    RECORD.parent.mkdir(parents=True, exist_ok=True)
    with RECORD.open("a", encoding="utf-8") as handle:
        for record in records:
            handle.write(json.dumps(record, ensure_ascii=False) + "\n")

    print(f"写入 {written} 份表征")
    print(f"JSON 解析失败 {len(parse_fail)} 份: {parse_fail[:5]}")
    return 0 if not parse_fail else 1


if __name__ == "__main__":
    raise SystemExit(main())
