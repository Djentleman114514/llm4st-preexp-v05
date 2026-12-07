#!/usr/bin/env python3
"""Member B Gate 1 Deliverable: Sealed E2-D (and E2-A/B/C) Semantic Alignment Evaluator CLI.

Strictly conforms to:
  - contracts/evaluator_output.schema.json (B -> C sole interface contract)
  - contracts/run_record.schema.json (optional unified experiment log append)
  - Zero-leakage whitelist input policy (never reads gold_intent.json / reference.spec.mjs / bugs)

Example usage for Member C (E3.1 / E3.2 / E3.3 / E3.4):
    python3 e2_memberB/evaluator/e2d_evaluator.py \\
      --task-id BS-E01 \\
      --script path/to/candidate.spec.mjs \\
      --script-id cand_01 \\
      --method E2-D \\
      --provider deepseek \\
      --model deepseek-flash \\
      --thinking off \\
      --out runtime/e2d_BS-E01_cand01.json \\
      --run-record runtime/e2_run_record.jsonl
"""

import argparse
from datetime import datetime, timezone
import json
from pathlib import Path
import sys

# Ensure sibling modules resolve cleanly regardless of caller CWD
sys.path.insert(0, str(Path(__file__).resolve().parent))

from e2_evaluators import evaluate_script, run_ast_slicer  # noqa: E402
from llm_client import estimate_cost_cny  # noqa: E402
from schema_validator import validate_evaluator_output, validate_run_record  # noqa: E402


def build_run_record(
    *,
    exp_id: str,
    run_id: str,
    output: dict,
    script_path: Path,
    thinking_mode: str,
    syntax_valid: bool,
) -> dict:
    usage = output.get("usage") or {}
    effective_thinking = "n/a" if output["method"] == "E2-A" else ("off" if output["method"] == "E2-C" else thinking_mode)
    cost = 0.0 if output["method"] == "E2-A" else estimate_cost_cny(output["model"], usage)
    record = {
        "exp_id": exp_id,
        "run_id": run_id,
        "task_id": output["task_id"],
        "group": output["method"],
        "model": output["model"],
        "thinking_mode": effective_thinking,
        "script_path": str(script_path),
        "syntax_valid": syntax_valid,
        "replay_clean_pass": None,
        "wall_ms": float(usage.get("wall_ms", 0.0)),
        "input_tokens": int(usage.get("input_tokens", 0)),
        "cached_input_tokens": int(usage.get("cached_input_tokens", 0)),
        "output_tokens": int(usage.get("output_tokens", 0)),
        "reasoning_output_tokens": int(usage.get("reasoning_output_tokens", 0)),
        "cost_cny": cost,
        "timestamp_utc": datetime.now(timezone.utc).isoformat(),
    }
    errs = validate_run_record(record)
    if errs:
        raise RuntimeError(f"RunRecord schema validation failed: {errs}")
    return record


def main() -> int:
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--task-id", required=True, help="Frozen task ID (e.g. BS-E01, AN-E06)")
    cli.add_argument("--script", required=True, type=Path, help="Path to candidate Playwright .mjs/.js/.ts script")
    cli.add_argument("--script-id", default=None, help="Stable script identifier (defaults to script filename stem)")
    cli.add_argument("--method", choices=("E2-A", "E2-B", "E2-C", "E2-D"), default="E2-D")
    cli.add_argument("--provider", choices=("deepseek", "open_model"), default="deepseek")
    cli.add_argument("--model", default=None, help="Override model name (default: deepseek-flash or OPEN_MODEL_NAME)")
    cli.add_argument("--thinking", choices=("off", "on"), default="off", help="Thinking mode for E2-B/E2-D (E2-C always off)")
    cli.add_argument("--whitelist", type=Path, default=None, help="Optional custom agent_inputs_whitelist.json path")
    cli.add_argument("--out", type=Path, default=None, help="Write validated EvaluatorOutput JSON to this path")
    cli.add_argument("--run-record", type=Path, default=None, help="Append validated RunRecord JSONL entry to this path")
    cli.add_argument("--exp-id", default="E2", help="exp_id field for RunRecord (default: E2)")
    args = cli.parse_args()

    output = evaluate_script(
        task_id=args.task_id,
        script_path=args.script,
        script_id=args.script_id,
        method=args.method,
        provider=args.provider,
        model=args.model,
        thinking_mode=args.thinking,
        whitelist_path=args.whitelist,
    )
    errs = validate_evaluator_output(output)
    if errs:
        print(f"[ERROR] Invalid EvaluatorOutput: {errs}", file=sys.stderr)
        return 1

    rendered = json.dumps(output, ensure_ascii=False, indent=2) + "\n"
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(rendered, encoding="utf-8")
    else:
        sys.stdout.write(rendered)

    if args.run_record:
        sliced = run_ast_slicer(args.script)
        run_id = f"{args.exp_id}_{output['method']}_{output['task_id']}_{output['script_id']}_{output['model']}"
        rec = build_run_record(
            exp_id=args.exp_id,
            run_id=run_id,
            output=output,
            script_path=args.script,
            thinking_mode=args.thinking,
            syntax_valid=bool(sliced.get("syntax_valid", True)),
        )
        args.run_record.parent.mkdir(parents=True, exist_ok=True)
        with args.run_record.open("a", encoding="utf-8") as fh:
            fh.write(json.dumps(rec, ensure_ascii=False) + "\n")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
