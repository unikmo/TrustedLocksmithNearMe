#!/usr/bin/env bash
# Run from the repository root after "npm run build". Writes the upload package.
set -euo pipefail
OUT="$(realpath -m "${1:-tlnm-site.tar.gz}")"
STAGE="$(mktemp -d)"
cp -r .next public package.json package-lock.json next.config.ts tsconfig.json "$STAGE/"
cp deploy/hosteurope/server.mjs "$STAGE/"
mkdir -p "$STAGE/data"
rm -rf "$STAGE/.next/cache" "$STAGE/.next/dev"
(cd "$STAGE" && npm ci --omit=dev --no-audit --no-fund)
tar -czf "$OUT" -C "$STAGE" .
rm -rf "$STAGE"
echo "Wrote $OUT"
