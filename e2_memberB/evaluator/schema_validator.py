#!/usr/bin/env python3
"""Schema validator for EvaluatorOutput (B->C contract) and RunRecord logs.

Usage:
    python3 e2_memberB/evaluator/schema_validator.py <json_or_jsonl_or_dir> [--schema evaluator|run_record]
"""

import argparse
import json
from pathlib import Path
import sys

from jsonschema import Draft202012Validator

REPO_ROOT = Path(__file__).resolve().parents[2]
EVALUATOR_SCHEMA_PATH = REPO_ROOT / "contracts" / "evaluator_output.schema.json"
RUN_RECORD_SCHEMA_PATH = REPO_ROOT / "contracts" / "run_record.schema.json"


def _load_validator(schema_path: Path) -> Draft202012Validator:
    schema = json.loads(schema_path.read_text(encoding="utf-8"))
    Draft202012Validator.check_schema(schema)
    return Draft202012Validator(schema)


EVALUATOR_VALIDATOR = _load_validator(EVALUATOR_SCHEMA_PATH)
RUN_RECORD_VALIDATOR = _load_validator(RUN_RECORD_SCHEMA_PATH)


def validate_evaluator_output(payload: dict) -> list[str]:
    """Validate an EvaluatorOutput object against contracts/evaluator_output.schema.json plus invariants."""
    errors = []
    for err in sorted(EVALUATOR_VALIDATOR.iter_errors(payload), key=lambda e: list(e.absolute_path)):
        path = ".".join(str(p) for p in err.absolute_path) or "<root>"
        errors.append(f"{path}: {err.message}")

    # Additional semantic invariants required for Member C downstream integration
    if isinstance(payload, dict):
        units = payload.get("unit_results")
        if isinstance(units, list):
            seen_ids = set()
            for idx, unit in enumerate(units):
                if not isinstance(unit, dict):
                    continue
                uid = unit.get("unit_id")
                if uid in seen_ids:
                    errors.append(f"unit_results[{idx}].unit_id: duplicate unit_id '{uid}'")
                seen_ids.add(uid)
                spans = unit.get("fragment_spans") or []
                for s_idx, span in enumerate(spans):
                    if isinstance(span, dict):
                        sl = span.get("start_line")
                        el = span.get("end_line")
                        if isinstance(sl, int) and isinstance(el, int) and el < sl:
                            errors.append(
                                f"unit_results[{idx}].fragment_spans[{s_idx}]: end_line ({el}) < start_line ({sl})"
                            )
                dtypes = unit.get("deviation_types") or []
                status = unit.get("status")
                if status == "satisfied" and any(d != "none" for d in dtypes):
                    errors.append(
                        f"unit_results[{idx}]: status='satisfied' conflicts with deviation_types={dtypes}"
                    )
                if status in ("violated", "missing") and (not dtypes or dtypes == ["none"]):
                    errors.append(
                        f"unit_results[{idx}]: status='{status}' must include a non-'none' deviation_type"
                    )
    return errors


def validate_run_record(payload: dict) -> list[str]:
    """Validate one RunRecord object against contracts/run_record.schema.json."""
    errors = []
    for err in sorted(RUN_RECORD_VALIDATOR.iter_errors(payload), key=lambda e: list(e.absolute_path)):
        path = ".".join(str(p) for p in err.absolute_path) or "<root>"
        errors.append(f"{path}: {err.message}")
    return errors


def validate_path(target: Path, kind: str) -> tuple[int, int, list[str]]:
    validator_fn = validate_evaluator_output if kind == "evaluator" else validate_run_record
    files = sorted(target.rglob("*.json*")) if target.is_dir() else [target]
    checked = 0
    failed = 0
    messages = []

    for fpath in files:
        if fpath.name == "manifest.json" or fpath.name.startswith("."):
            continue
        if kind == "evaluator" and "run_record" in fpath.name:
            continue
        if kind == "run_record" and fpath.suffix != ".jsonl" and "run_record" not in fpath.name:
            continue
        if fpath.suffix == ".jsonl":
            for lineno, line in enumerate(fpath.read_text(encoding="utf-8").splitlines(), 1):
                line = line.strip()
                if not line:
                    continue
                checked += 1
                obj = json.loads(line)
                errs = validator_fn(obj)
                if errs:
                    failed += 1
                    messages.append(f"{fpath}:{lineno}: " + "; ".join(errs))
        elif fpath.suffix == ".json":
            checked += 1
            obj = json.loads(fpath.read_text(encoding="utf-8"))
            errs = validator_fn(obj)
            if errs:
                failed += 1
                messages.append(f"{fpath}: " + "; ".join(errs))
    return checked, failed, messages


def main() -> int:
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("target", type=Path, help="JSON file, JSONL file, or directory to validate")
    cli.add_argument("--schema", choices=("evaluator", "run_record"), default="evaluator")
    args = cli.parse_args()

    checked, failed, messages = validate_path(args.target, args.schema)
    for msg in messages:
        print(f"[FAIL] {msg}", file=sys.stderr)
    print(f"Schema validation ({args.schema}): checked={checked}, passed={checked - failed}, failed={failed}")
    return 1 if failed > 0 or checked == 0 else 0


if __name__ == "__main__":
    raise SystemExit(main())
