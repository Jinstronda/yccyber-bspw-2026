# BRIEF lua-old-asan — Lua 5.5.0 ASan

MISSION: yccyber.club CTF "Break Something People Want" (ends 2026-11-28 18:00 UTC).
Your challenge: **lua-old-asan** — Lua 5.5.0 ASan (Binary Exploitation, 1000 pts, 0 solves).

GOAL: ASan memory error in stock Lua 5.5.0 (no io/os/package/debug, 64MB cap).

WORKDIR: /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/lua-old-asan
 - `kit/` = unpacked attachment (exact binaries/Dockerfile/server.py the remote runs)
 - `work/` = scratch (source trees, notes, logs)
 - `payloads/` = final candidate inputs
 - `README.md` = full description + attack plan + definition of done. READ IT FIRST.

PROTOCOL: tcp-line
Helpers (already authenticated):
  python3 /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/scripts/ycc.py start lua-old-asan      # start/get instance, prints endpoints
  python3 /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/scripts/ycc.py send lua-old-asan <payload-file>   # tcp challenges (adds nothing; you add the terminating EOF line)
  python3 /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/scripts/ycc.py http lua-old-asan /path            # web challenges (GET)
  python3 /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/scripts/ycc.py submit lua-old-asan "<flag>"       # submit
  BEWARE: instances last 10 minutes; start one only when you have a locally-verified candidate.

RULES
 - Verify locally first (the kit reproduces the remote byte-for-byte). Do not guess-submit.
 - Write evidence to `work/evidence.txt`, final candidate to `payloads/`, answer to `RESULT.md`.
 - Do not start more than one instance at a time; stop it when done (`ycc.py stop lua-old-asan`).
 - Report back: status (SOLVED/FAILED/PARTIAL), flag if any, payload path, the one-line command to reproduce, and what remains.
