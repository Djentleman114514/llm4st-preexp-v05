#!/usr/bin/env python3
"""导出给生成/评价/修复代理使用的白名单任务输入包。

严格剥离：gold_intent.json、reference_script_path、required_actions、
required_assertions 及任何缺陷描述，确保代理无法读取标准答案或留出缺陷。
"""
import json
import sys
from pathlib import Path

WHITELIST_FIELDS = (
    "task_id",
    "split",
    "app",
    "app_version",
    "route",
    "start_url",
    "roles_and_sessions",
    "nl_requirement",
    "page_context_path",
)


def main() -> None:
    repo = Path(__file__).resolve().parent.parent
    out_path = Path(sys.argv[1]) if len(sys.argv) > 1 else repo / "shared/agent_inputs_whitelist.json"
    frozen = json.loads((repo / "frozen/tasks_frozen.json").read_text())
    exported = []
    for entry in frozen["tasks"]:
        spec = json.loads((repo / entry["spec_path"]).read_text())
        exported.append({k: spec[k] for k in WHITELIST_FIELDS if k in spec})
    out_path.write_text(json.dumps({"version": frozen["version"], "tasks": exported}, ensure_ascii=False, indent=2) + "\n")
    print(f"Exported {len(exported)} whitelisted agent inputs -> {out_path}")


if __name__ == "__main__":
    main()
