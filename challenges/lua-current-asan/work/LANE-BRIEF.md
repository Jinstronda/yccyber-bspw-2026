# LANE BRIEF — lua-current-asan (Lua 5.5.1 + ASan)

Root: `/Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026`
Challenge dir: `challenges/lua-current-asan`
Win = the server's ASan report callback fires on stock Lua 5.5.1 (base/coroutine/string/math/utf8/table only,
no io/os/debug/package, `load` text-only, 64 MiB cap). Plain segfault / OOM / timeout do NOT count.

## LEAD STATE (already established, do not redo)

**A deterministic heap-use-after-free on stock Lua 5.5.1 is confirmed locally.**
- Payload: `challenges/lua-current-asan/work/cand_typename.lua` (460 bytes, one line).
- Native macOS arm64 ASan build, 3/3 runs:
  `ERROR: AddressSanitizer: heap-use-after-free` -> `luaO_pushvfstring lobject.c:606` via `luaG_runerror ldebug.c:862`,
  freed in `luaL_alloc lauxlib.c:1065`.
- This is entry #8 of the 5.5.1 section of <https://www.lua.org/bugs.html> (typename string freed while an
  error message is being formatted). No fix in 5.5.1.
- The 5.5.0-only `__newindex` write-barrier bug is FIXED in 5.5.1 (`work/t_oldbug.lua` prints `hello`, no report).

## Local oracles

1. Native fast oracle (macOS arm64, ASan, same ctf restrictions, ~30 ms per run):
   `challenges/lua-current-asan/work/nrun.sh <file.lua>`
   Binary: `work/src/lua-5.5.1/src/lua` (rebuild cmd in `work/native_build4.log` header; wrapper `src/ctfwrap.h`).
2. Exact-target oracle (kit `lua` binary, linux/amd64, needs Docker + Rosetta, slow and flaky):
   ```sh
   cd challenges/lua-current-asan
   timeout 150 docker run --rm --platform linux/amd64 \
     -v "$PWD/kit/lua-current-asan:/k:ro" \
     -e ASAN_OPTIONS=detect_leaks=0:allocator_may_return_null=1:handle_segv=0 \
     ctf-lua-old-asan:latest /k/lua -E -e "$(cat payload.lua)"
   ```
   `ctf-lua-old-asan:latest` is a linux/amd64 image with the same pinned base and already holds a working
   amd64 toolchain; mount the 5.5.1 kit binary into it. Do NOT `docker build` unless nothing else works.
   OrbStack drops the socket intermittently ("unexpected EOF", "no such file or directory"). Retry in a loop
   with `sleep 10`, up to 8 times, and always wrap in `timeout`. Never block a single bash call >4 min;
   use `nohup ... &` plus polling.
3. End-to-end server oracle: run `kit/lua-current-asan/server.py` with `CHALLENGE_MODE=asan`,
   `CHALLENGE_VERSION=5.5.1`, `CHALLENGE_FLAG=flag{test}`, listening on 31337 inside the same container,
   then send the base64 line. This proves the flag path, not just the report.

## Remote

`python3 ../../scripts/withinst.py lua-current-asan -- bash -c '<cmd>'` (exports `$HOST`/`$PORT`, serializes
on 2 flock slots, starts/stops the instance). One instance per team. Send one base64 line:
`printf '%s\n' "$(base64 -w0 payload.lua)" | nc -q 5 $HOST $PORT` (macOS `base64` has no `-w0`: use `base64 | tr -d '\n'`).
A win looks like `[ASan memory error detected] flag{...}` in the reply.
Submit: `python3 scripts/ycc.py submit lua-current-asan 'flag{...}'` from the repo root.
Any local payload that reproduces on the kit binary byte-for-byte is 90% of the work; never idle on the slot.

## Output discipline

Write artifacts under `challenges/lua-current-asan/work/<lane>/` as you go, one file per finding, full
transcript included. Never leave a hit only in chat. Keep programs to one line (the server reads one line,
max 16384 bytes) and print() only. Save every ASan hit as
`work/<lane>/HITS/<name>.lua` plus `<name>.txt` (stderr transcript).
