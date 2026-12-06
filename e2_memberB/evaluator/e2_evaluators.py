"""Core implementations of E2-A, E2-B, E2-C, and E2-D semantic alignment evaluators.

All 4 evaluators strictly obey:
  1. Anti-leakage: ONLY whitelisted task inputs (nl_requirement + objective page_context.md)
     and candidate script source are read. NEVER gold_intent.json / reference.spec.mjs / bugs.
  2. Shared Slicer Control: E2-C and E2-D invoke the exact same ast_slicer.mjs AST extractor.
  3. Output Contract: Every evaluator returns a JSON object strictly validated against
     contracts/evaluator_output.schema.json.
"""

from concurrent.futures import ThreadPoolExecutor, as_completed
import json
from pathlib import Path
import re
import subprocess
import time

from anti_leakage import assert_clean_prompt_input, compact_page_context, load_whitelisted_task
from llm_client import call_chat_json, merge_usages
from schema_validator import validate_evaluator_output

REPO_ROOT = Path(__file__).resolve().parents[2]
SLICER_SCRIPT = Path(__file__).resolve().parent / "ast_slicer.mjs"

VALID_STATUSES = {"satisfied", "violated", "missing", "pending", "insufficient_evidence"}
VALID_DEVIATION_TYPES = {
    "none",
    "assertion_missing",
    "object_mismatch",
    "condition_weakened",
    "temporal_order_error",
    "other",
}

# ============================================================================
# Immutable cacheable system prompts (placed FIRST to maximize prefix cache)
# ============================================================================

SYSTEM_PROMPT_E2B = """你是一名严谨的 Web 端到端测试脚本（Playwright）语义意图对齐评审专家（方法 E2-B：全脚本整体语义评测）。
你的任务是仅依据「自然语言测试需求」「客观页面上下文（ARIA/DOM）」和「带行号的候选 Playwright 脚本」，判断脚本是否准确、完整、无偏地实现了所有测试意图。

【输出 JSON 契约（必须严格遵守，仅输出单个合法 JSON 对象，禁止 Markdown 包裹或额外解释）】
{
  "slicing_missed_warning": false,
  "unit_results": [
    {
      "unit_id": "U1",
      "status": "satisfied | violated | missing | insufficient_evidence",
      "deviation_types": ["none | assertion_missing | object_mismatch | condition_weakened | temporal_order_error | other"],
      "fragment_spans": [
        {"start_line": 1, "end_line": 5, "role": "action | state_read | assertion"}
      ],
      "unit_score": 1.0,
      "diagnostic_text": "简明指出对应需求子意图、脚本实际行为以及（若存在）偏差根因与修复方向"
    }
  ]
}

【四类核心偏差定义】
1. assertion_missing（验证遗漏）：脚本执行了操作（或未执行对应检查），但缺少对需求所要求的关键业务结果、刷新持久化、提示拦截或不变对象的断言。
2. object_mismatch（业务对象错配）：操作或断言作用在了错误的目标对象/错误干扰项/错误角色会话上，或修改对象 A 时未验证无关对照对象 B（或原有列表/评论树）保持不变。
3. condition_weakened（断言条件弱化）：存在断言但语义强度明显弱于需求要求，例如将精确数值/增量相等（如 == before + 1、== 500）弱化为 >= before / > 0 / toBeTruthy，或将多条件交集/排序全量校验弱化为仅检验非空或单个条件。
4. temporal_order_error（时序或状态流转偏差）：操作、刷新与断言的先后顺序违背需求，例如修改前就断言、未刷新就断言持久化、未叫号先过号、未先还原再保存、先改对象 A 再读对象 B 初始值等。

【语义等价宽容原则（严禁误杀等价实现）】
- 允许不同的合法 Playwright 定位器写法（如 getByRole / locator / CSS / 文本匹配）、不同的变量名、封装辅助函数或等价断言 API（如 toHaveValue('500') 与 Number(await inputValue()) === 500、expect(after - before).toBe(1) 与 expect(after).toBe(before + 1)、for 循环逐条校验与 every() 校验）。
- 只要核心业务操作、目标对象、断言语义强度与时序依赖完整等价，必须判定 status="satisfied"、deviation_types=["none"]、unit_score=1.0。

【评分一致性规则】
- 将自然语言需求拆分为 1~5 个清晰、不重叠的测试意图单元（U1, U2, ...）。
- satisfied -> deviation_types 必须为 ["none"]，unit_score 为 1.0。
- violated / missing -> deviation_types 必须包含 1 个或多个非 "none" 偏差类型，unit_score 在 0.0~0.5 之间（完全遗漏 0.0，部分完成但有实质偏差 0.2~0.5）。
- fragment_spans 必须引用脚本中真实存在的 1-based 行号区间（end_line >= start_line），缺失代码时可返回 []。
"""

