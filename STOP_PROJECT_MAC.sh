#!/usr/bin/env bash
set -euo pipefail
ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
for pid_file in "$ROOT_DIR/runtime/mac_demo_api.pid" "$ROOT_DIR/runtime/mac_api.pid"; do
  if [[ -f "$pid_file" ]]; then
    pid="$(cat "$pid_file")"
    if kill -0 "$pid" 2>/dev/null; then kill "$pid" || true; fi
    rm -f "$pid_file"
  fi
done
for port in 5001 5050 5000; do
  for pid in $(lsof -tiTCP:$port -sTCP:LISTEN 2>/dev/null || true); do
    kill "$pid" 2>/dev/null || true
  done
done
if command -v mongosh >/dev/null 2>&1; then mongosh --quiet --host 127.0.0.1 --port 27018 --eval 'db.adminCommand({shutdown: 1})' >/dev/null 2>&1 || true; fi
echo "Stopped the macOS BrainAge Connect API and MongoDB process."
