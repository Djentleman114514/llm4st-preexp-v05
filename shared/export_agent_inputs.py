#!/usr/bin/env python3
"""Export task metadata or a standalone pack containing only inputs for agents."""
import argparse
import json
from pathlib import Path
import shutil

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


def write_json(path, payload):
    path.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("output", type=Path, nargs="?")
    parser.add_argument("--app", choices=("ainong", "bookstack"), help="Export one application pilot")
    parser.add_argument("--bundle", type=Path, help="Create a fresh directory with metadata and context files")
    args = parser.parse_args()
    if args.bundle and args.output:
        parser.error("Choose either a metadata output file or --bundle")
    if args.app and not (args.bundle or args.output):
        parser.error("Choose an explicit output for a filtered export")

    repo = Path(__file__).resolve().parents[1]
    frozen = json.loads((repo / "frozen/tasks_frozen.json").read_text(encoding="utf-8"))
    exported = []
    sources = []
    for entry in frozen["tasks"]:
        if args.app and entry["app"] != args.app:
            continue
        spec = json.loads((repo / entry["spec_path"]).read_text(encoding="utf-8"))
        row = {key: spec[key] for key in WHITELIST_FIELDS}
        if args.bundle:
            task_id = Path(row["task_id"])
            if len(task_id.parts) != 1 or task_id.name in ("", ".", ".."):
                raise ValueError(f"Invalid task ID: {task_id}")
            source = Path("frozen/tasks") / task_id / "page_context.md"
            if Path(row["page_context_path"]) != source:
                raise ValueError(f"Unexpected context path for {task_id}")
            resolved = repo / source
            if resolved.resolve() != resolved or not resolved.is_file() or not resolved.stat().st_size:
                raise FileNotFoundError(f"Missing or invalid page context for {task_id}: {source}")
            target = Path("context") / f"{task_id.name}.md"
            sources.append((resolved, target))
            row["page_context_path"] = target.as_posix()
        exported.append(row)

    if args.bundle:
        bundle = args.bundle.resolve()
        if bundle.is_relative_to(repo):
            parser.error("Choose a standalone directory outside the repository")
        bundle.mkdir()
        (bundle / "context").mkdir()
        for source, target in sources:
            shutil.copyfile(source, bundle / target)
        output = bundle / "agent_inputs_whitelist.json"
    else:
        output = args.output or repo / "shared/agent_inputs_whitelist.json"
    scope = {"app": args.app} if args.app else {}
    write_json(output, {"version": frozen["version"], **scope, "tasks": exported})
    print(f"Exported {len(exported)} task inputs to {output}")


if __name__ == "__main__":
    main()
