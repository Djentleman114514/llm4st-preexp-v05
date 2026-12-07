#!/usr/bin/env python3
"""Metrics calculator for Member B E2 experiments (controlled & real sets evaluated separately).

Computes all required V0.5 metrics with strict completeness reconciliation:
  - Explicit missing_scripts / missing_script_ids tracking (--strict fails on any missing output)
  - Script-level AND task-level aggregated deviation detection Precision / Recall / F1
    (never misreporting derived scripts as independent tasks!)
  - Per-category deviation detection F1 (assertion_missing, object_mismatch, condition_weakened, temporal_order_error)
  - BOTH deviation-type match definitions reported side-by-side:
      * fault_type_any_overlap_rate (predicted types intersect ground-truth types)
      * fault_type_exact_set_rate   (predicted type set == ground-truth type set, plus extra-tag count)
  - Correct reference acceptance rate & semantic-equivalent acceptance rate (false-positive check)
  - Bounds-checked deviation localization accuracy at tolerance=3 (strict) AND tolerance=5,
    split by faulty_code vs deletion_anchor
  - Slicing missed warning rate (slicing_missed_warning)
  - Token, cache-hit, wall-clock latency, and estimated CNY cost breakdown per method & model
  - Strict separation of unseen_family vs e0_cross_entity_transfer, plus optional --exclude-tasks
"""

import argparse
from collections import defaultdict
import json
from pathlib import Path
import sys

sys.path.insert(0, str(Path(__file__).resolve().parent))
from llm_client import estimate_cost_cny  # noqa: E402

REPO_ROOT = Path(__file__).resolve().parents[2]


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


def compute_metrics(
    manifest_path: Path,
    eval_dir: Path,
    model_dir: str,
    methods: list[str],
    exclude_tasks: set[str] | None = None,
) -> dict:
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    items = manifest.get("items") or []
    if exclude_tasks:
        items = [it for it in items if it["task_id"] not in exclude_tasks]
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

        tp = fp = fn = tn = 0
        per_task_counts = defaultdict(lambda: {"tp": 0, "fp": 0, "fn": 0, "tn": 0})
        correct_ref_ok = correct_ref_n = 0
        equiv_ok = equiv_n = 0
        any_overlap_hits = exact_set_hits = extra_tag_scripts = type_match_n = 0
        loc3_hits = loc5_hits = loc_n = 0
        loc_by_kind = defaultdict(lambda: {"tol3_hits": 0, "tol5_hits": 0, "total": 0})
        oob_gt_spans = []
        slicing_warn_n = 0
        evaluated_n = 0
        missing_ids = []

        dev_types_list = ["assertion_missing", "object_mismatch", "condition_weakened", "temporal_order_error"]
        per_type_cm = {dt: {"tp": 0, "fp": 0, "fn": 0} for dt in dev_types_list}

        total_wall_ms = 0.0
        total_in = total_cached = total_out = total_reason = 0
        total_cost = 0.0
        actual_model = ""

        by_family = defaultdict(lambda: {"tp": 0, "fp": 0, "fn": 0, "tn": 0, "n": 0})

        item_details = []
        for it in items:
            tid = it["task_id"]
            sid = it["script_id"]
            fpath = mdir / f"{tid}__{sid}.json"
            if not fpath.is_file():
                missing_ids.append(f"{tid}__{sid}")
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

            loc3_hit = None
            loc5_hit = None
            type_any_hit = None
            type_exact_hit = None
            if gt_has_dev:
                type_match_n += 1
                type_any_hit = bool(gt_dev_types & pred_dev_types)
                type_exact_hit = gt_dev_types == pred_dev_types
                if type_any_hit:
                    any_overlap_hits += 1
                if type_exact_hit:
                    exact_set_hits += 1
                if type_any_hit and not type_exact_hit and (pred_dev_types - gt_dev_types):
                    extra_tag_scripts += 1

                gt_span = it.get("fault_line_span")
                if gt_span:
                    # Bounds-check gt_span against actual candidate script line count
                    spath = Path(it["script_path"])
                    if not spath.is_absolute():
                        spath = REPO_ROOT / spath
                    if spath.is_file():
                        nlines = len(spath.read_text(encoding="utf-8").splitlines())
                        if gt_span[0] < 1 or gt_span[1] > nlines or gt_span[0] > gt_span[1]:
                            oob_gt_spans.append({"script_id": sid, "gt_span": gt_span, "script_lines": nlines})
                    loc_n += 1
                    loc3_hit = spans_overlap(pred_fault_spans, gt_span, tolerance=3)
                    loc5_hit = spans_overlap(pred_fault_spans, gt_span, tolerance=5)
                    if loc3_hit:
                        loc3_hits += 1
                    if loc5_hit:
                        loc5_hits += 1
                    kind = it.get("fault_span_kind") or "unspecified"
                    loc_by_kind[kind]["total"] += 1
                    if loc3_hit:
                        loc_by_kind[kind]["tol3_hits"] += 1
                    if loc5_hit:
                        loc_by_kind[kind]["tol5_hits"] += 1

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
                "type_hit": type_any_hit,
                "type_exact_hit": type_exact_hit,
                "loc_hit": loc3_hit,
                "loc_hit_tol5": loc5_hit,
                "fault_span_kind": it.get("fault_span_kind"),
                "slicing_missed_warning": bool(pred.get("slicing_missed_warning")),
            })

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

        loc_by_kind_out = {}
        for k, v in loc_by_kind.items():
            loc_by_kind_out[k] = {
                "tol3_hits": v["tol3_hits"],
                "tol3_rate": round(safe_div(v["tol3_hits"], v["total"]), 4),
                "tol5_hits": v["tol5_hits"],
                "tol5_rate": round(safe_div(v["tol5_hits"], v["total"]), 4),
                "total": v["total"],
            }

        results_by_method[method] = {
            "method": method,
            "model": actual_model or ("rule-static-v1" if method == "E2-A" else model_dir),
            "expected_scripts": len(items),
            "evaluated_scripts": evaluated_n,
            "missing_scripts": len(missing_ids),
            "missing_script_ids": missing_ids,
            "complete": len(missing_ids) == 0,
            "num_original_tasks": len(per_task_counts),
            "micro_deviation_detection": {**prf1(tp, fp, fn), "tn": tn, "accuracy": round(safe_div(tp + tn, evaluated_n), 4)},
            "task_macro_deviation_detection": task_macro,
            "per_deviation_type_f1": {dt: prf1(v["tp"], v["fp"], v["fn"]) for dt, v in per_type_cm.items()},
            "correct_ref_acceptance": {"passed": correct_ref_ok, "total": correct_ref_n, "rate": round(safe_div(correct_ref_ok, correct_ref_n), 4)},
            "semantic_equiv_acceptance": {"passed": equiv_ok, "total": equiv_n, "rate": round(safe_div(equiv_ok, equiv_n), 4)},
            "fault_type_match_rate": {"hits": any_overlap_hits, "total": type_match_n, "rate": round(safe_div(any_overlap_hits, type_match_n), 4)},
            "fault_type_any_overlap_rate": {"hits": any_overlap_hits, "total": type_match_n, "rate": round(safe_div(any_overlap_hits, type_match_n), 4)},
            "fault_type_exact_set_rate": {
                "hits": exact_set_hits,
                "total": type_match_n,
                "rate": round(safe_div(exact_set_hits, type_match_n), 4),
                "extra_tag_scripts": extra_tag_scripts,
            },
            "localization_accuracy": {"hits": loc3_hits, "total": loc_n, "rate": round(safe_div(loc3_hits, loc_n), 4), "tolerance_lines": 3},
            "localization_accuracy_tol5": {"hits": loc5_hits, "total": loc_n, "rate": round(safe_div(loc5_hits, loc_n), 4), "tolerance_lines": 5},
            "localization_by_span_kind": loc_by_kind_out,
            "oob_gt_spans": oob_gt_spans,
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
        "excluded_tasks": sorted(exclude_tasks) if exclude_tasks else [],
        "original_tasks": tasks_present,
        "total_manifest_scripts": len(items),
        "all_methods_complete": all(v["complete"] for v in results_by_method.values()),
        "methods": results_by_method,
    }


