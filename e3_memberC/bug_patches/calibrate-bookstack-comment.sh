#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/../.."
test_path=frozen/tasks/BS-E01/reference.spec.mjs
clean_report=runtime/bookstack-comment-clean.json
reward_report=runtime/bookstack-comment-reward.json

bash shared/bootstrap-bookstack.sh bash -e -c '
    reference="$1"
    clean="$2"
    reward="$3"
    LLM4ST_REPLAYS=2 LLM4ST_BOOKSTACK_REWARD=clean LLM4ST_RESULT_JSON="$clean" node_modules/.bin/playwright test "$reference"

    status=0
    LLM4ST_REPLAYS=2 LLM4ST_BOOKSTACK_REWARD=comment LLM4ST_RESULT_JSON="$reward" node_modules/.bin/playwright test "$reference" || status=$?
    [[ "$status" -eq 1 ]]
' bash "$test_path" "$clean_report" "$reward_report"

python3 - "$clean_report" "$reward_report" <<'PY'
import json
from pathlib import Path
import sys

def results(path):
    def walk(suites):
        for suite in suites:
            for spec in suite.get("specs", []):
                for test in spec["tests"]:
                    yield from test["results"]
            yield from walk(suite.get("suites", []))

    return list(walk(json.loads(Path(path).read_text(encoding="utf-8"))["suites"]))

clean, reward = map(results, sys.argv[1:])
if len(clean) != 2 or any(item["status"] != "passed" for item in clean):
    raise SystemExit("BS-E01: expected two clean passes")
if len(reward) != 2 or any(
    item["status"] != "failed" or "R2 existing comment tree remains intact" not in item.get("error", {}).get("message", "")
    for item in reward
):
    raise SystemExit("BS-E01: expected two reward failures at the target assertion")
print("BS-E01: clean 2/2 passed, reward 2/2 hit the target assertion")
PY
