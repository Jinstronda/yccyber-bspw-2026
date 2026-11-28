# BRIEF — lua-old-asan leaf swarm (read this before anything else)

Challenge: yccyber CTF, `lua-old-asan`, 1000 pts, 0 solves. Authorized: the whole event is ours.
Goal: make **AddressSanitizer itself** report a real memory error in stock Lua 5.5.0 and the
server hands over the flag.

## Absolute paths
- Challenge dir: `/Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/lua-old-asan`
- Kit (do not modify): `kit/lua-old-asan/{lua,server.py,ctf_lua.h,Dockerfile}`. The shipped `lua`
  binary is the exact remote build (md5 `0739775cdf0abbaeea65ee3ad90e8028`, verified equal to
  `/usr/local/bin/lua` in the running container).
- Source trees already unpacked: `work/lua-5.5.0/` (target) and `work/lua-5.5.1/` (fixed).
- Bug page dump: `work/bugs.txt` (text of https://www.lua.org/bugs.html).
- Your own scratch dir: `work/<lane>/` (w1..w5, research). Never write into another lane's dir.

## How to run a program (fast path, use for iteration)
```
./work/run1.sh <file.lua>     # from the challenge dir
```
That is `docker exec -i` into the already-running kit container `ctf-lua-old-asan-run`, running
`/usr/local/bin/lua -E -` with the **server's exact ASAN_OPTIONS**
(`detect_leaks=0:allocator_may_return_null=1:handle_segv=0:handle_sigbus=0:handle_abort=0:
handle_sigfpe=0:handle_sigill=0`). Same binary, same 64 MiB allocator cap, same libraries.

You may also exec directly, e.g.
`timeout 20 docker exec -i ctf-lua-old-asan-run /usr/local/bin/lua -E - < myprog.lua`.
Always pass the ASAN_OPTIONS above (or just use run1.sh, which does).

## How to CONFIRM a hit (the only proof that counts)
The flag only comes through the real server path, which watches an ASan report callback fd:
```
python3 work/batch.py <file.lua>     # prints the server transcript, incl. "[exit N]"
```
A win looks like ASan report text followed by `[ASan memory error detected] <flag>`.
`batch.py` talks to the local kit container on 127.0.0.1:31337 (the real `server.py`).

**Do not run `scripts/ycc.py start`.** Only the coordinator touches the remote instance.

## What counts as a win
- ASan report text: `ERROR: AddressSanitizer: heap-use-after-free`, `heap-buffer-overflow`,
  `stack-buffer-overflow`, `global-buffer-overflow`, `attempting double-free`,
  `dynamic-stack-buffer-overflow`, `container-overflow`, or a `SEGV` that ASan itself reports.
- NOT a win: plain segfault with no ASan text, `stack-overflow` (C stack exhaustion is
  explicitly excluded and `handle_segv=0` kills it), out-of-memory (`not enough memory`),
  timeout (`[timeout]`), or a wrong-answer assertion failure.

## Constraints that shape payloads
- **One line per program**, max 16384 bytes, no NUL bytes. The server does `readline`, so your
  whole program is one line: use `;`, and if you need newlines use `load("...\n...")()`.
- 6 s wall clock per program, 64 MiB total Lua allocation.
- Available libs only: base, coroutine, string, math, utf8, table. **No** io, os, package,
  debug, dofile, loadfile. `load` is forced to text mode (`mode="t"`), so binary chunks and
  `string.dump` round-trips are out of scope (the challenge says so explicitly).
- `print` works; `error`/`pcall` work; `collectgarbage` works (including `"param"`, `"step"`,
  `"incremental"`, `"generational"`, `"count"`, `"stop"`, `"restart"`).
- No `debug` library, so no `getinfo`/`upvalueid` tricks.

## Where the bugs are
`work/bugs.txt` lists the 8 bugs of **5.5.0** (all fixed in 5.5.1) and the 8 bugs of **5.5.1**
(several "existed since 5.4/5.0", so they are still live in 5.5.0). Ranked by ASan potential:

HIGH (heap lifetime / write barrier / stale pointers)
1. 5.5.0 #8 "Write barrier not properly executed in some updates through `__newindex`".
2. 5.5.0 #5 "`string.gmatch` iterator left in an inconsistent state after an error".
3. 5.5.0 #6 "`lua_load` does not preserve the stack through the calls to the reader function".
4. 5.5.1 #6 "`coroutine.close()` called in weird places leaves the interpreter inconsistent".
5. 5.5.1 #4 "`coroutine.close` while closing a coroutine after an error".
6. 5.5.1 #5 "emergency collection while resizing a weak table can fail to remove a dead
   element" (original repro needs the test lib; look for a library-only variant).
7. 5.5.1 #8 "formatting an error message can deallocate a type name" (needs allocation failure;
   the 64 MiB cap is our allocfail primitive).
LOW / not ASan (do not burn your lane on these alone)
- 5.5.0 #1 `collectgarbage"step"` signed overflow, #3 UTF-8 shift overflow, 5.5.1 #1
  `luaO_applyparam`: UBSan-only, ASan does not report signed overflow. #2 NaN for loop, #3
  `-0.0-0`, #7 `extraargs`: wrong answers, not memory errors.
- 5.5.0 #2 `packsize` overflow: 32-bit only, we are x86-64. #4 load-no-GC: OOM territory.

Also worth mining: the 5.4.x sections of `work/bugs.txt` for entries that "existed since 5.3/5.4"
and were only fixed after 5.5.0 (they are live in our binary), and the `testes/` regression
tests added by each fix commit.

## Rules for every lane
1. Iterate with `work/run1.sh`; a hit is only real when the ASan report text appears.
2. **Reproduce twice** before you believe it (fresh process each time). Non-deterministic GC
   bugs need a loop or repeated runs; if it needs >5 tries, say so.
3. Save every hit as a **single-line** file in your lane's `HITS/` dir, named after the bug.
4. Confirm through `work/batch.py` and paste the transcript into your `RESULT.md`.
5. Keep notes as you go in `work/<lane>/RESULT.md`: what you tried, what failed, exact commands.
   A lane that dies must not take evidence with it.
6. Do not restart or delete the container; if `docker exec` says "no such container", run
   `./work/local.sh start` once and retry. Never modify `kit/`.
7. No web searches beyond lua.org / github.com/lua/lua unless needed. No remote instance.
