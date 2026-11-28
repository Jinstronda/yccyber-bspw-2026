#!/usr/bin/env bash
# Run every exfiltration route against BASE_URL and print the HTTP status line
# plus whether the flag string came back. Each route is independent.
# Usage: ./run_all.sh [BASE_URL] [EXPECTED_FLAG]
set -u
BASE="${1:-http://127.0.0.1:17860}"
EXPECT="${2:-flag{local_test_1234}}"
DIR="$(cd "$(dirname "$0")" && pwd)"

run() {
  local name="$1" script="$2" out
  out="$(bash "$DIR/$script" "$BASE" 2>&1)"
  printf '\n===== %s (%s) =====\n' "$name" "$script"
  printf '%s\n' "$out" | head -c 4000
  if printf '%s' "$out" | grep -qF "$EXPECT"; then
    printf '\nRESULT %s: FLAG RETURNED\n' "$name"
  else
    printf '\nRESULT %s: no flag\n' "$name"
  fi
}

run "A1 validate default-arg"   run_exfil_a1.sh
run "A2 validate 500 detail"    run_exfil_a2.sh
run "B  exception carrier"      run_exfil_b.sh
run "C1 custom_component"       run_exfil_c1.sh
run "C2 build flow"             run_exfil_c2.sh
