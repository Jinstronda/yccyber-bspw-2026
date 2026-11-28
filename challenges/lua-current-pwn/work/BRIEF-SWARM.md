# BRIEF — lua-current-pwn swarm (read this first, then your lane)

Root: `/Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/lua-current-pwn`
Write ONLY under `work/<your-lane>/`. Never overwrite another lane's files. Put every transcript
you want counted in `work/<your-lane>/evidence.txt` (append, timestamped).

## Target, exactly

Stock **Lua 5.5.1** (`work/lua-5.5.1/`, official tarball, unmodified) built with
`make -C src posix MYCFLAGS=-g`, plus `kit/lua-current-pwn/ctf_lua.h` force-included into `lua.c`
only, `-D'luai_openlibs(L)=ctf_openlibs(L)'`.
- Libraries open: base, coroutine, string, math, utf8, table. NO io, os, package, debug.
- `dofile`/`loadfile` = nil. `load()` is wrapped to force mode `'t'` (binary chunks dead).
- Allocator is replaced by `ctf_alloc`: hard cap **64 MiB**, `nsize>old && used-old+nsize > 64MiB`
  returns **NULL**. Lua then runs an **emergency full GC** and raises "not enough memory".
  This is a *deterministic, tunable allocation-failure primitive* — our main lever.
- Remote: `server.py`, one line of Lua per request, <=16384 bytes, no NUL, fresh `lua -E -e <line>`,
  6 s timeout, runs as **root**. `/flag` is root:0400, written at startup. Output = stdout + `[exit N]`.
- Goal: print the contents of `/flag`. There is no file API: a full exploit (memory corruption ->
  leak -> arbitrary read/write -> call into libc/`os_execute`) is required.

Shipped binary: `kit/lua-current-pwn/lua`, x86-64 PIE, **not stripped, with debug_info**
(`/build/lua/src`). Use DWARF for struct offsets. No `readelf` on the Mac; use
`docker run --rm --platform linux/amd64 debian:trixie-slim` with `apt-get install -y binutils gdb python3`
or `pip install pyelftools` in a venv.

Local run of the kit image (image is already built as `ctf-lua-current-pwn`; rebuild only if missing):

    docker run --rm -d --name lua-pwn-local -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' ctf-lua-current-pwn
    printf '%s\n' 'print(1)' | nc 127.0.0.1 31337        # or python socket
    docker rm -f lua-pwn-local

Rosetta note: `--read-only` breaks Rosetta; do not use it. `--cap-drop ALL` is fine.
Remote instance (ONE at a time, 10 min, shared with other agents):
`python3 ../../scripts/ycc.py start lua-current-pwn` / `send <file>` / `submit "<flag>"` / `stop`.
Only the harness lane starts remote instances; nobody else. If `start` fails, someone else holds
the slot: keep working locally and say so.

## Intel already established (do not re-derive)

`work/../lua-old-asan/work/research/INTEL.md` + `BUGS-TABLE.md` + `diff-src-5.5.1-to-HEAD.txt`
hold a full audit of lua.org/bugs.html and the master commits after the 5.5.1 tag. Summary:

- 5.5.0 #8 (write-barrier through `__newindex`, `luaV_finishset`) is a heap UAF but it is
  **FIXED in 5.5.1**. Not usable here (that was the old-asan lane's win).
- Bugs still present in 5.5.1 that are memory-unsafe and library-reachable:
  1. **5.5.1 #5** emergency GC while resizing a weak table leaves a dead element in the table
     (`luaH_resize` + `reinsertOldSlice` + `exchangehashpart`, `ltable.c`). Needs the *array*
     reallocation to fail, i.e. exactly our 64 MiB cap. Upstream repro needs `T.totalmem`.
  2. **5.5.1 #6** `coroutine.close()` in weird places (`__gc` during a collection) leaves the
     interpreter inconsistent: `luaE_resetthread` truncates the *running* thread's stack inside a
     GC step and longjmps out (`lstate.c:319`, `lcorolib.c:176`).
  3. **5.5.1 #8** formatting an error message can deallocate a type name before it is used
     (`ldebug.c` `typeerror` -> `luaO_pushvfstring`), upstream needs `T.allocfailhist` — we have
     the 64 MiB cap instead. Read-only UAF, prime **info-leak** candidate.
  4. Unlisted master fixes (`diff-src-5.5.1-to-HEAD.txt`): `lfunc.c` `MAXDELTA` USHRT_MAX ->
     SHRT_MAX (tbc delta), `callclosemethod` pushing `LUA_VEMPTY`, `lua_closethread` unprotected,
     `lundump` `loadVarint` overflow (blocked: binary chunks), `lgc.h` `luaC_condGC` ordering,
     `lstate.c` resetthread, `ltable.c` full resize rewrite.
- Default GC mode is **generational**; `collectgarbage("step")`/allocation loops force minor steps.

## The intended endgame (all lanes serve this chain)

A. corruption primitive that yields a **fake Table / dangling TValue we can point**,
B. **leak**: heap address and binary/libc address (GOT read),
C. **arbitrary read** by forging a `TString` (tt=SHRSTR/LNGSTR + len + data ptr) inside memory we
   control, read through `string.byte`/`#`/`string.sub`,
D. **code execution**: overwrite the `f` pointer of a C closure we own. Best target: the
   `print` CClosure in the globals table, overwrite `f` with `&os_execute` (present in the binary
   even though the os library is not opened; `os_execute("cat /flag")` = `system("cat /flag")`) or
   with `system@plt` directly. Then `print("cat /flag")`. Flag lands on stdout, captured by server.py.
Struct facts for 5.5.1: `TValue` is 16 bytes (value 8 + tt_ 1 + padding); `Table` has the new
compact array encoding (`getArrTag`, `lenhint`, `asize`), so do not assume 5.4 layout — read the
DWARF/headers in `work/lua-5.5.1/src`.

## Rules for every lane

- Verify with a real run; a claim without a captured transcript is a candidate, not a finding.
- Keep payloads <=16384 bytes, one line, no NUL. No `io`/`os`/`debug`/`load` binary chunks.
- Prefer deterministic (repeated 3x identical) results; note nondeterminism explicitly.
- Use `timeout 60` on docker/nc calls; long jobs with `nohup ... &` and poll.
- Never submit a guessed flag. Only `submit` after the local kit image prints a flag-shaped string.
- Report: what you proved, exact file paths, the one-line repro, and what is still missing.
