#!/usr/bin/env python3
"""Metrics calculator for Member B E2 experiments (controlled & real sets evaluated separately).

Computes all required V0.5 metrics:
  - Script-level AND task-level aggregated deviation detection Precision / Recall / F1
    (never misreporting 60 derived scripts as 60 independent tasks!)
  - Per-category deviation detection F1 (assertion_missing, object_mismatch, condition_weakened, temporal_order_error)
  - Exact deviation-type match rate on faulty scripts
  - Correct reference acceptance rate & semantic-equivalent acceptance rate (false-positive check)
  - Deviation localization accuracy (whether predicted fragment_spans overlap ground-truth faulty line range)
  - Slicing missed warning rate (slicing_missed_warning)
  - Token, cache-hit, wall-clock latency, and estimated CNY cost breakdown per method & model
  - Strict separation of unseen_family vs e0_cross_entity_transfer
"""

import argparse
from collections import defaultdict
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from llm_client import estimate_cost_cny  # noqa: E402


def safe_div(a: float, b: float) -> float:
    return a / b if b > 0 else 0.0


def prf1(tp: int, fp: int, fn: int) -> dict:
    p = safe_div(tp, tp + fp)
    r = safe_div(tp, tp + fn)
    f1 = safe_div(2 * p * r, p + r)
    return {"tp": tp, "fp": fp, "fn": fn, "precision": round(p, 4), "recall": round(r, 4), "f1": round(f1, 4)}


def spans_overlap(pred_spans: list[dict], gt_span: list[int] | None, tolerance: int = 3) -> bool:
    if not gt_span or len(gt_span) != 2:
        return False
    gs, ge = int(gt_span[0]), int(gt_span[1])
    for sp in pred_spans:
        ps, pe = int(sp.get("start_line", 0)), int(sp.get("end_line", 0))
        if ps <= ge + tolerance and pe >= gs - tolerance:
            return True
    return False


