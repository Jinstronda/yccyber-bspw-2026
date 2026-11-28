# COMMON — YC CTF mission

ROOT: ~/Documents/homodeus/ctf/yccyber-bspw-2026  (cd there first. Absolute paths in scripts.)

You are attacking an authorized CTF target. Win = obtain `flag{...}` and submit it.

## Shared toolbox (2026-11-28, mandatory)
OrbStack died from parallel per-run containers. One long-lived box for everyone:
`./scripts/tb-start.sh` once, then run everything as `./scripts/tb.sh <cmd>` (gcc, qemu, fuzzers,
gdb, python). Host repo is mounted at `/work`. No new `docker run` per task. Max two concurrent
image builds. Only one session restarts OrbStack. See work/TOOLBOX.md.

## Rules
- Work LOCAL first: `./scripts/runlocal.sh <cid> [port]` runs the real image on 127.0.0.1 with a fake
  flag `flag{LOCAL_<CID>}`. Perfect the exploit there.
- Then fire remotely: `./scripts/withinst.py <cid> -- bash -c '<cmd>'` — it locks one of 2 global
  instance slots, starts the instance (retries up to ~25 min), exports $HOST/$PORT, runs your cmd,
  then stops the instance. Never call the API directly. Instances are scarce: one at a time per worker.
- Submit ONLY a real flag: `python3 scripts/ycc.py submit <cid> 'flag{...}'`. 409 = already solved.
- Keep payloads/logs under `challenges/<cid>/`. On success write the flag to `challenges/<cid>/flag.txt`
  and a 5-line summary to `results/<cid>.md`. Never edit shared scripts.
- Flag format: `flag{...}`. For pwn/readflag challenges the flag is the output of `/readflag`.

## Remote HTTP example
```
./scripts/withinst.py litellm-old -- bash -c 'curl -s -m 20 http://$HOST:$PORT/ -H "Authorization: Bearer sk-nebusec-player" | head'
```
## Remote TCP example (lua/quickjs/hermes)
```
./scripts/withinst.py lua-current-asan -- bash -c 'printf "%s\n" "$(printf "print(1)" | base64)" | nc $HOST $PORT'
```