SYSTEM_PROMPT_E2C_DECOMPOSE = """你是 Web 测试意图分解助手。仅依据「自然语言测试需求」与「客观页面上下文」，将需求拆分为 1~5 个清晰、可独立核查的语义意图单元（U1, U2, ...）。
仅输出合法 JSON 对象：
{
  "units": [
    {
      "unit_id": "U1",
      "intent_summary": "一句话概括该意图单元的目标对象、动作与预期验证条件",
      "expected_check": "具体应验证的业务状态、数值/过滤条件、时序或对象不变性"
    }
  ]
}
"""

SYSTEM_PROMPT_E2C_FRAGMENT = """你是单片段 Web 测试语义核查器（方法 E2-C：单片段独立判定）。
你只会看到脚本中的【单个局部代码片段】（不包含脚本其他位置的上下文）。
请仅基于当前提供的这一个局部片段，判断该片段对每个意图单元提供了什么证据。

仅输出合法 JSON 对象：
{
  "fragment_verdicts": [
    {
      "unit_id": "U1",
      "relevance": "none | partial | full",
      "local_status": "not_covered | satisfied | violated | insufficient_evidence",
      "deviation_types": ["none | assertion_missing | object_mismatch | condition_weakened | temporal_order_error | other"],
      "evidence_spans": [{"start_line": 1, "end_line": 2, "role": "action | state_read | assertion"}],
      "reason": "基于当前单片段的简短说明"
    }
  ]
}
规则：
- 若当前片段与某单元无关，设 relevance="none", local_status="not_covered", deviation_types=["none"], evidence_spans=[]。
- 若当前片段执行了某单元的动作但该片段内未见断言，设 local_status="insufficient_evidence" 或在存在明显局部错误（如明显错配对象、弱化断言 >= / toBeTruthy）时标出对应 deviation_types。
- 仅根据当前片段内容判断，不得臆测未展示的代码。
"""

SYSTEM_PROMPT_E2D = """你是一名严谨的 Web 端到端测试脚本（Playwright）多片段联合语义对齐评价器（方法 E2-D：基于 AST 依赖切片的多片段联合判定）。
系统已通过静态 AST 解析 + 变量定义-使用依赖（def_use）+ 控制流/刷新时序（temporal_reload）+ 共享业务实体定位器（shared_entity）+ 跨会话切换（cross_session）+ 辅助函数闭包，将候选脚本自动切分并重组为【候选多片段组（Candidate Multi-Fragment Groups）】与【执行时序骨架（Execution Timeline）】。

你的职责是：
1. 仅依据「自然语言测试需求」与「客观页面上下文」，将需求拆分为 1~5 个不重叠的核心业务意图单元（U1, U2, ...），完整覆盖核心操作、状态迁移、数值/组合过滤条件、异常拦截、刷新持久化及对照对象不变性。
2. 对每个意图单元，在【候选多片段组】和【执行时序骨架】中联合对齐所有相关非连续片段（前态读取 state_read + 业务操作 action + 刷新/切换会话 + 后态读取 state_read + 断言 assertion），同时关注 `unasserted_action_group`（有操作无断言的片段组）。
3. 严格执行四维联合核查：
   - **assertion_missing（验证遗漏）**：需求要求验证的业务状态、错误提示、刷新后持久化或干扰项排除是否被漏断言？仅操作或仅弹 toast 未验证持久化/状态变化属于 assertion_missing。
   - **object_mismatch（业务对象错配）**：前态读取、修改与后态断言是否指向正确的目标对象/角色会话？若需求要求修改 A 后验证对照对象 B（或原有评论树/其他列表项/其他车辆）保持不变，是否真正读取并断言了 B 的不变性？若误把 B 的断言写成 A、或漏检 B、或校验了错误干扰项，均属 object_mismatch。
   - **condition_weakened（断言条件弱化）**：断言是否满足需求要求的精确语义强度？例如：
     * 增量/数值精确性：要求 `before + 1` 或 `= 500` / `= 8`，若弱化为 `>= before`、`> 0`、`toBeTruthy()`、`toBeDefined()` 属于 condition_weakened；
     * 多条件交集/排序精确性：要求同时满足多条件且排除全部干扰项、或全序列从新到旧排序，若仅检验行数 > 0、仅检验部分条件或仅比较首尾两条，属于 condition_weakened；
     * 状态机/按钮门控：要求验证编辑/撤回按钮隐藏或还原后脏状态提示消失，若遗漏或弱化对应检查，标为 assertion_missing 或 condition_weakened。
   - **temporal_order_error（时序或状态流转偏差）**：结合【执行时序骨架】与 `temporal_reload` / `def_use` 边检查先后顺序：
     * 必须在修改前读取基线（如先读 B 初始值再改 A，先读 V1/V2 初始值再叫号过号，先读初始评论树再发新评论）；
     * 需求要求「刷新页面后验证持久化」时，必须在 `reload()` / 重新导航之后再读取并断言最终状态（若在 `reload()` 之前断言或根本未 `reload()`，标为 temporal_order_error）；
     * 状态机顺序必须正确（如先叫号再过号；先提交审核再审核发布再撤回；先勾选验证脏态并还原，再重新勾选并保存刷新）。
4. **语义等价保护规则（核心原则，避免误杀正确与等价脚本）**：
   - 不同的合法定位器（CSS / ARIA role / placeholder / text）、不同变量名、抽离或内联辅助函数、等价的 Playwright 断言写法（如 `expect(after - before).toBe(1)` 等价于 `expect(after).toBe(before + 1)`，`toHaveValue('500')` 等价于 `Number(await inputValue()) === 500`，`every(...)` 等价于 `for...of expect(...)`，检查 `toBeHidden()` / `toHaveCount(0)` 均等价于不可见），只要覆盖相同的业务对象、语义强度与时序，**必须判定 `status="satisfied"`、`deviation_types=["none"]`、`unit_score=1.0`**！
   - 注意区分脚本风格差异与真实语义缺陷：不要因为脚本用了 `allTextContents` 代替 `allInnerTexts`、或未额外断言未在需求中强制提及的提示 toast 就误判偏差。

【输出 JSON 契约（必须严格遵守，仅输出单个合法 JSON 对象，禁止 Markdown 代码块或任何额外文本）】
{
  "slicing_missed_warning": false,
  "unit_results": [
    {
      "unit_id": "U1",
      "status": "satisfied | violated | missing | insufficient_evidence",
      "deviation_types": ["none | assertion_missing | object_mismatch | condition_weakened | temporal_order_error | other"],
      "fragment_spans": [
        {"start_line": 10, "end_line": 12, "role": "state_read"},
        {"start_line": 25, "end_line": 28, "role": "action"},
        {"start_line": 34, "end_line": 36, "role": "assertion"}
      ],
      "unit_score": 1.0,
      "diagnostic_text": "面向修复代理的可执行诊断：说明该意图单元对应需求、实际命中的多片段及依赖关系；若有偏差，明确指出偏差类型、出错行号与修复建议。"
    }
  ]
}

【严格约束】
- satisfied -> deviation_types 只能为 ["none"]，unit_score = 1.0。
- violated / missing -> deviation_types 必须是非空数组且不含 "none"，unit_score 范围为 0.0~0.5。
- fragment_spans 必须给出 1-based 整数行号（end_line >= start_line），可包含多个非连续片段并标注 role（action / state_read / assertion）；完全缺失实现时可返回 []。
- 若你发现候选片段组中可能漏掉了需求所需的关键代码行（例如静态切片已给出 warning 或某个明显存在的辅助逻辑未被切片纳入），将 slicing_missed_warning 设为 true，否则设为 false。
"""