def compute_metrics(manifest_path: Path, eval_dir: Path, model_dir: str, methods: list[str]) -> dict:
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    items = manifest.get("items") or []
    dataset_kind = manifest.get("dataset_kind", "controlled")
    tasks_present = sorted({it["task_id"] for it in items})

    results_by_method = {}
    base_model_dir = model_dir.split("__think_")[0]
    for method in methods:
        if method == "E2-A":
            mdir = eval_dir / "rule-static-v1" / method
        elif method == "E2-C":
            cand1 = eval_dir / model_dir / method
            cand2 = eval_dir / base_model_dir / method
            mdir = cand1 if cand1.is_dir() else cand2
        else:
            mdir = eval_dir / model_dir / method
        if not mdir.is_dir():
            continue

        tp = fp = fn = tn = 0
        per_task_counts = defaultdict(lambda: {"tp": 0, "fp": 0, "fn": 0, "tn": 0})
        correct_ref_ok = correct_ref_n = 0
        equiv_ok = equiv_n = 0
        type_match_hits = type_match_n = 0
        loc_hits = loc_n = 0
        slicing_warn_n = 0
        evaluated_n = 0

        # Per deviation-type binary detection stats across ALL scripts
        dev_types_list = ["assertion_missing", "object_mismatch", "condition_weakened", "temporal_order_error"]
        per_type_cm = {dt: {"tp": 0, "fp": 0, "fn": 0} for dt in dev_types_list}

        # Usage accumulators
        total_wall_ms = 0.0
        total_in = total_cached = total_out = total_reason = 0
        total_cost = 0.0
        actual_model = ""

        # Family relation split
        by_family = defaultdict(lambda: {"tp": 0, "fp": 0, "fn": 0, "tn": 0, "n": 0})

        item_details = []
        for it in items:
            tid = it["task_id"]
            sid = it["script_id"]
            fpath = mdir / f"{tid}__{sid}.json"
            if not fpath.is_file():
                continue
            pred = json.loads(fpath.read_text(encoding="utf-8"))
            evaluated_n += 1
            actual_model = pred.get("model", actual_model)

            gt_has_dev = bool(it["expected_has_deviation"])
            pred_has_dev = bool(pred.get("has_deviation"))
            gt_class = it.get("sample_class", "")
            gt_dev_types = set(it.get("expected_deviation_types") or []) - {"none"}
            fam = it.get("family_relation", "unseen_family")

            pred_dev_types = set()
            pred_fault_spans = []
            for u in pred.get("unit_results") or []:
                u_dts = [d for d in (u.get("deviation_types") or []) if d != "none"]
                if u_dts or u.get("status") in ("violated", "missing"):
                    pred_dev_types.update(u_dts)
                    pred_fault_spans.extend(u.get("fragment_spans") or [])

            if gt_has_dev and pred_has_dev:
                tp += 1
                per_task_counts[tid]["tp"] += 1
                by_family[fam]["tp"] += 1
            elif (not gt_has_dev) and pred_has_dev:
                fp += 1
                per_task_counts[tid]["fp"] += 1
                by_family[fam]["fp"] += 1
            elif gt_has_dev and (not pred_has_dev):
                fn += 1
                per_task_counts[tid]["fn"] += 1
                by_family[fam]["fn"] += 1
            else:
                tn += 1
                per_task_counts[tid]["tn"] += 1
                by_family[fam]["tn"] += 1
            by_family[fam]["n"] += 1

            if gt_class == "correct_ref":
                correct_ref_n += 1
                if not pred_has_dev:
                    correct_ref_ok += 1
            elif gt_class == "semantic_equivalent":
                equiv_n += 1
                if not pred_has_dev:
                    equiv_ok += 1

            for dt in dev_types_list:
                in_gt = dt in gt_dev_types
                in_pred = dt in pred_dev_types
                if in_gt and in_pred:
                    per_type_cm[dt]["tp"] += 1
                elif (not in_gt) and in_pred:
                    per_type_cm[dt]["fp"] += 1
                elif in_gt and (not in_pred):
                    per_type_cm[dt]["fn"] += 1

            loc_hit = None
            type_hit = None
            if gt_has_dev:
                type_match_n += 1
                type_hit = bool(gt_dev_types & pred_dev_types)
                if type_hit:
                    type_match_hits += 1
                gt_span = it.get("fault_line_span")
                if gt_span:
                    loc_n += 1
                    # For assertion_missing where code was deleted, accept adjacent line span OR empty/nearby anchor
                    loc_hit = spans_overlap(pred_fault_spans, gt_span, tolerance=5)
                    if loc_hit:
                        loc_hits += 1

            if pred.get("slicing_missed_warning"):
                slicing_warn_n += 1

            usage = pred.get("usage") or {}
            total_wall_ms += float(usage.get("wall_ms", 0.0))
            total_in += int(usage.get("input_tokens", 0))
            total_cached += int(usage.get("cached_input_tokens", 0))
            total_out += int(usage.get("output_tokens", 0))
            total_reason += int(usage.get("reasoning_output_tokens", 0))
            if method != "E2-A":
                total_cost += estimate_cost_cny(actual_model, usage)

            item_details.append({
                "task_id": tid,
                "script_id": sid,
                "sample_class": gt_class,
                "gt_has_dev": gt_has_dev,
                "pred_has_dev": pred_has_dev,
                "gt_dev_types": sorted(gt_dev_types),
                "pred_dev_types": sorted(pred_dev_types),
                "overall_semantic_score": pred.get("overall_semantic_score"),
                "type_hit": type_hit,
                "loc_hit": loc_hit,
                "slicing_missed_warning": bool(pred.get("slicing_missed_warning")),
            })

        # Task-level macro aggregation (mean of per-task P / R / F1 across original tasks)
        task_p_list, task_r_list, task_f1_list = [], [], []
        per_task_summary = {}
        for tid in sorted(per_task_counts.keys()):
            c = per_task_counts[tid]
            st = prf1(c["tp"], c["fp"], c["fn"])
            per_task_summary[tid] = {**c, **st}
            task_p_list.append(st["precision"])
            task_r_list.append(st["recall"])
            task_f1_list.append(st["f1"])

        task_macro = {
            "num_tasks": len(per_task_counts),
            "precision": round(safe_div(sum(task_p_list), len(task_p_list)), 4),
            "recall": round(safe_div(sum(task_r_list), len(task_r_list)), 4),
            "f1": round(safe_div(sum(task_f1_list), len(task_f1_list)), 4),
        }

        results_by_method[method] = {
            "method": method,
            "model": actual_model or ("rule-static-v1" if method == "E2-A" else model_dir),
            "evaluated_scripts": evaluated_n,
            "num_original_tasks": len(per_task_counts),
            "micro_deviation_detection": {**prf1(tp, fp, fn), "tn": tn, "accuracy": round(safe_div(tp + tn, evaluated_n), 4)},
            "task_macro_deviation_detection": task_macro,
            "per_deviation_type_f1": {dt: prf1(v["tp"], v["fp"], v["fn"]) for dt, v in per_type_cm.items()},
            "correct_ref_acceptance": {"passed": correct_ref_ok, "total": correct_ref_n, "rate": round(safe_div(correct_ref_ok, correct_ref_n), 4)},
            "semantic_equiv_acceptance": {"passed": equiv_ok, "total": equiv_n, "rate": round(safe_div(equiv_ok, equiv_n), 4)},
            "fault_type_match_rate": {"hits": type_match_hits, "total": type_match_n, "rate": round(safe_div(type_match_hits, type_match_n), 4)},
            "localization_accuracy": {"hits": loc_hits, "total": loc_n, "rate": round(safe_div(loc_hits, loc_n), 4)},
            "slicing_missed_warning_rate": {"flagged": slicing_warn_n, "total": evaluated_n, "rate": round(safe_div(slicing_warn_n, evaluated_n), 4)},
            "by_family_relation": {
                fam: {**v, **prf1(v["tp"], v["fp"], v["fn"])} for fam, v in by_family.items()
            },
            "cost_and_latency": {
                "total_wall_ms": round(total_wall_ms, 1),
                "mean_wall_ms": round(safe_div(total_wall_ms, evaluated_n), 1),
                "input_tokens": total_in,
                "cached_input_tokens": total_cached,
                "cache_hit_ratio": round(safe_div(total_cached, total_in), 4),
                "output_tokens": total_out,
                "reasoning_output_tokens": total_reason,
                "estimated_cost_cny": round(total_cost, 6),
            },
            "per_task": per_task_summary,
            "items": item_details,
        }

    return {
        "dataset_kind": dataset_kind,
        "manifest": str(manifest_path),
        "model_dir": model_dir,
        "original_tasks": tasks_present,
        "total_manifest_scripts": len(items),
        "methods": results_by_method,
    }


def main() -> int:
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--manifest", required=True, type=Path)
    cli.add_argument("--eval-dir", required=True, type=Path)
    cli.add_argument("--model-dir", required=True, help="Model subdirectory under eval-dir (e.g. deepseek-flash__think_off)")
    cli.add_argument("--methods", nargs="+", default=["E2-A", "E2-B", "E2-C", "E2-D"])
    cli.add_argument("--out", type=Path, default=None)
    args = cli.parse_args()

    summary = compute_metrics(args.manifest, args.eval_dir, args.model_dir, args.methods)
    text = json.dumps(summary, ensure_ascii=False, indent=2) + "\n"
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(text, encoding="utf-8")
    else:
        sys.stdout.write(text)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
