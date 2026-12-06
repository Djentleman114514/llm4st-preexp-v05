#!/usr/bin/env python3
"""Concurrent batch runner for Member B E2 experiments (dev calibration, eval_controlled, eval_real).

Reads a dataset manifest (JSON) listing candidate scripts to evaluate, runs any subset of
E2-A / E2-B / E2-C / E2-D across one or more models (`deepseek-flash`, `Qwen2.5-Coder-7B-Instruct`),
validates 100% outputs against contracts/evaluator_output.schema.json, and writes:
  - <out_dir>/<model_slug>/<method>/<task_id>__<script_id>.json
  - <out_dir>/run_record.jsonl (validated against contracts/run_record.schema.json)

Supports resumable execution (skips already-validated outputs unless --force is passed).
"""

import argparse
from concurrent.futures import ThreadPoolExecutor, as_completed
import json
from pathlib import Path
import sys
import threading

sys.path.insert(0, str(Path(__file__).resolve().parent))

from e2_evaluators import evaluate_script, run_ast_slicer  # noqa: E402
from e2d_evaluator import build_run_record  # noqa: E402
from llm_client import resolve_provider_config  # noqa: E402
from schema_validator import validate_evaluator_output  # noqa: E402

REPO_ROOT = Path(__file__).resolve().parents[2]
RECORD_LOCK = threading.Lock()


def slugify(text: str) -> str:
    return "".join(ch if ch.isalnum() or ch in ("-", "_", ".") else "_" for ch in text)


def run_one(
    *,
    item: dict,
    method: str,
    provider: str,
    model: str | None,
    thinking_mode: str,
    out_dir: Path,
    run_record_path: Path,
    exp_id: str,
    force: bool,
) -> tuple[str, str, bool, str]:
    task_id = item["task_id"]
    script_id = item["script_id"]
    script_path = Path(item["script_path"])
    if not script_path.is_absolute():
        script_path = REPO_ROOT / script_path

    if method == "E2-A":
        eff_model = "rule-static-v1"
    else:
        eff_model = model or resolve_provider_config(provider=provider)["model"]
    eff_thinking = "n/a" if method == "E2-A" else ("off" if method == "E2-C" else thinking_mode)
    model_dir = f"{slugify(eff_model)}__think_{eff_thinking}" if method in ("E2-B", "E2-D") else slugify(eff_model)
    out_path = out_dir / model_dir / method / f"{task_id}__{script_id}.json"

    if out_path.is_file() and not force:
        existing = json.loads(out_path.read_text(encoding="utf-8"))
        if not validate_evaluator_output(existing):
            return task_id, f"{method}/{script_id}", True, "cached"

    output = evaluate_script(
        task_id=task_id,
        script_path=script_path,
        script_id=script_id,
        method=method,
        provider=provider,
        model=model,
        thinking_mode=thinking_mode,
    )
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(output, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    sliced = run_ast_slicer(script_path)
    run_id = f"{exp_id}_{method}_{task_id}_{script_id}_{slugify(output['model'])}_{eff_thinking}"
    rec = build_run_record(
        exp_id=exp_id,
        run_id=run_id,
        output=output,
        script_path=script_path.relative_to(REPO_ROOT) if script_path.is_relative_to(REPO_ROOT) else script_path,
        thinking_mode=thinking_mode,
        syntax_valid=bool(sliced.get("syntax_valid", True)),
    )
    with RECORD_LOCK:
        run_record_path.parent.mkdir(parents=True, exist_ok=True)
        with run_record_path.open("a", encoding="utf-8") as fh:
            fh.write(json.dumps(rec, ensure_ascii=False) + "\n")

    return (
        task_id,
        f"{method}/{script_id}",
        True,
        f"score={output['overall_semantic_score']:.2f} dev={output['has_deviation']} warn={output['slicing_missed_warning']} ms={output['usage']['wall_ms']:.0f}",
    )


def main() -> int:
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--manifest", required=True, type=Path, help="Manifest JSON with items[]")
    cli.add_argument("--out-dir", required=True, type=Path, help="Output directory (e.g. e2_memberB/eval_controlled)")
    cli.add_argument("--methods", nargs="+", choices=("E2-A", "E2-B", "E2-C", "E2-D"), default=["E2-A", "E2-B", "E2-C", "E2-D"])
    cli.add_argument("--provider", choices=("deepseek", "open_model"), default="deepseek")
    cli.add_argument("--model", default=None)
    cli.add_argument("--thinking", choices=("off", "on"), default="off", help="Thinking mode for E2-B and E2-D")
    cli.add_argument("--concurrency", type=int, default=6)
    cli.add_argument("--exp-id", default="E2")
    cli.add_argument("--only-tasks", nargs="*", default=None, help="Optional subset of task_ids")
    cli.add_argument("--force", action="store_true")
    args = cli.parse_args()

    manifest = json.loads(args.manifest.read_text(encoding="utf-8"))
    items = manifest.get("items") or []
    if args.only_tasks:
        allow = set(args.only_tasks)
        items = [it for it in items if it["task_id"] in allow]
    if not items:
        print("No items matched in manifest.", file=sys.stderr)
        return 1

    run_record_path = args.out_dir / "run_record.jsonl"
    errors = 0

    for method in args.methods:
        workers = 1 if method == "E2-A" else (max(1, min(args.concurrency, 4)) if method == "E2-C" else max(1, args.concurrency))
        print(f"=== Running {method} ({len(items)} scripts, provider={args.provider}, model={args.model or 'default'}, thinking={args.thinking}, workers={workers}) ===", flush=True)
        with ThreadPoolExecutor(max_workers=workers) as pool:
            futs = [
                pool.submit(
                    run_one,
                    item=it,
                    method=method,
                    provider=args.provider,
                    model=args.model,
                    thinking_mode=args.thinking,
                    out_dir=args.out_dir,
                    run_record_path=run_record_path,
                    exp_id=args.exp_id,
                    force=args.force,
                )
                for it in items
            ]
            for fut in as_completed(futs):
                try:
                    tid, label, ok, info = fut.result()
                    print(f"  [OK] {tid} {label}: {info}", flush=True)
                except Exception as exc:
                    errors += 1
                    print(f"  [ERR] {exc}", file=sys.stderr, flush=True)

    print(f"Batch complete. errors={errors}")
    return 1 if errors > 0 else 0


if __name__ == "__main__":
    raise SystemExit(main())