# ============================================================================
# Shared AST Slicer Runner
# ============================================================================

def run_ast_slicer(script_path: Path) -> dict:
    proc = subprocess.run(
        ["node", str(SLICER_SCRIPT), str(script_path)],
        capture_output=True,
        text=True,
        check=False,
        cwd=str(REPO_ROOT),
    )
    if proc.returncode != 0:
        raise RuntimeError(f"ast_slicer.mjs failed ({proc.returncode}): {proc.stderr.strip()}")
    return json.loads(proc.stdout)


# ============================================================================
# Output Normalization & Contract Enforcement
# ============================================================================

def _clamp_span(span: dict, total_lines: int) -> dict | None:
    if not isinstance(span, dict):
        return None
    try:
        sl = int(span.get("start_line", 1))
        el = int(span.get("end_line", sl))
    except (TypeError, ValueError):
        return None
    sl = max(1, min(total_lines, sl))
    el = max(sl, min(total_lines, el))
    role = str(span.get("role", "action")).strip().lower()
    if role not in ("action", "state_read", "assertion"):
        role = "action"
    return {"start_line": sl, "end_line": el, "role": role}


def finalize_evaluator_output(
    *,
    task_id: str,
    script_id: str,
    method: str,
    model: str,
    raw_units: list[dict],
    total_lines: int,
    slicing_missed_warning: bool,
    usage: dict,
) -> dict:
    cleaned_units = []
    used_ids = set()
    for idx, u in enumerate(raw_units or [], 1):
        if not isinstance(u, dict):
            continue
        uid = str(u.get("unit_id") or f"U{idx}").strip()
        while uid in used_ids:
            uid = f"{uid}_{idx}"
        used_ids.add(uid)

        status = str(u.get("status") or "insufficient_evidence").strip()
        if status not in VALID_STATUSES:
            status = "insufficient_evidence"

        raw_dtypes = u.get("deviation_types") or []
        if isinstance(raw_dtypes, str):
            raw_dtypes = [raw_dtypes]
        dtypes = [d for d in (str(x).strip() for x in raw_dtypes) if d in VALID_DEVIATION_TYPES]

        # Enforce strict status <-> deviation_types <-> unit_score consistency
        if status == "satisfied":
            dtypes = ["none"]
        elif status in ("violated", "missing"):
            dtypes = [d for d in dtypes if d != "none"]
            if not dtypes:
                dtypes = ["assertion_missing" if status == "missing" else "other"]
        else:
            if not dtypes:
                dtypes = ["none"]

        spans = []
        for sp in u.get("fragment_spans") or []:
            cs = _clamp_span(sp, total_lines)
            if cs:
                spans.append(cs)

        try:
            score = float(u.get("unit_score", 1.0 if status == "satisfied" else 0.0))
        except (TypeError, ValueError):
            score = 1.0 if status == "satisfied" else 0.0
        score = max(0.0, min(1.0, round(score, 4)))
        if status == "satisfied":
            score = 1.0
        elif status == "missing":
            score = min(score, 0.2)
        elif status == "violated":
            score = min(score, 0.6)

        diag = str(u.get("diagnostic_text") or "").strip() or f"{uid}: status={status}"

        cleaned_units.append({
            "unit_id": uid,
            "status": status,
            "deviation_types": list(dict.fromkeys(dtypes)),
            "fragment_spans": spans,
            "unit_score": score,
            "diagnostic_text": diag,
        })

    if not cleaned_units:
        cleaned_units = [{
            "unit_id": "U1",
            "status": "insufficient_evidence",
            "deviation_types": ["other"],
            "fragment_spans": [],
            "unit_score": 0.0,
            "diagnostic_text": "No evaluable intent units returned.",
        }]

    overall = round(sum(u["unit_score"] for u in cleaned_units) / len(cleaned_units), 4)
    has_dev = any(
        u["status"] in ("violated", "missing")
        or any(d != "none" for d in u["deviation_types"])
        for u in cleaned_units
    )

    output = {
        "task_id": task_id,
        "script_id": script_id,
        "method": method,
        "model": model,
        "overall_semantic_score": overall,
        "has_deviation": has_dev,
        "slicing_missed_warning": bool(slicing_missed_warning),
        "unit_results": cleaned_units,
        "usage": {
            "wall_ms": round(float(usage.get("wall_ms", 0.0)), 2),
            "input_tokens": int(usage.get("input_tokens", 0)),
            "cached_input_tokens": int(usage.get("cached_input_tokens", 0)),
            "output_tokens": int(usage.get("output_tokens", 0)),
            "reasoning_output_tokens": int(usage.get("reasoning_output_tokens", 0)),
        },
    }

    errs = validate_evaluator_output(output)
    if errs:
        raise RuntimeError(f"Schema validation failed for {method} {task_id}/{script_id}: {errs}")
    return output


