# lua-current-asan — Lua 5.5.1 ASan, win = ANY ASan report
Sandbox: only base/coroutine/string/math/utf8/table; no io/os/debug; load() text only; 64 MiB alloc cap;
dofile/loadfile removed. Server runs `lua -e <b64 source>` (send base64 LINE per connection; sees stdout).
Local: `docker run --rm --platform linux/amd64 ctf-lua-current-asan` style; kit has Dockerfile+server.py+ctf_lua.h.
Strategy: reproduce Lua 5.5.0/5.5.1 bugs that are memory errors (lua.org/bugs.html 5.5.x list, Lua mailing
list, GitHub mirrors); ASan only needs OOB/UAF/double-free, e.g. table.resize/next invalidation, string.pack
varargs overflow, utf8.len offsets, coroutine close during GC, deep nesting + C stack is NOT counted.
The sibling lua-old-asan (5.5.0) is already solved — check its finding/notes on the shared README first; if
the trigger still works on 5.5.1 submit it immediately.
Remote: `./scripts/withinst.py lua-current-asan -- bash -c 'printf "%s\n" "$(base64 -w0 payload.lua)" | nc -q 5 $HOST $PORT'`
Submit: `python3 scripts/ycc.py submit lua-current-asan 'flag{...}'`
