#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
API_DIR="$ROOT_DIR/api"
WEB_DIR="$ROOT_DIR/web"
API_ENV_FILE="$API_DIR/.env"
WEB_ENV_FILE="$WEB_DIR/.env.local"

BACKEND_PORT="${1:-4005}"
API_BASE_URL="http://localhost:${BACKEND_PORT}"

update_env_var() {
  local file="$1"
  local key="$2"
  local value="$3"

  python3 - "$file" "$key" "$value" <<'PY'
import sys
from pathlib import Path

path = Path(sys.argv[1])
key = sys.argv[2]
value = sys.argv[3]

lines = []
if path.exists():
    lines = path.read_text().splitlines()

for idx, line in enumerate(lines):
    if line.startswith(f"{key}="):
        lines[idx] = f"{key}={value}"
        break
else:
    lines.append(f"{key}={value}")

path.write_text("\n".join(lines) + ("\n" if lines else ""))
PY
}

mkdir -p "$(dirname "$WEB_ENV_FILE")"
touch "$API_ENV_FILE" "$WEB_ENV_FILE"

update_env_var "$API_ENV_FILE" "PORT" "$BACKEND_PORT"
update_env_var "$WEB_ENV_FILE" "NEXT_PUBLIC_API_BASE_URL" "$API_BASE_URL"

echo "Updated api/.env PORT=$BACKEND_PORT"
echo "Updated web/.env.local NEXT_PUBLIC_API_BASE_URL=$API_BASE_URL"

cd "$API_DIR"
if [ -d ".venv" ]; then
  # shellcheck disable=SC1091
  source .venv/bin/activate
fi

exec uvicorn main:app --host 0.0.0.0 --port "$BACKEND_PORT" --reload