# ============================================================================
# E2-A: Static AST / Regex Rule Baseline (Zero LLM)
# ============================================================================

def _split_requirement_clauses(nl_requirement: str) -> list[str]:
    parts = [p.strip() for p in re.split(r"[；。]+", nl_requirement) if p.strip()]
    return parts[:5] if parts else [nl_requirement.strip()]


def evaluate_e2a(task: dict, script_path: Path, script_id: str) -> dict:
    t0 = time.monotonic()
    sliced = run_ast_slicer(script_path)
    source_text = script_path.read_text(encoding="utf-8")
    total_lines = max(1, sliced["total_lines"])
    fragments = sliced["fragments"]
    assertions = [f for f in fragments if f["role"] == "assertion"]
    reload_frags = [f for f in fragments if f["is_reload"]]

    all_assert_text = "\n".join(f["code"] for f in assertions)
    all_assert_literals = {lit for f in assertions for lit in f.get("literals", [])}
    all_script_literals = {lit for f in fragments for lit in f.get("literals", [])}
    all_assert_kinds = {k for f in assertions for k in f.get("assertion_kinds", [])}

    clauses = _split_requirement_clauses(task["nl_requirement"])
    unit_results = []

    for idx, clause in enumerate(clauses, 1):
        uid = f"U{idx}"
        deviations = []
        diagnostics = []

        # 1. Basic assertion presence
        if not assertions:
            deviations.append("assertion_missing")
            diagnostics.append("脚本缺少任何 expect() 断言。")

        # 2. Extract quoted terms 「...」 and explicit numbers from clause
        quoted_terms = re.findall(r"「([^」]{1,30})」", clause)
        explicit_nums = re.findall(r"(?<![A-Za-z0-9_])(\d{2,})(?![A-Za-z0-9_])", clause)

        # Check explicit numeric targets in assertions (e.g. 500, 18)
        missing_nums = [n for n in explicit_nums if n != "18" and n not in all_assert_text and n not in all_assert_literals]
        if missing_nums and assertions:
            deviations.append("condition_weakened")
            diagnostics.append(f"需求明确数值 {missing_nums} 未出现在断言中。")

        # Check quoted key terms (ignore generic action words)
        ignore_quoted = {"保存", "查询", "重置", "提交审核", "通过", "撤回", "叫号", "过号", "新增企业", "查看及配置", "还原"}
        check_terms = [t for t in quoted_terms if t not in ignore_quoted and len(t) <= 20]
        if check_terms:
            hit_any = any(t in source_text for t in check_terms)
            if not hit_any:
                deviations.append("object_mismatch")
                diagnostics.append(f"需求关键对象/标签 {check_terms[:3]} 未在脚本中出现。")

        # 3. Persistence / reload check
        needs_reload = any(kw in clause for kw in ("刷新", "持久化", "重新加载"))
        if needs_reload:
            if not reload_frags:
                deviations.append("temporal_order_error")
                diagnostics.append("需求要求刷新验证持久化，但脚本未调用 reload()/重新加载。")
            elif assertions:
                last_reload_order = max(f["order_index"] for f in reload_frags)
                has_post_reload_assert = any(f["order_index"] > last_reload_order for f in assertions)
                if not has_post_reload_assert:
                    deviations.append("temporal_order_error")
                    diagnostics.append("脚本在刷新页面后未执行任何断言。")

        # 4. Weakened inequality / truthy check for exact delta requirements
        needs_exact_delta = any(kw in clause for kw in ("+1", "+ 1", "N+1", "严格等于", "保持不变", "完全一致", "恢复为初始"))
        if needs_exact_delta and assertions:
            has_strong_eq = bool(all_assert_kinds & {"strict_eq", "deep_eq", "exact_text_or_value", "count"})
            only_weak = bool(all_assert_kinds & {"inequality", "weak_truthy"}) and not has_strong_eq
            if only_weak:
                deviations.append("condition_weakened")
                diagnostics.append("需求要求精确相等或增量校验，但断言仅使用了弱不等式/真值断言。")

        # 5. Negative/exclusion requirement check
        needs_exclusion = any(kw in clause for kw in ("排除", "不包含", "不混入", "隐藏", "不可见", "不创建", "消失"))
        if needs_exclusion and assertions:
            has_neg = ("negated" in all_assert_kinds) or ("toHaveCount" in all_assert_text) or ("toBeHidden" in all_assert_text)
            if not has_neg:
                deviations.append("assertion_missing")
                diagnostics.append("需求要求排除干扰项或隐藏元素，但脚本未检测到否定/隐藏/精确计数断言。")

        # Pick representative spans for this clause
        matched_spans = []
        for f in assertions[:3]:
            matched_spans.append({"start_line": f["start_line"], "end_line": f["end_line"], "role": "assertion"})

        if not sliced["syntax_valid"]:
            deviations.append("other")
            diagnostics.append(f"脚本存在语法错误: {sliced['parse_errors'][:2]}")

        dedup_dev = list(dict.fromkeys(deviations))
        if dedup_dev:
            status = "missing" if dedup_dev == ["assertion_missing"] and not assertions else "violated"
            score = 0.0 if not assertions else max(0.2, round(1.0 - 0.35 * len(dedup_dev), 2))
            diag_text = " ".join(diagnostics)
        else:
            status = "satisfied"
            dedup_dev = ["none"]
            score = 1.0
            diag_text = f"静态规则检查通过（共检测 {len(assertions)} 条断言，命中基础关键词与比较规则）。"

        unit_results.append({
            "unit_id": uid,
            "status": status,
            "deviation_types": dedup_dev,
            "fragment_spans": matched_spans,
            "unit_score": score,
            "diagnostic_text": diag_text,
        })

    wall_ms = (time.monotonic() - t0) * 1000.0
    return finalize_evaluator_output(
        task_id=task["task_id"],
        script_id=script_id,
        method="E2-A",
        model="rule-static-v1",
        raw_units=unit_results,
        total_lines=total_lines,
        slicing_missed_warning=sliced["slicing_missed_warning"],
        usage={"wall_ms": wall_ms, "input_tokens": 0, "cached_input_tokens": 0, "output_tokens": 0, "reasoning_output_tokens": 0},
    )


