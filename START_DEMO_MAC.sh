#!/usr/bin/env bash
set -euo pipefail
ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
PYTHON="$ROOT_DIR/runtime/mac_demo_venv/bin/python"
MONGOD="$(command -v mongod || true)"
MONGO_URI="mongodb://127.0.0.1:27018"
DB_PATH="$ROOT_DIR/runtime/mongodb_mac"
MONGO_LOG="$ROOT_DIR/runtime/mongodb_mac.log"
MONGO_PID="$ROOT_DIR/runtime/mongodb_mac.pid"
API_PID="$ROOT_DIR/runtime/mac_demo_api.pid"
API_LOG="$ROOT_DIR/runtime/mac_demo_api.log"
PORT=5001
DB_NAME=brainage_demo
if [[ -z "$MONGOD" ]]; then echo "Install MongoDB with: brew tap mongodb/brew && brew install mongodb-community@8.0"; exit 1; fi
if [[ ! -x "$PYTHON" ]]; then echo "Missing macOS Python environment at $PYTHON"; exit 1; fi
mkdir -p "$ROOT_DIR/runtime" "$DB_PATH"
if ! "$PYTHON" - <<'PY2' >/dev/null 2>&1
from pymongo import MongoClient
MongoClient('mongodb://127.0.0.1:27018', serverSelectionTimeoutMS=800).admin.command('ping')
PY2
then
  "$MONGOD" --dbpath "$DB_PATH" --bind_ip 127.0.0.1 --port 27018 --fork --logpath "$MONGO_LOG" --pidfilepath "$MONGO_PID"
fi
for attempt in {1..20}; do
  if "$PYTHON" - <<'PY2' >/dev/null 2>&1
from pymongo import MongoClient
MongoClient('mongodb://127.0.0.1:27018', serverSelectionTimeoutMS=500).admin.command('ping')
PY2
  then break; fi
  sleep 0.5
done
if ! MONGO_DB="$DB_NAME" "$PYTHON" - <<'PY2' >/dev/null 2>&1
from brainage import create_app
db = create_app().extensions['mongo_db']
raise SystemExit(0 if db.users.count_documents({}) else 1)
PY2
then
  MONGO_DB="$DB_NAME" "$PYTHON" -m scripts.seed_demo --database "$DB_NAME"
fi
if curl -fsS "http://127.0.0.1:$PORT/api/v1/health" >/dev/null 2>&1; then
  echo "Demo API already running at http://127.0.0.1:$PORT"
  echo "Demo login: demo.admin / DemoAdmin!2026"
  exit 0
fi
MONGO_DB="$DB_NAME" PORT="$PORT" MONGO_URI="$MONGO_URI" "$PYTHON" "$ROOT_DIR/app.py" >>"$API_LOG" 2>&1 &
echo $! > "$API_PID"
for attempt in {1..30}; do
  if curl -fsS "http://127.0.0.1:$PORT/api/v1/health" >/dev/null 2>&1; then
    echo "Demo API ready at http://127.0.0.1:$PORT"
    echo "Demo login: demo.admin / DemoAdmin!2026"
    exit 0
  fi
  sleep 0.5
done
echo "Demo API failed to start. Check $API_LOG"
exit 1
