#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
API_ENV_FILE="$ROOT_DIR/api/.env"
WEB_DIR="$ROOT_DIR/web"
FRONTEND_PORT="${1:-3005}"
CLIENT_ORIGIN="http://localhost:${FRONTEND_PORT}"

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

mkdir -p "$(dirname "$API_ENV_FILE")"
touch "$API_ENV_FILE"

update_env_var "$API_ENV_FILE" "CLIENT_ORIGIN" "$CLIENT_ORIGIN"

echo "Updated api/.env CLIENT_ORIGIN=$CLIENT_ORIGIN"

cd "$WEB_DIR"
exec npm run dev -- --port "$FRONTEND_PORT"
