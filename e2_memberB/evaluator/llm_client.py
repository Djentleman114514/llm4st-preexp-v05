"""Unified OpenAI-compatible HTTPS LLM client for Member B E2 evaluators.

Supports:
  - DeepSeek API (`deepseek-flash`, explicit thinking mode `off`/`on`, prompt-cache accounting)
  - Hosted Open-Source Model API (`OPEN_MODEL_NAME`, e.g., `Qwen2.5-Coder-7B-Instruct` via DashScope/SiliconFlow)

Pricing table (CNY per 1M tokens) is configurable via env vars; defaults reflect
DeepSeek Sunday off-peak (50% discount) rates documented in V0.5_预实验设计与三人分工方案.md.
"""

import json
import os
from pathlib import Path
import re
import time
import urllib.error
import urllib.request

REPO_ROOT = Path(__file__).resolve().parents[2]

# Default per-1M-token CNY rates (can be overridden via env vars if provider rates change)
DEFAULT_PRICING_CNY_PER_1M = {
    "deepseek-flash": {
        "input_miss": 0.50,
        "input_hit": 0.02,
        "output": 1.50,
    },
    "qwen2.5-coder-7b-instruct": {
        "input_miss": 0.50,
        "input_hit": 0.50,
        "output": 1.00,
    },
    "qwen2.5-coder-14b-instruct": {
        "input_miss": 1.00,
        "input_hit": 1.00,
        "output": 2.00,
    },
    "qwen3-coder-flash": {
        "input_miss": 1.00,
        "input_hit": 0.20,
        "output": 4.00,
    },
}


def load_dotenv(env_path: Path | None = None) -> None:
    """Load key=value lines from repo .env without overwriting already-exported env vars."""
    path = env_path or (REPO_ROOT / ".env")
    if not path.is_file():
        return
    for raw_line in path.read_text(encoding="utf-8").splitlines():
        line = raw_line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        key = key.strip()
        val = val.strip().strip('"').strip("'")
        if key and key not in os.environ:
            os.environ[key] = val


def resolve_provider_config(provider: str = "deepseek", model_override: str | None = None) -> dict:
    load_dotenv()
    if provider == "deepseek":
        api_key = os.environ.get("DEEPSEEK_API_KEY", "").strip()
        base_url = os.environ.get("DEEPSEEK_BASE_URL", "https://api.deepseek.com/v1").strip().rstrip("/")
        model = (model_override or "deepseek-flash").strip()
        if not api_key:
            raise RuntimeError("DEEPSEEK_API_KEY is not set in environment or .env")
        return {"provider": "deepseek", "api_key": api_key, "base_url": base_url, "model": model}

    if provider == "open_model":
        api_key = os.environ.get("OPEN_MODEL_API_KEY", "").strip()
        base_url = os.environ.get("OPEN_MODEL_BASE_URL", "").strip().rstrip("/")
        model = (model_override or os.environ.get("OPEN_MODEL_NAME", "Qwen2.5-Coder-7B-Instruct")).strip()
        if not api_key or not base_url:
            raise RuntimeError(
                "OPEN_MODEL_API_KEY and OPEN_MODEL_BASE_URL must be configured in .env or environment to run open_model"
            )
        return {"provider": "open_model", "api_key": api_key, "base_url": base_url, "model": model}

    raise ValueError(f"Unsupported provider: {provider}")


def normalize_usage(raw_usage: dict | None, wall_ms: float) -> dict:
    usage = raw_usage or {}
    prompt_details = usage.get("prompt_tokens_details") or {}
    comp_details = usage.get("completion_tokens_details") or {}
    cached = usage.get("prompt_cache_hit_tokens")
    if cached is None:
        cached = prompt_details.get("cached_tokens", 0)
    return {
        "wall_ms": round(float(wall_ms), 2),
        "input_tokens": int(usage.get("prompt_tokens", 0) or 0),
        "cached_input_tokens": int(cached or 0),
        "output_tokens": int(usage.get("completion_tokens", 0) or 0),
        "reasoning_output_tokens": int(comp_details.get("reasoning_tokens", 0) or 0),
    }


def estimate_cost_cny(model: str, usage: dict) -> float:
    key = model.lower()
    rates = DEFAULT_PRICING_CNY_PER_1M.get(key)
    if rates is None:
        for k, v in DEFAULT_PRICING_CNY_PER_1M.items():
            if k in key:
                rates = v
                break
    if rates is None:
        rates = {"input_miss": 1.0, "input_hit": 0.5, "output": 2.0}
    inp = max(0, int(usage.get("input_tokens", 0)))
    hit = min(inp, max(0, int(usage.get("cached_input_tokens", 0))))
    miss = max(0, inp - hit)
    out = max(0, int(usage.get("output_tokens", 0)))
    cost = (miss * rates["input_miss"] + hit * rates["input_hit"] + out * rates["output"]) / 1_000_000.0
    return round(cost, 6)


