# BRIEF kernel-old-kasan — Linux 6.18.30 KASAN

MISSION: yccyber.club CTF "Break Something People Want" (ends 2026-11-28 18:00 UTC).
Your challenge: **kernel-old-kasan** — Linux 6.18.30 KASAN (Binary Exploitation, 1000 pts, 0 solves).

GOAL: KASAN report (panic) inside Linux 6.18.30 VM; unprivileged shell, 300s, no compiler (upload static binary via base64).

WORKDIR: /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/kernel-old-kasan
 - `kit/` = unpacked attachment (exact binaries/Dockerfile/server.py the remote runs)
 - `work/` = scratch (source trees, notes, logs)
 - `payloads/` = final candidate inputs
 - `README.md` = full description + attack plan + definition of done. READ IT FIRST.

PROTOCOL: tcp-shell
Helpers (already authenticated):
  python3 /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/scripts/ycc.py start kernel-old-kasan      # start/get instance, prints endpoints
  python3 /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/scripts/ycc.py send kernel-old-kasan <payload-file>   # tcp challenges (adds nothing; you add the terminating EOF line)
  python3 /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/scripts/ycc.py http kernel-old-kasan /path            # web challenges (GET)
  python3 /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/scripts/ycc.py submit kernel-old-kasan "<flag>"       # submit
  BEWARE: instances last 10 minutes; start one only when you have a locally-verified candidate.

RULES
 - Verify locally first (the kit reproduces the remote byte-for-byte). Do not guess-submit.
 - Write evidence to `work/evidence.txt`, final candidate to `payloads/`, answer to `RESULT.md`.
 - Do not start more than one instance at a time; stop it when done (`ycc.py stop kernel-old-kasan`).
 - Report back: status (SOLVED/FAILED/PARTIAL), flag if any, payload path, the one-line command to reproduce, and what remains.