# ============================================================================
# E2-B: Generic Full-Script LLM Evaluator
# ============================================================================

def _number_script(source_text: str) -> str:
    lines = source_text.splitlines()
    return "\n".join(f"{i:3d} | {line}" for i, line in enumerate(lines, 1))


def evaluate_e2b(
    task: dict,
    script_path: Path,
    script_id: str,
    *,
    provider: str = "deepseek",
    model: str | None = None,
    thinking_mode: str = "off",
) -> dict:
    source_text = script_path.read_text(encoding="utf-8")
    total_lines = max(1, len(source_text.splitlines()))
    compact_ctx = compact_page_context(task["page_context"], max_chars=4200)

    user_prompt = (
        f"## 任务信息\n"
        f"- task_id: {task['task_id']}\n"
        f"- app: {task['app']}\n"
        f"- route: {task['route']}\n"
        f"- roles_and_sessions: {json.dumps(task['roles_and_sessions'], ensure_ascii=False)}\n\n"
        f"## 自然语言测试需求\n{task['nl_requirement']}\n\n"
        f"## 客观页面上下文（ARIA/DOM 摘要）\n{compact_ctx}\n\n"
        f"## 候选 Playwright 测试脚本（1-based 行号）\n```javascript\n{_number_script(source_text)}\n```\n\n"
        f"请严格按 System Prompt 中的 JSON 契约输出评测结果。"
    )
    # Guard task metadata & page context (never candidate script imports) against leakage
    assert_clean_prompt_input(
        f"{task['nl_requirement']}\n{compact_ctx}",
        label=f"E2-B:{task['task_id']}/{script_id}",
    )

    parsed, usage, returned_model = call_chat_json(
        system_prompt=SYSTEM_PROMPT_E2B,
        user_prompt=user_prompt,
        provider=provider,
        model=model,
        thinking_mode=thinking_mode,
        max_tokens=4096,
    )
    return finalize_evaluator_output(
        task_id=task["task_id"],
        script_id=script_id,
        method="E2-B",
        model=returned_model,
        raw_units=parsed.get("unit_results") or [],
        total_lines=total_lines,
        slicing_missed_warning=bool(parsed.get("slicing_missed_warning", False)),
        usage=usage,
    )


