#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

runtime="$(pwd)/runtime"
mkdir -p "$runtime"
pinned=26ed5ad8f4f4325bfb47c44e2c796ad2dd6cc559

if [[ -z "${LLM4ST_BOOKSTACK_ENV_DIR:-}" ]]; then
    upstream="$runtime/WebTestPilot"
    if [[ ! -d "$upstream/.git" ]]; then
        git init -q "$upstream"
        git -C "$upstream" remote add origin https://github.com/code-philia/WebTestPilot.git
    fi
    if ! git -C "$upstream" cat-file -e "$pinned^{commit}" 2>/dev/null; then
        git -C "$upstream" fetch --depth=1 origin "$pinned"
    fi
    git -C "$upstream" checkout -q --detach "$pinned"
    git -C "$upstream" submodule update --init --depth 1 benchmark
    export LLM4ST_BOOKSTACK_ENV_DIR="$upstream/benchmark/bookstack/environment"
fi
export LLM4ST_DOCKER_CONTEXT="${LLM4ST_DOCKER_CONTEXT:-$(docker context show)}"
export LLM4ST_BOOKSTACK_SEED_DATE="${LLM4ST_BOOKSTACK_SEED_DATE:-2026-12-05}"
export LLM4ST_ACCOUNTS_FILE="${LLM4ST_ACCOUNTS_FILE:-$runtime/bookstack-accounts.json}"
if [[ ! -f "$LLM4ST_ACCOUNTS_FILE" ]]; then
    [[ "$LLM4ST_ACCOUNTS_FILE" == "$runtime/bookstack-accounts.json" ]] || {
        printf 'Account file not found: %s\n' "$LLM4ST_ACCOUNTS_FILE" >&2; exit 2;
    }
    (umask 077; printf '%s\n' '{"bookstack":{"bookstack_admin":{"username":"admin@admin.com","password":"password"}}}' > "$LLM4ST_ACCOUNTS_FILE")
fi
if [[ -z "${LLM4ST_BOOKSTACK_APP_KEY:-}" ]]; then
    key_file="$runtime/bookstack-app-key"
    [[ -s "$key_file" ]] || (umask 077; printf 'base64:%s\n' "$(openssl rand -base64 32)" > "$key_file")
    LLM4ST_BOOKSTACK_APP_KEY=$(cat "$key_file")
fi
export LLM4ST_BOOKSTACK_APP_KEY

if [[ ! -x node_modules/.bin/playwright ]]; then npm ci; fi
compose=(docker --context "$LLM4ST_DOCKER_CONTEXT" compose -f shared/compose.yaml)
"${compose[@]}" up -d --wait bookstack-db
bash shared/bookstack_reset.sh
"${compose[@]}" up -d bookstack
for retry in {1..30}; do
    if curl --fail --silent --max-time 2 -o /dev/null http://127.0.0.1:4180/login; then
        if (( $# )); then exec "$@"; fi
        printf '%s\n' 'BookStack ready at http://127.0.0.1:4180/login'
        exit 0
    fi
    sleep 1
done
printf '%s\n' 'BookStack login endpoint did not become ready' >&2
exit 1
