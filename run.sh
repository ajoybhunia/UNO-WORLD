#!/usr/bin/env sh

cd "$(dirname "$0")" || exit 1

if command -v lsof >/dev/null 2>&1; then
  if lsof -iTCP:8787 -sTCP:LISTEN -Pn >/dev/null 2>&1; then
    echo "Port 8787 is already in use. Stop the existing backend or change the port before running this script."
    exit 1
  fi
fi

cd backend || exit 1
deno task dev &
BACKEND_PID=$!

cd ../frontend || exit 1
npm run dev

kill "$BACKEND_PID" 2>/dev/null || true