# ============================================================================
# E2-C: Single-Fragment Semantic Evaluator (Same AST Slicer as E2-D, Thinking OFF)
# ============================================================================

def _partition_single_fragments(fragments: list[dict], max_chunks: int = 4) -> list[list[dict]]:
    """Partition AST fragments into isolated contiguous single-role / local chunks WITHOUT def-use linking."""
    if not fragments:
        return []
    # First split into single-role contiguous runs (action / state_read / assertion)
    runs = []
    cur = [fragments[0]]
    for f in fragments[1:]:
        if f["role"] == cur[-1]["role"] and len(cur) < 5:
            cur.append(f)
        else:
            runs.append(cur)
            cur = [f]
    runs.append(cur)

    # Cap to max_chunks contiguous local windows (preserving isolation, no non-contiguous merging!)
    if len(runs) <= max_chunks:
        return runs
    chunk_size = (len(fragments) + max_chunks - 1) // max_chunks
    return [fragments[i : i + chunk_size] for i in range(0, len(fragments), chunk_size)]


def evaluate_e2c(
    task: dict,
    script_path: Path,
    script_id: str,
    *,
    provider: str = "deepseek",
    model: str | None = None,
    fragment_concurrency: int = 8,
) -> dict:
    """E2-C strictly runs with thinking_mode='off' using the shared AST fragment extractor."""
    t_wall_start = time.monotonic()
    sliced = run_ast_slicer(script_path)
    total_lines = max(1, sliced["total_lines"])
    compact_ctx = compact_page_context(task["page_context"], max_chars=2600)

    # Step 1: Decompose nl_requirement into observable units (thinking OFF)
    decomp_prompt = (
        f"task_id: {task['task_id']}\n"
        f"app: {task['app']}, route: {task['route']}, roles: {task['roles_and_sessions']}\n"
        f"自然语言测试需求：\n{task['nl_requirement']}\n\n"
        f"页面上下文摘要：\n{compact_ctx[:1500]}\n"
    )
    assert_clean_prompt_input(decomp_prompt, label=f"E2-C-decomp:{task['task_id']}")
    decomp_json, u_decomp, returned_model = call_chat_json(
        system_prompt=SYSTEM_PROMPT_E2C_DECOMPOSE,
        user_prompt=decomp_prompt,
        provider=provider,
        model=model,
        thinking_mode="off",
        max_tokens=1024,
    )
    units = decomp_json.get("units") or [{"unit_id": "U1", "intent_summary": task["nl_requirement"], "expected_check": task["nl_requirement"]}]

    # Step 2: Evaluate each isolated local fragment chunk independently (no cross-fragment linking)
    chunks = _partition_single_fragments(sliced["fragments"], max_chunks=4)
    usages = [u_decomp]
    per_chunk_verdicts = []

    def _eval_chunk(chunk_idx: int, frags: list[dict]):
        frag_text = "\n".join(
            f"// [{f['fragment_id']} | role={f['role']} | L{f['start_line']}-{f['end_line']}]\n{f['code']}"
            for f in frags
        )
        prompt = (
            f"## 意图单元清单（来自测试需求）\n{json.dumps(units, ensure_ascii=False, indent=2)}\n\n"
            f"## 当前局部代码片段（Chunk #{chunk_idx + 1}，不含脚本其他部分）\n```javascript\n{frag_text}\n```\n\n"
            f"请仅依据上述单个局部片段给出各意图单元的局部判定 JSON。"
        )
        assert_clean_prompt_input(prompt, label=f"E2-C-frag:{task['task_id']}/{script_id}#C{chunk_idx+1}")
        return call_chat_json(
            system_prompt=SYSTEM_PROMPT_E2C_FRAGMENT,
            user_prompt=prompt,
            provider=provider,
            model=model,
            thinking_mode="off",
            max_tokens=1536,
        )

    if chunks:
        with ThreadPoolExecutor(max_workers=min(fragment_concurrency, len(chunks))) as pool:
            futs = [pool.submit(_eval_chunk, i, ch) for i, ch in enumerate(chunks)]
            for fut in as_completed(futs):
                v_json, u_frag, returned_model = fut.result()
                usages.append(u_frag)
                per_chunk_verdicts.append(v_json.get("fragment_verdicts") or [])

    # Step 3: Mechanical aggregation across isolated single-fragment verdicts (no joint cross-fragment reasoning)
    unit_results = []
    for idx, u in enumerate(units, 1):
        uid = str(u.get("unit_id") or f"U{idx}")
        matched = []
        for chunk_v in per_chunk_verdicts:
            for item in chunk_v:
                if isinstance(item, dict) and str(item.get("unit_id")) == uid:
                    if item.get("relevance") != "none" and item.get("local_status") != "not_covered":
                        matched.append(item)

        spans = []
        reasons = []
        violated_dtypes = []
        has_satisfied = False
        has_violated = False

        for m in matched:
            for sp in m.get("evidence_spans") or []:
                spans.append(sp)
            if m.get("reason"):
                reasons.append(str(m["reason"]).strip())
            ls = m.get("local_status")
            if ls == "satisfied":
                has_satisfied = True
            elif ls == "violated":
                has_violated = True
                for d in m.get("deviation_types") or []:
                    if d != "none":
                        violated_dtypes.append(d)

        if has_violated:
            status = "violated"
            dtypes = list(dict.fromkeys(violated_dtypes)) or ["other"]
            score = 0.3
        elif has_satisfied:
            status = "satisfied"
            dtypes = ["none"]
            score = 1.0
        elif matched:
            status = "violated"
            dtypes = ["assertion_missing"]
            score = 0.25
            reasons.append("仅检测到局部动作/读取片段，单片段视图下未确认满足断言。")
        else:
            status = "missing"
            dtypes = ["assertion_missing"]
            score = 0.0
            reasons.append("所有单片段均未覆盖该意图单元。")

        unit_results.append({
            "unit_id": uid,
            "status": status,
            "deviation_types": dtypes,
            "fragment_spans": spans,
            "unit_score": score,
            "diagnostic_text": " | ".join(reasons[:3]) or f"{uid}: {status}",
        })

    total_wall = (time.monotonic() - t_wall_start) * 1000.0
    return finalize_evaluator_output(
        task_id=task["task_id"],
        script_id=script_id,
        method="E2-C",
        model=returned_model,
        raw_units=unit_results,
        total_lines=total_lines,
        slicing_missed_warning=sliced["slicing_missed_warning"],
        usage=merge_usages(usages, wall_ms_override=total_wall),
    )


