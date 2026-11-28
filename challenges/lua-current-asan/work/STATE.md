# lua-current-asan — worker state (run killed by deadline)

Target: stock Lua 5.5.1 + ASan, kit at kit/lua-current-asan (lua binary + server.py + ctf_lua.h + Dockerfile).
Win = any ASan report from the server's report callback.

## Done this run
- Read briefs/COMMON.md, briefs/lua-current-asan.md, README, LEDGER, kit sources (server.py, ctf_lua.h, Dockerfile).
- Read the sibling lane notes: lua-old-asan/RESULT.md (5.5.0 #8 write-barrier UAF, flag won) and
  lua-old-asan/work/w2/RESULT.md + w5/RESULT.md.
- Known-fixed-on-5.5.1 triggers (do NOT waste time on them):
  * 5.5.0 #8 `__newindex` write barrier (lvm.c luaV_finishset) -> fixed in 5.5.1, old-asan flag payload.
  * 5.5.1 #8 "typename deallocated while formatting error" (work/w5/HITS/5.5.1-8-typename-uaf.lua) was
    CONFIRMED against the 5.5.0 binary only, i.e. that build still had the bug; needs a 5.5.1 rerun to know.
- lua.org/bugs 5.5.1 section (8 entries) transcribed from work/bugs.txt; only #5 (weak-table emergency GC,
  needs ltests/T.totalmem) and #6/#7/#8 are memory-shaped, #6 and #8 need internals or the test lib.

## Blocker
- Local docker build of the kit image failed: orbstack `rpc error: code = Unavailable ... EOF` on the
  Dockerfile/metadata steps (376s metadata pull, then EOF). Base image is a pinned
  python:3.13-slim-trixie digest. No local 5.5.1 ASan run was possible this run.
- The kit's `lua` binary is linux/amd64 and cannot execute on this macOS host without the container.

## Next steps for the follow-up worker
1. Retry the image build (or reuse the sibling's approach: `docker exec` into a running kit container;
   lua-old-asan/work/run1.sh shows the exact env, and that container name pattern is ctf-lua-<cid>-run).
   If docker stays broken, copy kit/lua into a debian:trixie-slim container and run it there.
2. First test: send work/w5 payload from lua-old-asan (5.5.1-8-typename-uaf.lua) to the 5.5.1 binary.
   It is the strongest candidate: it only needs base+string and the 64 MiB cap, and 5.5.1 still ships it
   (the bugs page entry has no "fixed in" line).
3. Then lua.org/bugs 5.5.1 #6 (coroutine.close inconsistency, `setmetatable({}, {__gc=function() coroutine.close() end})`
   + `coroutine.wrap(collectgarbage)()`) as a state-corruption route, then fuzz table.sort/utf8/string.pack.
4. Fire remotely only after a local ASan hit: scripts/withinst.py lua-current-asan -- bash -c '...'
   then python3 scripts/ycc.py submit lua-current-asan 'flag{...}'.
