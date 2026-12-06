#!/usr/bin/env python3
"""E0 历史数据汇总（报告复算口径）。

原始批次在 oasis 的 Mac 上（/Users/oasis/LLM4ST/.ainong-local/formal-v02/…），本机不可达，
因此本脚本只从三份成品报告里抽取已公开的计数，重建 E0 需要的三张表，并显式标注
source = report_recompute：能出分布与总量，不能出逐 run 的 first_observed_stage。

输入（团队共享盘 / 微信文件目录同名报告）：
  AiNong-E2E-V0.2-DeepSeek-实验报告.md
  AiNong-E2E-V0.2-Qwen3.7-Plus-实验报告.md
  实验报告简要版.md
输出：
  e0_e1_memberA/e0_mining/inventory.csv
  e0_e1_memberA/e0_mining/exclusion.csv
  e0_e1_memberA/e0_mining/stats.json
"""
from __future__ import annotations

import csv
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "e0_e1_memberA/e0_mining"

SOURCE_DS = "AiNong-E2E-V0.2-DeepSeek-实验报告.md"
SOURCE_QWEN = "AiNong-E2E-V0.2-Qwen3.7-Plus-实验报告.md"
SOURCE_BRIEF = "实验报告简要版.md"

INVENTORY = [
    {
        "batch": "DS-早期先导",
        "model": "deepseek（4 轮，配置有变化）",
        "app": "ainong",
        "started_tasks": 48,
        "replayed": "",
        "artifacts": "partial",
        "note": "四轮先导合计 48 次生成；配置不一致，只作分组描述",
        "source": SOURCE_DS,
    },
    {
        "batch": "DS-V0.2 正式批",
        "model": "deepseek（thinking 开，output 32000）",
        "app": "ainong",
        "started_tasks": 91,
        "replayed": 49,
        "artifacts": "full",
        "note": "GSR 49/91、严格回放 20/91、FIAR 22/91、内评曾判成功 57/91；导出 59 份最终脚本",
        "source": SOURCE_DS,
    },
    {
        "batch": "Qwen3.7-Plus-V0.2",
        "model": "qwen3.7-plus（thinking 开）",
        "app": "ainong",
        "started_tasks": 91,
        "replayed": 61,
        "artifacts": "full",
        "note": "内评曾判成功 54/91（59.34%）；已回放 61 条",
        "source": SOURCE_QWEN,
    },
    {
        "batch": "BookStack-WebTestPilot",
        "model": "Direct / V1-Full 两组",
        "app": "bookstack",
        "started_tasks": 10,
        "replayed": 360,
        "artifacts": "summary_only",
        "note": "10 条官方任务 × 3 次生成 × 3 次重放 × 2 组 = 360 次；V1 正常版稳定通过 28/30、查错率 60.0%",
        "source": SOURCE_BRIEF,
    },
]

# E0 的逐项计数：只有报告公开的数字，缺失一律留空，不推算
STATS = {
    "source": "report_recompute",
    "generated_from": [SOURCE_DS, SOURCE_QWEN, SOURCE_BRIEF],
    "independence_note": "本表不做逐 run 重标；凡报告未公开的字段留空，不填补、不推算。",
    "ds_v02": {
        "started": 91,
        "gsr": {"value": 49, "denominator": 91},
        "strict_replay_pass": {"value": 20, "denominator": 91},
        "fiar": {"value": 22, "denominator": 91},
        "fiar_on_replayed": {"value": 22, "denominator": 49},
        "internal_judged_success": {"value": 57, "denominator": 91},
        "icr_pct": 62.14,
        "acr_pct": 72.45,
        "rcr_pct": 56.29,
        "final_scripts": 59,
        "obligation_items": {
            "total": 183,
            "actions": {"total": 66, "satisfied": 44, "unsatisfied": 20, "insufficient_evidence": 2},
            "assertions": {"total": 117, "satisfied": 66, "unsatisfied": 51},
        },
        "gap": {
            "acr_minus_rcr_pp": 16.16,
            "internal_vs_fiar_pp": round((57 / 91 - 22 / 91) * 100, 2),
        },
    },
    "qwen_v02": {
        "started": 91,
        "internal_judged_success": {"value": 54, "denominator": 91},
        "replayed": 61,
    },
    "bookstack": {
        "tasks": 10,
        "replays": 360,
        "v1_full_normal_pass": {"value": 28, "denominator": 30},
        "v1_full_bug_detection_pct": 60.0,
    },
    "failure_taxonomy_observed": {
        "syntax_broken_by_splicing": 10,
        "generation_timeout_600s": 31,
        "internal_eval_protocol_mismatch": 1,
        "credential_path_parsed_as_json": "C75 等，未计数",
        "note": "分类口径来自报告「故障诊断与逐条记录」一节，仅作 E0 动机使用",
    },
}

EXCLUSION_NOTES = {
    "bookstack_e0_used": "已进 E0 的 10 条官方任务；V0.5 冻结集只能选未用家族（comment / recent_activity_all）",
    "ainong_e0_used": "早期 DS/Qwen 91 条 V0.2 任务编号（C01–C95 区间）；V0.5 的 21 条 AN-* 已按家族避开",
    "todo": "逐编号映射仍需 oasis 导出的 runs.csv；在拿到前，任何「零泄漏」结论只能按家族级声明",
}


def main() -> int:
    OUT.mkdir(parents=True, exist_ok=True)

    with (OUT / "inventory.csv").open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(INVENTORY[0]))
        writer.writeheader()
        writer.writerows(INVENTORY)

    frozen = json.loads((ROOT / "frozen/e0_excluded_tasks.json").read_text(encoding="utf-8"))
    with (OUT / "exclusion.csv").open("w", encoding="utf-8", newline="") as handle:
        writer = csv.writer(handle)
        writer.writerow(["app", "kind", "task_or_family", "status"])
        for name in frozen["bookstack_e0_used"]:
            writer.writerow(["bookstack", "e0_used", name, "excluded"])
        for name in frozen["bookstack_known_constraints"]["first_visit_bug_non_discriminable_in_single_run"]:
            writer.writerow(["bookstack", "non_discriminable", name, "excluded"])
        for name in frozen["bookstack_known_constraints"]["same_bug_family_as_e0"]:
            writer.writerow(["bookstack", "same_family_as_e0", name, "excluded"])
        for name in frozen["ainong_e0_used"]:
            writer.writerow(["ainong", "e0_used", name, "excluded"])
        writer.writerow(["ainong", "c_number_range", "C01-C95（V0.2 91 条已运行）", "pending_runs_csv"])

    (OUT / "stats.json").write_text(json.dumps(STATS, ensure_ascii=False, indent=2), encoding="utf-8")
    (OUT / "exclusion_notes.json").write_text(
        json.dumps(EXCLUSION_NOTES, ensure_ascii=False, indent=2), encoding="utf-8"
    )

    print(f"inventory: {len(INVENTORY)} batches")
    print(f"stats: ds={STATS['ds_v02']['started']} qwen={STATS['qwen_v02']['started']} bookstack={STATS['bookstack']['tasks']}")
    print(f"out: {OUT}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