def merge_usages(usages: list[dict], wall_ms_override: float | None = None) -> dict:
    total = {
        "wall_ms": 0.0,
        "input_tokens": 0,
        "cached_input_tokens": 0,
        "output_tokens": 0,
        "reasoning_output_tokens": 0,
    }
    for u in usages:
        total["wall_ms"] += float(u.get("wall_ms", 0.0) or 0.0)
        total["input_tokens"] += int(u.get("input_tokens", 0) or 0)
        total["cached_input_tokens"] += int(u.get("cached_input_tokens", 0) or 0)
        total["output_tokens"] += int(u.get("output_tokens", 0) or 0)
        total["reasoning_output_tokens"] += int(u.get("reasoning_output_tokens", 0) or 0)
    if wall_ms_override is not None:
        total["wall_ms"] = round(float(wall_ms_override), 2)
    else:
        total["wall_ms"] = round(total["wall_ms"], 2)
    return total


def extract_json_object(text: str) -> dict:
    """Robustly parse a JSON object from model output (raw JSON or fenced ```json block)."""
    raw = (text or "").strip()
    if not raw:
        raise ValueError("Empty LLM response text")
    try:
        parsed = json.loads(raw)
        if isinstance(parsed, dict):
            return parsed
    except json.JSONDecodeError:
        pass

    fenced = re.findall(r"```(?:json)?\s*(\{.*?\})\s*```", raw, flags=re.DOTALL | re.IGNORECASE)
    for block in fenced:
        try:
            parsed = json.loads(block)
            if isinstance(parsed, dict):
                return parsed
        except json.JSONDecodeError:
            continue

    start = raw.find("{")
    end = raw.rfind("}")
    if start != -1 and end != -1 and end > start:
        parsed = json.loads(raw[start : end + 1])
        if isinstance(parsed, dict):
            return parsed
    raise ValueError(f"Could not extract JSON object from response: {raw[:240]}")


def call_chat_json(
    *,
    system_prompt: str,
    user_prompt: str,
    provider: str = "deepseek",
    model: str | None = None,
    thinking_mode: str = "off",
    max_tokens: int = 4096,
    timeout_s: int = 120,
    retries: int = 2,
) -> tuple[dict, dict, str]:
    """Call OpenAI-compatible Chat Completions endpoint expecting a JSON object response.

    Returns: (parsed_json_dict, normalized_usage_dict, actual_model_name)
    """
    cfg = resolve_provider_config(provider=provider, model_override=model)
    endpoint = f"{cfg['base_url']}/chat/completions"

    payload: dict = {
        "model": cfg["model"],
        "messages": [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ],
        "max_tokens": max_tokens,
    }

    if cfg["provider"] == "deepseek":
        if thinking_mode == "on":
            payload["thinking"] = {"type": "enabled"}
            # DeepSeek thinking mode uses higher token allowance for reasoning + JSON
            payload["max_tokens"] = max(max_tokens, 8192)
        else:
            payload["thinking"] = {"type": "disabled"}
            payload["temperature"] = 0
            payload["response_format"] = {"type": "json_object"}
    else:
        payload["temperature"] = 0
        # OpenAI-compatible hosted Qwen endpoints generally support json_object; fallback cleanly on 400
        payload["response_format"] = {"type": "json_object"}

    last_err: Exception | None = None
    for attempt in range(retries + 1):
        t0 = time.monotonic()
        try:
            req = urllib.request.Request(
                endpoint,
                data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
                headers={
                    "Authorization": f"Bearer {cfg['api_key']}",
                    "Content-Type": "application/json",
                },
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=timeout_s) as resp:
                body = json.loads(resp.read().decode("utf-8"))
            wall_ms = (time.monotonic() - t0) * 1000.0
            choice = (body.get("choices") or [{}])[0]
            content = ((choice.get("message") or {}).get("content") or "").strip()
            parsed = extract_json_object(content)
            usage = normalize_usage(body.get("usage"), wall_ms)
            returned_model = str(body.get("model") or cfg["model"])
            return parsed, usage, returned_model
        except urllib.error.HTTPError as exc:
            err_body = exc.read().decode("utf-8", errors="replace")[:400]
            # If response_format is unsupported by a third-party open-model gateway, drop it and retry once
            if exc.code == 400 and "response_format" in payload and "response_format" in err_body:
                payload.pop("response_format", None)
                continue
            last_err = RuntimeError(f"HTTP {exc.code} from {endpoint}: {err_body}")
        except Exception as exc:
            last_err = exc

        if attempt < retries:
            time.sleep(1.5 * (attempt + 1))

    raise RuntimeError(f"LLM call failed after {retries + 1} attempts: {last_err}")
