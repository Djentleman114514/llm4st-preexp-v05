#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
database=ainong_pr_ci_llm4st_v05
host="${LLM4ST_LOCAL_MYSQL_HOST:-127.0.0.1}"
baseline="${LLM4ST_AINONG_BASELINE_SQL:?Set the local synthetic AiNong baseline path}"
expected_sha="${LLM4ST_AINONG_BASELINE_SHA256:?Set the local baseline checksum}"

[[ "$host" == "127.0.0.1" || "$host" == "localhost" ]] || {
    echo 'The local AiNong reset only accepts loopback MySQL hosts' >&2
    exit 2
}
[[ -s "$baseline" ]] || { printf 'SQL file missing or empty: %s\n' "$baseline" >&2; exit 2; }
actual_sha="$(shasum -a 256 "$baseline" | awk '{print $1}')"
[[ "$actual_sha" == "$expected_sha" ]] || {
    printf 'SQL checksum mismatch: %s\n' "$baseline" >&2
    exit 2
}

mysql=(mysql --protocol=SOCKET --user=root)
previous_trust="$("${mysql[@]}" --batch --skip-column-names -e 'SELECT @@global.log_bin_trust_function_creators')"
restore_trust() {
    "${mysql[@]}" -e "SET GLOBAL log_bin_trust_function_creators = ${previous_trust}" >/dev/null
}
trap restore_trust EXIT
"${mysql[@]}" -e 'SET GLOBAL log_bin_trust_function_creators = 1'
{
    printf 'DROP DATABASE IF EXISTS `%s`;\nCREATE DATABASE `%s` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\nUSE `%s`;\n' \
        "$database" "$database" "$database"
    cat "$baseline"
} | "${mysql[@]}" --binary-mode

restore_trust
trap - EXIT
