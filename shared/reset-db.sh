#!/usr/bin/env bash
set -euo pipefail

root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
docker_context="${LLM4ST_DOCKER_CONTEXT:-$(docker context show)}"
compose=(docker --context "$docker_context" compose --project-name llm4st-v05 --file "$root/shared/compose.yaml")

check_file() {
    [[ -s "$1" ]] || { printf 'SQL file missing or empty: %s\n' "$1" >&2; exit 2; }
    local actual
    actual=$(shasum -a 256 "$1")
    [[ "${actual%% *}" == "$2" ]] || { printf 'SQL checksum mismatch: %s\n' "$1" >&2; exit 2; }
}

mysql() {
    "${compose[@]}" exec -T "$service" sh -ec 'MYSQL_PWD="$MYSQL_ROOT_PASSWORD" mysql -uroot "$@"' mysql "$@"
}

case "${1:-}" in
    ainong)
        service=ainong-db
        database=ainong_pr_ci_llm4st_v05
        baseline="${LLM4ST_AINONG_BASELINE_SQL:?Set the V0.5 synthetic AiNong baseline path}"
        check_file "$baseline" "${LLM4ST_AINONG_BASELINE_SHA256:?Set the V0.5 baseline checksum}"
        ;;
    bookstack)
        service=bookstack-db
        database=bookstack
        environment="${LLM4ST_BOOKSTACK_ENV_DIR:?Set the pinned WebTestPilot BookStack environment directory}"
        baseline="$environment/baseline.sql"
        seed="$environment/seed.sql"
        seed_date="${LLM4ST_BOOKSTACK_SEED_DATE:?Set the shared BookStack seed date (YYYY-MM-DD)}"
        [[ "$seed_date" =~ ^[0-9]{4}-[0-9]{2}-[0-9]{2}$ ]] || { echo 'Invalid seed date' >&2; exit 2; }
        check_file "$baseline" f0643fedb99e3f68543ad6529d57438bf3f8db7f1637f934f1222bec149b4c0b
        check_file "$seed" ad3df28eab9e2501670f211faa64e818d8ce28dabd8a0d5538325907a1b7b708
        ;;
    *) echo "Usage: $0 ainong|bookstack" >&2; exit 2 ;;
esac

endpoint=$(docker context inspect "$docker_context" --format '{{.Endpoints.docker.Host}}')
case "$endpoint" in
    unix:///*|npipe://*) ;;
    *) echo 'The experiment requires a local Docker socket' >&2; exit 2 ;;
esac

mysql --batch --skip-column-names -e 'SELECT 1' >/dev/null
{
    printf 'DROP DATABASE IF EXISTS `%s`;\nCREATE DATABASE `%s` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\nUSE `%s`;\n' "$database" "$database" "$database"
    cat "$baseline"
    if [[ -n "${seed:-}" ]]; then
        printf '\n'
        sed "s/YYYY-MM-DD/$seed_date/g" "$seed"
        cat "$root/shared/bookstack-activity-seed.sql"
    fi
} | mysql --binary-mode
