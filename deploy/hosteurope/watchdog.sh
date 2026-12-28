#!/usr/bin/env bash
# Run every minute from cron. Starts the app if it is not already running.
set -euo pipefail
umask 077
ROOT="$(cd "$(dirname "$0")" && pwd)"
NODE_BIN="${NODE_BIN:-node}"
command -v flock >/dev/null || { echo "flock is not available" >&2; exit 1; }
test -f "$ROOT/app.env" || { echo "missing $ROOT/app.env" >&2; exit 1; }
mkdir -p "$ROOT/run"
exec 9>"$ROOT/run/lock"
flock -n 9 || exit 0
# Keep the log small.
if [ -f "$ROOT/run/app.log" ] && [ "$(wc -c <"$ROOT/run/app.log")" -gt 5000000 ]; then : >"$ROOT/run/app.log"; fi
mkdir -p "$ROOT/data"
cd "$ROOT/current"
echo $$ >"$ROOT/run/pid"
export TLNM_SQLITE_PATH="${TLNM_SQLITE_PATH:-$ROOT/data/tlnm.sqlite}"
exec "$NODE_BIN" --env-file="$ROOT/app.env" server.mjs >>"$ROOT/run/app.log" 2>&1
