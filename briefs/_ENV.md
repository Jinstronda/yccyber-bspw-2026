# SHARED ENV + RULES — yccyber CTF, all challenge subswarms

Event: yccyber.club "Break Something People Want", London, 2026-11-28 10:00–18:00 UTC.
Authorized: the whole event is ours to attack — kits are public, instances are per-team.
Prize on the line: 1st place = YC interview + $5k. Work fast, verify, do not hedge.

## Box
- macOS arm64. Python 3.15, node 26, git, rg, jq, cmake/ninja, clang, `timeout`.
- Docker via OrbStack: **always `--platform linux/amd64`** (emulated, ~2-4x slower, but all
  CTF binaries are x86-64). `docker build --platform linux/amd64 …`, `docker run --platform linux/amd64 …`.
- No qemu-system-x86_64 on the host; run QEMU **inside** `debian:trixie --platform linux/amd64`
  (apt-get install qemu-system-x86) if the kernel kit needs it, or use the kit's own run.sh.
- Long jobs: `nohup … > log 2>&1 &` then poll; never let a bash call sit for >10 min.

## Per-challenge workspace
`challenges/<id>/` with `kit/` (exact remote build), `work/` (scratch), `payloads/` (final
inputs), `README.md` (description + attack plan). Write findings as you go; a worker that dies
must not take evidence with it. Keep every intermediate artifact on disk.

## Remote access (one instance per team at a time!)
`/Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/scripts/ycc.py`
```
python3 ../../scripts/ycc.py start <id>     # prints JSON with endpoints
python3 ../../scripts/ycc.py url <id>       # http://host:port
python3 ../../scripts/ycc.py send <id> f    # tcp: sends file bytes then EOF, prints reply
python3 ../../scripts/ycc.py http <id> /p   # GET
python3 ../../scripts/ycc.py submit <id> "flag{...}"
python3 ../../scripts/ycc.py stop <id>
```
Instances last 10 min. Only ONE instance can be up at a time: if `start` says
"Failed to start instance", another agent (or a stale container) holds it — `stop` your own
challenge, wait 30-60 s, retry; if it keeps failing, continue locally and note it in RESULT.md.
The flag is only obtainable from the instance — but a locally-verified payload that reproduces
byte-for-byte is worth 90% of the work, so never idle waiting for the slot.

## The one rule that matters
The remote grader accepts ONLY what its own code writes. ASan challenges: the sanitizer report
must fire (not a plain segfault, not OOM, not a timeout). Web: the app must actually produce the
flag. So — reproduce with the kit locally, capture the exact evidence string, then submit.

## Reporting back
End your run with <200 words: STATUS (SOLVED / LOCAL-OK / PARTIAL / BLOCKED-route), flag,
payload path, one-line repro command, and the next best idea. Detail lives in RESULT.md.
Never report a challenge "impossible" — report the route that failed and the next route.
