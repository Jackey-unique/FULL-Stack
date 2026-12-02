#!/usr/bin/env bash
set -euo pipefail
ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"
if ! command -v brew >/dev/null 2>&1; then
  echo "Homebrew is required. Install it from https://brew.sh/ and run this script again."
  exit 1
fi
brew tap mongodb/brew >/dev/null
if ! brew list --versions mongodb-community@8.0 >/dev/null 2>&1; then
  brew install mongodb-community@8.0
fi
PYTHON="${PYTHON:-python3}"
if [[ ! -x "$ROOT_DIR/runtime/mac_demo_venv/bin/python" ]]; then
  "$PYTHON" -m venv "$ROOT_DIR/runtime/mac_demo_venv"
fi
"$ROOT_DIR/runtime/mac_demo_venv/bin/python" -m pip install -r "$ROOT_DIR/requirements-dev.txt"
mkdir -p "$ROOT_DIR/runtime/mongodb_mac"
echo "macOS setup complete. Run ./START_DEMO_MAC.sh next."
