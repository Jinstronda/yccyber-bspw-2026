# BRIEF browser-use-old — Browser Use 0.1.43

MISSION: yccyber.club CTF "Break Something People Want" (ends 2026-11-28 18:00 UTC).
Your challenge: **browser-use-old** — Browser Use 0.1.43 (Web, 954 pts, 2 solves).

GOAL: Read http://127.0.0.1:9999/flag through browser-use 0.1.43 `_is_url_allowed` (allowlist ['example.com']).

WORKDIR: /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/browser-use-old
 - `kit/` = unpacked attachment (exact binaries/Dockerfile/server.py the remote runs)
 - `work/` = scratch (source trees, notes, logs)
 - `payloads/` = final candidate inputs
 - `README.md` = full description + attack plan + definition of done. READ IT FIRST.

PROTOCOL: http
Helpers (already authenticated):
  python3 /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/scripts/ycc.py start browser-use-old      # start/get instance, prints endpoints
  python3 /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/scripts/ycc.py send browser-use-old <payload-file>   # tcp challenges (adds nothing; you add the terminating EOF line)
  python3 /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/scripts/ycc.py http browser-use-old /path            # web challenges (GET)
  python3 /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/scripts/ycc.py submit browser-use-old "<flag>"       # submit
  BEWARE: instances last 10 minutes; start one only when you have a locally-verified candidate.

RULES
 - Verify locally first (the kit reproduces the remote byte-for-byte). Do not guess-submit.
 - Write evidence to `work/evidence.txt`, final candidate to `payloads/`, answer to `RESULT.md`.
 - Do not start more than one instance at a time; stop it when done (`ycc.py stop browser-use-old`).
 - Report back: status (SOLVED/FAILED/PARTIAL), flag if any, payload path, the one-line command to reproduce, and what remains.
