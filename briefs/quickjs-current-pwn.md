# BRIEF quickjs-current-pwn — QuickJS: November 2026 Pwn

MISSION: yccyber.club CTF "Break Something People Want" (ends 2026-11-28 18:00 UTC).
Your challenge: **quickjs-current-pwn** — QuickJS: November 2026 Pwn (Binary Exploitation, 1000 pts, 0 solves).

GOAL: Read /flag (root 0400). qjs runs as root, NO ASan. Need a full exploit from a JS memory bug.

WORKDIR: /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/quickjs-current-pwn
 - `kit/` = unpacked attachment (exact binaries/Dockerfile/server.py the remote runs)
 - `work/` = scratch (source trees, notes, logs)
 - `payloads/` = final candidate inputs
 - `README.md` = full description + attack plan + definition of done. READ IT FIRST.

PROTOCOL: tcp-eof
Helpers (already authenticated):
  python3 /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/scripts/ycc.py start quickjs-current-pwn      # start/get instance, prints endpoints
  python3 /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/scripts/ycc.py send quickjs-current-pwn <payload-file>   # tcp challenges (adds nothing; you add the terminating EOF line)
  python3 /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/scripts/ycc.py http quickjs-current-pwn /path            # web challenges (GET)
  python3 /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/scripts/ycc.py submit quickjs-current-pwn "<flag>"       # submit
  BEWARE: instances last 10 minutes; start one only when you have a locally-verified candidate.

RULES
 - Verify locally first (the kit reproduces the remote byte-for-byte). Do not guess-submit.
 - Write evidence to `work/evidence.txt`, final candidate to `payloads/`, answer to `RESULT.md`.
 - Do not start more than one instance at a time; stop it when done (`ycc.py stop quickjs-current-pwn`).
 - Report back: status (SOLVED/FAILED/PARTIAL), flag if any, payload path, the one-line command to reproduce, and what remains.
