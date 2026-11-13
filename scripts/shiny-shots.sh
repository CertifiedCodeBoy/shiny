#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PORT="${PORT:-6006}"
BASE_URL="${BASE_URL:-http://localhost:${PORT}}"
OUT="${OUT:-$ROOT/screenshots}"
PIDFILE="$ROOT/.shiny-dev.pid"
LOG="${LOG:-/tmp/shiny-dev.log}"

cd "$ROOT"
mkdir -p "$OUT"

is_up() {
  curl -sf -o /dev/null --max-time 2 "$BASE_URL/dashboard" 2>/dev/null
}

if is_up; then
  echo "Dev server already running on port ${PORT}."
else
  echo "Starting Next.js in DEV mode on port ${PORT}..."
  setsid bash -c "cd '$ROOT' && PORT='$PORT' npm run dev > '$LOG' 2>&1" \
    < /dev/null > /dev/null 2>&1 &
  echo $! > "$PIDFILE"

  echo -n "Waiting for server"
  for _ in $(seq 1 60); do
    if is_up; then break; fi
    echo -n "."
    sleep 2
  done
  echo
  if ! is_up; then
    echo "Server did not start. See $LOG" >&2
    "$ROOT/scripts/shiny-stop.sh"
    exit 1
  fi
fi

echo "Ensuring Playwright Chromium is installed..."
npx playwright install chromium

echo "Capturing full-page screenshots into $OUT ..."
BASE_URL="$BASE_URL" OUT="$OUT" node "$ROOT/scripts/shiny-shots.mjs"

echo "Done. Files:"
ls -lh "$OUT"/*-full.png

if [ "${KEEP_SERVER:-0}" = "1" ]; then
  echo "KEEP_SERVER=1 set; leaving dev server running on port ${PORT}."
else
  echo "Shutting down dev server..."
  "$ROOT/scripts/shiny-stop.sh"
fi
