#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LANDING_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
COGNILINK_DIR="${COGNILINK_DIR:-/Users/ekinyasa/Documents/Coding/projects/cognilink-nilufer-production}"
PORT="${PORT:-3000}"

find_node() {
  if command -v node >/dev/null 2>&1; then
    command -v node
    return 0
  fi

  local candidates=(
    "/opt/homebrew/bin/node"
    "/usr/local/bin/node"
    "/Users/ekinyasa/Library/Application Support/Codex/artifact-sessions/runtime-generations/generation-x5nm1M/runtime/bin/node"
  )

  # Check latest Codex runtime generation if present
  local latest_codex
  latest_codex="$(ls -1d "/Users/ekinyasa/Library/Application Support/Codex/artifact-sessions/runtime-generations/"*/runtime/bin/node 2>/dev/null | tail -n 1 || true)"
  if [[ -n "$latest_codex" && -x "$latest_codex" ]]; then
    echo "$latest_codex"
    return 0
  fi

  for bin in "${candidates[@]}"; do
    if [[ -x "$bin" ]]; then
      echo "$bin"
      return 0
    fi
  done

  return 1
}

NODE_BIN="$(find_node || true)"
if [[ -z "$NODE_BIN" ]]; then
  echo "Error: Node.js (>=22) not found in PATH or known local runtime paths." >&2
  exit 1
fi

export LANDING_DIR COGNILINK_DIR PORT
exec "$NODE_BIN" "$SCRIPT_DIR/dev-server.mjs" "$@"
