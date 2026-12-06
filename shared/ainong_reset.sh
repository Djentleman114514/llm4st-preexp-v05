#!/usr/bin/env bash
set -euo pipefail
if [[ "${LLM4ST_AINONG_LOCAL_MYSQL:-}" == "1" ]]; then
    exec bash "$(dirname "${BASH_SOURCE[0]}")/reset-ainong-local.sh"
fi
exec bash "$(dirname "${BASH_SOURCE[0]}")/reset-db.sh" ainong