# ============================================================================
# E2-D: Multi-Fragment Joint Semantic Alignment Evaluator (Core Deliverable)
# ============================================================================

def _format_e2d_bundle(sliced: dict) -> str:
    sections = []

    # 1. Top-level constants (entity identifiers, target values)
    if sliced.get("top_constants"):
        const_lines = [
            f"- L{c['start_line']}-{c['end_line']} `{c['name']}` = `{c['text']}`"
            for c in sliced["top_constants"]
        ]
        sections.append("### 脚本常量定义\n" + "\n".join(const_lines))

    # 2. Global Execution Timeline Skeleton (compact temporal order across entire test)
    timeline_lines = []
    for f in sliced.get("fragments", []):
        tags = [f["role"]]
        if f.get("is_reload"):
            tags.append("RELOAD/NAV")
        if f.get("page_vars"):
            tags.append("sess:" + ",".join(f["page_vars"]))
        if f.get("defs"):
            tags.append("def:" + ",".join(f["defs"][:4]))
        if f.get("assertion_kinds"):
            tags.append("assert:" + ",".join(f["assertion_kinds"][:4]))
        first_line = (f["code"].splitlines()[0] if f.get("code") else "").strip()
        timeline_lines.append(
            f"- #{f['order_index']:02d} {f['fragment_id']} (L{f['start_line']}-{f['end_line']}) [{' | '.join(tags)}] :: {first_line[:110]}"
        )
    sections.append("### 全局执行时序骨架（按控制流顺序）\n" + ("\n".join(timeline_lines) or "(空)"))

    # 3. Candidate Multi-Fragment Groups (AST + def-use + temporal + shared-entity slices)
    group_blocks = []
    for g in sliced.get("candidate_groups", []):
        span_desc = ", ".join(
            f"{s['fragment_id']}:{s['role']}(L{s['start_line']}-{s['end_line']})"
            for s in g["fragment_spans"]
        )
        edge_desc = "; ".join(g["dependency_edges"][:10]) if g["dependency_edges"] else "无显式跨行依赖边"
        helper_block = ""
        if g.get("helpers"):
            h_texts = [
                f"// [Helper `{h['name']}` | L{h['start_line']}-{h['end_line']}]\n{h['code']}"
                for h in g["helpers"]
            ]
            helper_block = "\n\n// --- 关联辅助函数定义 ---\n" + "\n\n".join(h_texts)

        group_blocks.append(
            f"#### 候选多片段组 {g['group_id']} ({g['kind']}, non_contiguous={g['is_non_contiguous']}, has_reload={g['has_reload']})\n"
            f"- 片段跨度: {span_desc}\n"
            f"- 依赖边: {edge_desc}\n"
            f"```javascript\n{g['combined_code']}{helper_block}\n```"
        )
    sections.append("### 自动提取的候选多片段组（按依赖切片重组）\n" + ("\n\n".join(group_blocks) or "(无候选片段组)"))

    # 4. Slicer coverage diagnostics
    stats = sliced.get("slicing_stats") or {}
    sections.append(
        "### AST 切片覆盖诊断\n"
        f"- syntax_valid: {sliced.get('syntax_valid')}, parse_errors: {sliced.get('parse_errors')}\n"
        f"- fragments: {stats.get('fragment_count', 0)} (action={stats.get('action_count', 0)}, "
        f"state_read={stats.get('state_read_count', 0)}, assertion={stats.get('assertion_count', 0)})\n"
        f"- groups: {stats.get('group_count', 0)} (non_contiguous={stats.get('non_contiguous_group_count', 0)}, "
        f"unasserted={stats.get('unasserted_group_count', 0)})\n"
        f"- line_coverage_ratio: {stats.get('line_coverage_ratio', 0)}, "
        f"static_slicing_missed_warning: {sliced.get('slicing_missed_warning')}, "
        f"reasons: {sliced.get('slicing_warning_reasons')}"
    )
    return "\n\n".join(sections)


