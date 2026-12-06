#!/usr/bin/env python3
"""Summarize adjudicated run records. Run from the scoring workspace."""
import argparse
from collections import defaultdict
import json
from pathlib import Path
from statistics import mean

ROOT = Path(__file__).resolve().parents[1]
COST_FIELDS = ("wall_ms", "input_tokens", "cached_input_tokens", "output_tokens", "reasoning_output_tokens", "cost_cny")


def ratio(numerator, denominator):
    return {"numerator": numerator, "denominator": denominator,
            "rate": numerator / denominator if denominator else None}


def load(path):
    return json.loads(path.read_text(encoding="utf-8"))


def obligations():
    manifest = load(ROOT / "frozen/tasks_frozen.json")
    result = {}
    for task in manifest["tasks"]:
        spec = load(ROOT / task["spec_path"])
        result[task["task_id"]] = tuple(
            {atom["id"] for atom in spec[key]}
            for key in ("required_actions", "required_assertions")
        )
    return result


def summarize_group(records, required, bug_pairs):
    started = set(records)
    assessed = []
    hits = {}
    for task_id, record in records.items():
        actions, assertions = required[task_id]
        if "obligation_observed" in record:
            observed = record["obligation_observed"]
            a, r = set(observed["satisfied_actions"]), set(observed["satisfied_assertions"])
            if not a <= actions or not r <= assertions:
                raise ValueError(f"Unknown obligation ID on {task_id}")
            assessed.append({
                "task_id": task_id,
                "ACR": ratio(len(a), len(actions)),
                "RCR": ratio(len(r), len(assertions)),
                "ICR": ratio(len(a) + len(r), len(actions) + len(assertions)),
            })
        for hit in record.get("replay_bug_hits", []):
            key = (task_id, hit["bug_role"], hit["bug_id"])
            if key in hits:
                raise ValueError(f"Duplicate bug result: {key}")
            if hit["outcome"] == "strict_hit" and record.get("replay_clean_pass") is not True:
                raise ValueError(f"Strict hit requires stable clean pass: {key}")
            hits[key] = hit["outcome"]

    macro = {}
    for key in ("ACR", "RCR", "ICR"):
        rates = [row[key]["rate"] for row in assessed if row[key]["rate"] is not None]
        macro[key] = {"rate": mean(rates) if rates else None, "assessed_tasks": len(rates)}

    defect_groups = {}
    if bug_pairs is not None:
        unexpected = set(hits) - bug_pairs
        if unexpected:
            raise ValueError(f"Bug results absent from the frozen plan: {sorted(unexpected)}")
        for role in sorted({key[1] for key in bug_pairs}):
            planned = {key for key in bug_pairs if key[1] == role}
            row = ratio(sum(hits.get(key) == "strict_hit" for key in planned), len(planned))
            row["unevaluable"] = sum(hits.get(key) in (None, "unevaluable") for key in planned)
            defect_groups[role] = row

    return {
        "started_tasks": len(started),
        "unassessed_obligations": len(started) - len(assessed),
        "GSR": ratio(sum(record.get("syntax_valid") is True for record in records.values()), len(started)),
        "strict_clean_replay": ratio(sum(record.get("replay_clean_pass") is True for record in records.values()), len(started)),
        "FIAR": ratio(sum(row["ICR"]["rate"] == 1 for row in assessed), len(started)),
        "coverage_macro": macro,
        "coverage_by_task": assessed,
        "strict_bug_detection": defect_groups if bug_pairs is not None else None,
        "cost": {
            key: {"total": sum(record.get(key, 0) for record in records.values()),
                  "reported_tasks": sum(key in record for record in records.values())}
            for key in COST_FIELDS
        },
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("records", type=Path, help="Adjudicated JSONL, one final record per group and task")
    parser.add_argument("--bug-plan", type=Path, help="Frozen JSON array of task_id, bug_role, bug_id")
    args = parser.parse_args()
    required = obligations()
    groups = defaultdict(dict)
    for line in args.records.read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        record = json.loads(line)
        key = tuple(record[field] for field in ("exp_id", "group", "model", "thinking_mode"))
        task_id = record["task_id"]
        if task_id not in required or task_id in groups[key]:
            raise ValueError(f"Unknown or duplicate task in {key}: {task_id}")
        groups[key][task_id] = record

    bug_pairs = None
    if args.bug_plan:
        plan = load(args.bug_plan)
        bug_pairs = {(row["task_id"], row["bug_role"], row["bug_id"]) for row in plan}
        if len(bug_pairs) != len(plan) or any(task not in required for task, _, _ in bug_pairs):
            raise ValueError("Frozen bug plan contains unknown or duplicate pairs")
    fields = ("exp_id", "group", "model", "thinking_mode")
    output = [
        dict(zip(fields, key)) | summarize_group(records, required, bug_pairs)
        for key, records in sorted(groups.items())
    ]
    print(json.dumps(output, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()
