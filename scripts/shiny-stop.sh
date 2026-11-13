#!/usr/bin/env bash
set -uo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PORT="${PORT:-6006}"
PIDFILE="$ROOT/.shiny-dev.pid"

stop_pid() {
  local pid="$1"
  [ -n "$pid" ] || return 0
  kill -0 "$pid" 2>/dev/null || return 0
  kill -- "-$pid" 2>/dev/null || kill "$pid" 2>/dev/null || true
}

if [ -f "$PIDFILE" ]; then
  stop_pid "$(cat "$PIDFILE" 2>/dev/null || true)"
  rm -f "$PIDFILE"
fi

for _ in 1 2 3 4 5; do
  pids="$(ss -tlnpH "sport = :${PORT}" 2>/dev/null | grep -oP 'pid=\K[0-9]+' | sort -u)"
  [ -n "$pids" ] || break
  for pid in $pids; do stop_pid "$pid"; done
  sleep 1
done

pids="$(ss -tlnpH "sport = :${PORT}" 2>/dev/null | grep -oP 'pid=\K[0-9]+' | sort -u)"
for pid in $pids; do kill -9 "$pid" 2>/dev/null || true; done

if ss -tlnH "sport = :${PORT}" 2>/dev/null | grep -q .; then
  echo "Warning: something is still listening on port ${PORT}." >&2
  exit 1
fi

echo "Port ${PORT} is free."
