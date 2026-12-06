#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
source_dir="${LLM4ST_AINONG_SOURCE:?Set LLM4ST_AINONG_SOURCE to your authorized AiNong checkout}"
pinned=4632353fc30ac0ebc890f3cfa73400032d86fed7

[[ "$(git -C "$source_dir" rev-parse HEAD)" == "$pinned" ]] || {
    printf 'AiNong source must be at %s\n' "$pinned" >&2; exit 2;
}
case "${1:-}" in
    backend)
        cd "$source_dir/Backend"
        export DJANGO_SETTINGS_MODULE=Backend.settings.ci
        export CI_RUNTIME_DIR="$root/runtime/ainong"
        export CI_DATABASE_ENGINE=mysql CI_CACHE_BACKEND=memory
        export CI_MYSQL_HOST=127.0.0.1 CI_MYSQL_PORT="${LLM4ST_LOCAL_MYSQL_PORT:-43308}"
        export CI_MYSQL_DATABASE=ainong_pr_ci_llm4st_v05
        export CI_MYSQL_USER="${LLM4ST_LOCAL_MYSQL_USER:-llm4st}"
        export CI_MYSQL_PASSWORD="${LLM4ST_LOCAL_MYSQL_PASSWORD:-llm4st-ci-local}"
        exec "${LLM4ST_AINONG_PYTHON:-python3}" manage.py runserver 127.0.0.1:48154 --noreload
        ;;
    frontend)
        cd "$source_dir/Frontend"
        export VITE_APP_PORT=4176 VITE_APP_API_URL=http://127.0.0.1:48154/api
        export VITE_APP_TENANT_ENABLED=false
        exec pnpm run dev --host 127.0.0.1 --port 4176 --strictPort
        ;;
    *) echo "Usage: $0 backend|frontend" >&2; exit 2 ;;
esac
