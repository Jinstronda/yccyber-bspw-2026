# lua-current-pwn — Lua 5.5.1, root, sandbox: base/coroutine/string/math/utf8/table, load text only
Win: memory corruption -> code exec -> /readflag. The 5.5.0 ASan bug (weak-table write barrier) is fixed in
5.5.1 but the *shape* still applies: coroutine + all-weak table + emergency GC. Look at 5.5.1 regressions in
lgc.c (write barrier), lapi/lstrbuf overflows, string.pack varint, table.resize vs next.
Build kit locally (docker build -t ctf-lua-current-pwn), debug with gdb, leak/PIE check with checksec.
Remote: `scripts/withinst.py lua-current-pwn -- bash -c 'printf "%s\n" "$(base64 -w0 payload.lua)" | nc $HOST $PORT'`.
Submit: `python3 scripts/ycc.py submit lua-current-pwn 'flag{...}'`