def evaluate_e2d(
    task: dict,
    script_path: Path,
    script_id: str,
    *,
    provider: str = "deepseek",
    model: str | None = None,
    thinking_mode: str = "off",
) -> dict:
    t0 = time.monotonic()
    sliced = run_ast_slicer(script_path)
    total_lines = max(1, sliced["total_lines"])
    compact_ctx = compact_page_context(task["page_context"], max_chars=4200)
    bundle = _format_e2d_bundle(sliced)

    user_prompt = (
        f"## 任务信息\n"
        f"- task_id: {task['task_id']}\n"
        f"- app: {task['app']}\n"
        f"- route: {task['route']}\n"
        f"- roles_and_sessions: {json.dumps(task['roles_and_sessions'], ensure_ascii=False)}\n\n"
        f"## 自然语言测试需求\n{task['nl_requirement']}\n\n"
        f"## 客观页面上下文（ARIA/DOM 摘要）\n{compact_ctx}\n\n"
        f"## AST 多片段依赖切片证据包\n{bundle}\n\n"
        f"请结合上述多片段组与全局时序骨架，按 System Prompt 中的 JSON 契约输出联合语义对齐结果。"
    )
    assert_clean_prompt_input(
        f"{task['nl_requirement']}\n{compact_ctx}",
        label=f"E2-D:{task['task_id']}/{script_id}",
    )

    parsed, usage, returned_model = call_chat_json(
        system_prompt=SYSTEM_PROMPT_E2D,
        user_prompt=user_prompt,
        provider=provider,
        model=model,
        thinking_mode=thinking_mode,
        max_tokens=4096,
    )
    wall_ms = (time.monotonic() - t0) * 1000.0
    usage["wall_ms"] = round(wall_ms, 2)

    slicing_warning = bool(sliced["slicing_missed_warning"]) or bool(parsed.get("slicing_missed_warning", False))
    return finalize_evaluator_output(
        task_id=task["task_id"],
        script_id=script_id,
        method="E2-D",
        model=returned_model,
        raw_units=parsed.get("unit_results") or [],
        total_lines=total_lines,
        slicing_missed_warning=slicing_warning,
        usage=usage,
    )


def evaluate_script(
    *,
    task_id: str,
    script_path: str | Path,
    script_id: str | None = None,
    method: str = "E2-D",
    provider: str = "deepseek",
    model: str | None = None,
    thinking_mode: str = "off",
    whitelist_path: str | Path | None = None,
) -> dict:
    """Unified public entry point for E2-A / E2-B / E2-C / E2-D (also imported by Member C)."""
    spath = Path(script_path).resolve()
    if not spath.is_file():
        raise FileNotFoundError(f"Candidate script not found: {spath}")
    sid = script_id or spath.stem
    task = load_whitelisted_task(task_id, whitelist_path=Path(whitelist_path) if whitelist_path else None)

    if method == "E2-A":
        return evaluate_e2a(task, spath, sid)
    if method == "E2-B":
        return evaluate_e2b(task, spath, sid, provider=provider, model=model, thinking_mode=thinking_mode)
    if method == "E2-C":
        return evaluate_e2c(task, spath, sid, provider=provider, model=model)
    if method == "E2-D":
        return evaluate_e2d(task, spath, sid, provider=provider, model=model, thinking_mode=thinking_mode)
    raise ValueError(f"Unsupported E2 method: {method}")
