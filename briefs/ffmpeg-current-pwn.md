# BRIEF ffmpeg-current-pwn — FFmpeg 9.1 RCE

MISSION: yccyber.club CTF "Break Something People Want" (ends 2026-11-28 18:00 UTC).
Your challenge: **ffmpeg-current-pwn** — FFmpeg 9.1 RCE (Binary Exploitation, 1000 pts, 0 solves).

GOAL: RCE in FFmpeg 9.1 -> run /readflag (setuid). No ASan, so need a real memory-corruption exploit.

WORKDIR: /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/ffmpeg-current-pwn
 - `kit/` = unpacked attachment (exact binaries/Dockerfile/server.py the remote runs)
 - `work/` = scratch (source trees, notes, logs)
 - `payloads/` = final candidate inputs
 - `README.md` = full description + attack plan + definition of done. READ IT FIRST.

PROTOCOL: http-form
Helpers (already authenticated):
  python3 /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/scripts/ycc.py start ffmpeg-current-pwn      # start/get instance, prints endpoints
  python3 /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/scripts/ycc.py send ffmpeg-current-pwn <payload-file>   # tcp challenges (adds nothing; you add the terminating EOF line)
  python3 /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/scripts/ycc.py http ffmpeg-current-pwn /path            # web challenges (GET)
  python3 /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/scripts/ycc.py submit ffmpeg-current-pwn "<flag>"       # submit
  BEWARE: instances last 10 minutes; start one only when you have a locally-verified candidate.

RULES
 - Verify locally first (the kit reproduces the remote byte-for-byte). Do not guess-submit.
 - Write evidence to `work/evidence.txt`, final candidate to `payloads/`, answer to `RESULT.md`.
 - Do not start more than one instance at a time; stop it when done (`ycc.py stop ffmpeg-current-pwn`).
 - Report back: status (SOLVED/FAILED/PARTIAL), flag if any, payload path, the one-line command to reproduce, and what remains.