def main() -> int:
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--manifest", required=True, type=Path)
    cli.add_argument("--eval-dir", required=True, type=Path)
    cli.add_argument("--model-dir", required=True, help="Model subdirectory under eval-dir (e.g. deepseek-flash__think_off)")
    cli.add_argument("--methods", nargs="+", default=["E2-A", "E2-B", "E2-C", "E2-D"])
    cli.add_argument("--exclude-tasks", nargs="*", default=None, help="Optional task_ids to exclude (e.g. BS-E01 BS-E02)")
    cli.add_argument("--strict", action="store_true", help="Exit non-zero if any manifest item is missing or any gt_span is out of bounds")
    cli.add_argument("--out", type=Path, default=None)
    args = cli.parse_args()

    excl = set(args.exclude_tasks) if args.exclude_tasks else None
    summary = compute_metrics(args.manifest, args.eval_dir, args.model_dir, args.methods, exclude_tasks=excl)
    text = json.dumps(summary, ensure_ascii=False, indent=2) + "\n"
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(text, encoding="utf-8")
    else:
        sys.stdout.write(text)

    if args.strict:
        problems = []
        for m, v in summary["methods"].items():
            if v["missing_scripts"] > 0:
                problems.append(f"{m}: missing {v['missing_scripts']} scripts: {v['missing_script_ids'][:5]}")
            if v["oob_gt_spans"]:
                problems.append(f"{m}: {len(v['oob_gt_spans'])} out-of-bounds gt_spans")
        if problems:
            print("[STRICT RECONCILIATION FAILED]\n" + "\n".join(problems), file=sys.stderr)
            return 2
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
