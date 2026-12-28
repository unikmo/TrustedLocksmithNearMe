#!/usr/bin/env bash
# Usage: ./deploy.sh tlnm-site.tar.gz     Unpacks a new release and restarts the app.
set -euo pipefail
umask 077
ROOT="$(cd "$(dirname "$0")" && pwd)"
PACKAGE="$(realpath "$1")"
RELEASE="$ROOT/releases/$(date +%Y%m%d-%H%M%S)"
mkdir -p "$RELEASE" "$ROOT/run" "$ROOT/data"
tar -xzf "$PACKAGE" -C "$RELEASE"
test -f "$RELEASE/server.mjs" && test -d "$RELEASE/.next"
ln -sfn "$RELEASE" "$ROOT/current"
# Stop the old process. The cron watchdog starts the new one within a minute.
if [ -f "$ROOT/run/pid" ]; then
  PID="$(cat "$ROOT/run/pid")"
  if ps -p "$PID" -o args= 2>/dev/null | grep -qE 'server\.mjs|next-server'; then kill "$PID"; fi
fi
echo "Installed $RELEASE. Roll back with: ln -sfn <older release> $ROOT/current && kill \$(cat $ROOT/run/pid)"
