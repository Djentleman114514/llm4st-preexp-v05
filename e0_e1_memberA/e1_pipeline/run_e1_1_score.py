#!/usr/bin/env python3
"""E1.1 语义评分（LLM 辅助判定 + 人工抽检口径）。

对每条任务的 4 组表征，逐金标意图单元判定 covered / partial / missing，
并统计「错误新增约束」与「显式依赖召回」。判定模型与生成模型相同（deepseek-flash），
因此本结果属「LLM 辅助初判」，报告里必须与人工抽检一致率一起给出，不能单独当作人工金标。

用法：
  python e0_e1_memberA/e1_pipeline/run_e1_1_score.py --concurrency 5
产物：
  metrics/e1_1_scores.json   逐条判定
  metrics/e1_1_scores.csv    汇总表
"""
from __future__ import annotations

import argparse
import csv
import json
import os
import re
import sys
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
from run_e1_1 import call_model  # noqa: E402

RUNS = ROOT / "e0_e1_memberA/e1_1_representations"
OUT_JSON = ROOT / "metrics/e1_1_scores.json"
OUT_CSV = ROOT / "metrics/e1_1_scores.csv"

JUDGE_SYSTEM = """你是测试意图标注的复核员。你会看到：
1) 一条测试需求的金标意图单元（人工冻结，作为唯一正确答案）；
2) 某方法自动产出的一份「意图表征」。

请逐条判断每个金标意图单元是否被该表征表达出来：
- covered：对象、角色、前置状态、必要操作、预期结果这五个要素齐全，且语义一致；
- partial：提到了该单元，但缺少至少一个要素，或预期结果不可判定；
- missing：完全没有表达。

另外判断两件事：
- added：表征里有没有金标之外的、需求并未要求的业务约束（编造）。有就逐条列出，没有就空数组。
- dependencies：只对金标给出依赖的任务判定。**只有满足下面任一条件才算 expressed=true**：
  (a) 表征里存在独立的依赖结构（例如 dependencies 数组、明确的 from/to 关系字段）；
  (b) 表征中有一句明确的关系陈述，把两个单元的对象或取值绑在一起（例如「回读的 B 必须等于修改前读取的 B」）。
  如果该表征根本没有依赖结构、也没有这种关系陈述，即使能从步骤顺序里推断出先后，也必须判 expressed=false。
- 不要因为表征写得更长、更啰嗦就判得更高；只看金标单元的五要素（对象/角色/前置状态/操作/预期结果）是否齐全且语义一致。

只输出 JSON，不要代码块围栏：
{"units":[{"unit_id":"U1","status":"covered|partial|missing","reason":"不超过30字"}],
 "added":["..."],
 "dependencies":[{"dep_id":"D1","expressed":true,"reason":"不超过30字"}]}
没有依赖时给空数组。"""

JUDGE_USER = """## 任务
{task_id}

## 金标意图单元
{gold_units}

## 金标依赖
{gold_deps}

## 待判定的表征（组别：{group}）
{representation}
"""


def read_representation(group: str, task_id: str) -> str | None:
    path = RUNS / group / f"{task_id}.json"
    if not path.is_file():
        return None
    return json.loads(path.read_text(encoding="utf-8"))["representation"]


