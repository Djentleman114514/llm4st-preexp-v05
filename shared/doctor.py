#!/usr/bin/env python3
"""Report missing Gate 0 assets and each member's task list."""
import argparse
from collections import Counter
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def present(path):
    target = ROOT / path
    return target.is_file() and target.stat().st_size > 0


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--owner", choices=("memberA", "memberB", "memberC"))
    cli.add_argument("--app", choices=("ainong", "bookstack"))
    args = cli.parse_args()
    manifest = json.loads((ROOT / "frozen/tasks_frozen.json").read_text(encoding="utf-8"))
    counts = Counter()
    problem_count = 0
    for row in manifest["tasks"]:
        if args.owner and row["owner_for_gate0"] != args.owner:
            continue
        if args.app and row["app"] != args.app:
            continue
        spec = json.loads((ROOT / row["spec_path"]).read_text(encoding="utf-8"))
        missing = [
            label for label, key in (("reference", "reference_script_path"), ("context", "page_context_path"))
            if not present(spec[key])
        ]
        counts[row["app"]] += 1
        problem_count += bool(missing)
        result = ", ".join(missing) if missing else "files present"
        print(f'{row["task_id"]}\t{row["split"]}\t{row["owner_for_gate0"]}\t{result}')
    print(f'Dataset state: {manifest["status"]}; tasks: {dict(counts)}; tasks missing files: {problem_count}')
    return int(problem_count > 0)


if __name__ == "__main__":
    raise SystemExit(main())
