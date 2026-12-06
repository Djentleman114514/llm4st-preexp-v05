"""Runtime anti-leakage guard and whitelist task loader for Member B E2 evaluators.

Scientific redline:
  Evaluators MUST NEVER read gold_intent.json, reference.spec.mjs, required_actions,
  required_assertions, bug_patches, or any private scoring bundle.
  All task metadata enters exclusively through shared/agent_inputs_whitelist.json
  (or an explicit whitelisted task dict).
"""

import json
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
WHITELIST_PATH = REPO_ROOT / "shared" / "agent_inputs_whitelist.json"

ALLOWED_TASK_KEYS = frozenset({
    "task_id",
    "split",
    "app",
    "app_version",
    "route",
    "start_url",
    "roles_and_sessions",
    "nl_requirement",
    "page_context_path",
})

FORBIDDEN_SUBSTRINGS = (
    "gold_intent",
    "reference.spec",
    "required_actions",
    "required_assertions",
    "bug_patches",
    "reward_bugs_manifest",
    "preexp_v05_scoring_private",
    "Bug_reward",
    "Bug_heldout",
)


def assert_clean_prompt_input(text: str, label: str = "prompt") -> None:
    """Fail fast if any forbidden leakage marker appears in evaluator prompt context."""
    for token in FORBIDDEN_SUBSTRINGS:
        if token in text:
            raise RuntimeError(f"ANTI-LEAKAGE VIOLATION in {label}: forbidden token '{token}' detected")


def load_whitelisted_task(task_id: str, whitelist_path: Path | None = None) -> dict:
    """Load ONLY whitelisted fields + objective page_context.md text for a task."""
    wl_path = Path(whitelist_path) if whitelist_path else WHITELIST_PATH
    data = json.loads(wl_path.read_text(encoding="utf-8"))
    raw = next((row for row in data.get("tasks", []) if row.get("task_id") == task_id), None)
    if raw is None:
        raise KeyError(f"Task '{task_id}' not found in whitelist: {wl_path}")

    extra_keys = set(raw.keys()) - ALLOWED_TASK_KEYS
    if extra_keys:
        raise RuntimeError(f"Whitelist entry for {task_id} contains unexpected keys: {sorted(extra_keys)}")

    task = {k: raw[k] for k in ALLOWED_TASK_KEYS if k in raw}
    ctx_rel = task["page_context_path"]
    if any(tok in ctx_rel for tok in FORBIDDEN_SUBSTRINGS):
        raise RuntimeError(f"Forbidden page_context_path: {ctx_rel}")

    ctx_path = REPO_ROOT / ctx_rel
    if not ctx_path.is_file():
        raise FileNotFoundError(f"Objective page_context.md missing for {task_id}: {ctx_path}")

    page_context = ctx_path.read_text(encoding="utf-8")
    assert_clean_prompt_input(task["nl_requirement"], label=f"{task_id}.nl_requirement")
    assert_clean_prompt_input(page_context, label=f"{task_id}.page_context")
    task["page_context"] = page_context
    return task


def compact_page_context(page_context: str, max_chars: int = 4500) -> str:
    """Compact objective page_context.md while keeping all ARIA labels and key DOM controls."""
    if len(page_context) <= max_chars:
        return page_context
    # Prioritize Accessibility Snapshot (ARIA) sections + truncated Simplified Interactive DOM
    lines = page_context.splitlines()
    out = []
    in_dom = False
    dom_budget = max_chars // 3
    dom_used = 0
    for line in lines:
        if line.startswith("#### Simplified Interactive DOM"):
            in_dom = True
            out.append(line)
            continue
        if line.startswith("### ") or line.startswith("#### Accessibility Snapshot"):
            in_dom = False
            out.append(line)
            continue
        if in_dom:
            if dom_used + len(line) + 1 <= dom_budget:
                out.append(line)
                dom_used += len(line) + 1
            elif dom_used < dom_budget + 100:
                out.append("<!-- ... DOM truncated for context budget ... -->")
                dom_used += 100
        else:
            out.append(line)
    joined = "\n".join(out)
    if len(joined) > max_chars:
        joined = joined[: max_chars - 60] + "\n... [page_context truncated to budget] ..."
    return joined