def judge(task_id: str, group: str, gold: dict, representation: str) -> dict | None:
    units = [
        {key: unit.get(key, "") for key in ("unit_id", "object", "role", "precondition", "action", "expected_result")}
        for unit in gold.get("intent_units", [])
    ]
    deps = [
        {key: dep.get(key, "") for key in ("dep_id", "from_unit", "to_unit", "type", "constraint")}
        for dep in gold.get("dependencies", [])
    ]
    messages = [
        {"role": "system", "content": JUDGE_SYSTEM},
        {
            "role": "user",
            "content": JUDGE_USER.format(
                task_id=task_id,
                gold_units=json.dumps(units, ensure_ascii=False, indent=1),
                gold_deps=json.dumps(deps, ensure_ascii=False, indent=1) if deps else "（无跨单元依赖）",
                group=group,
                representation=representation.strip()[:12000],
            ),
        },
    ]
    try:
        data, wall_ms = call_model(messages)
        text = data["choices"][0]["message"]["content"].strip()
        match = re.search(r"\{.*\}", text, re.S)
        verdict = json.loads(match.group(0) if match else text)
    except Exception as error:  # noqa: BLE001
        print(f"FAIL judge {task_id}/{group}: {type(error).__name__}: {error}", file=sys.stderr)
        return None

    statuses = {item.get("unit_id"): item.get("status", "missing") for item in verdict.get("units", [])}
    covered = sum(1 for unit in gold.get("intent_units", []) if statuses.get(unit["unit_id"]) == "covered")
    partial = sum(1 for unit in gold.get("intent_units", []) if statuses.get(unit["unit_id"]) == "partial")
    total = len(gold.get("intent_units", []))
    dep_items = verdict.get("dependencies", []) or []
    dep_explicit = sum(1 for item in dep_items if item.get("expressed") is True)
    return {
        "task_id": task_id,
        "group": group,
        "units_total": total,
        "covered": covered,
        "partial": partial,
        "missing": total - covered - partial,
        "recall": round(covered / total, 4) if total else None,
        "soft_recall": round((covered + 0.5 * partial) / total, 4) if total else None,
        "complete": covered == total,
        "added_count": len(verdict.get("added", []) or []),
        "deps_total": len(gold.get("dependencies", [])),
        "deps_expressed": dep_explicit,
        "dep_recall": round(dep_explicit / len(gold["dependencies"]), 4) if gold.get("dependencies") else None,
        "wall_ms": wall_ms,
        "raw_statuses": statuses,
        "added": verdict.get("added", []),
    }


def main() -> int:
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--concurrency", type=int, default=5)
    cli.add_argument("--groups", default="E1-A,E1-B,E1-C-noDep,E1-C")
    args = cli.parse_args()

    if not os.environ.get("DEEPSEEK_API_KEY"):
        print("缺少 DEEPSEEK_API_KEY", file=sys.stderr)
        return 2

    manifest = json.loads((ROOT / "frozen/tasks_frozen.json").read_text(encoding="utf-8"))
    groups = [item.strip() for item in args.groups.split(",") if item.strip()]

    jobs = []
    for task in manifest["tasks"]:
        gold_path = ROOT / task["gold_intent_path"]
        if not gold_path.is_file():
            continue
        gold = json.loads(gold_path.read_text(encoding="utf-8"))
        for group in groups:
            rep = read_representation(group, task["task_id"])
            if rep:
                jobs.append((task["task_id"], group, gold, rep))

    print(f"待判定 {len(jobs)} 条")
    results = []
    with ThreadPoolExecutor(max_workers=args.concurrency) as pool:
        futures = [pool.submit(judge, *job) for job in jobs]
        for future in as_completed(futures):
            item = future.result()
            if item:
                results.append(item)

    results.sort(key=lambda item: (item["group"], item["task_id"]))
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding="utf-8")

    with OUT_CSV.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(
            handle,
            fieldnames=[
                "group", "task_id", "units_total", "covered", "partial", "missing",
                "recall", "soft_recall", "complete", "added_count", "deps_total", "deps_expressed", "dep_recall",
            ],
        )
        writer.writeheader()
        for item in results:
            writer.writerow({key: item[key] for key in writer.fieldnames})

    for group in groups:
        subset = [item for item in results if item["group"] == group]
        if not subset:
            continue
        n = len(subset)
        recall = sum(item["covered"] for item in subset) / sum(item["units_total"] for item in subset)
        soft = sum(item["covered"] + 0.5 * item["partial"] for item in subset) / sum(item["units_total"] for item in subset)
        complete = sum(1 for item in subset if item["complete"])
        added = sum(item["added_count"] for item in subset)
        dep_items = [item for item in subset if item["dep_recall"] is not None]
        dep = sum(item["deps_expressed"] for item in dep_items) / sum(item["deps_total"] for item in dep_items) if dep_items else None
        print(f"{group}: n={n} recall={recall:.3f} soft={soft:.3f} complete={complete}/{n} added={added} dep={dep}")

    print(f"out: {OUT_CSV}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
