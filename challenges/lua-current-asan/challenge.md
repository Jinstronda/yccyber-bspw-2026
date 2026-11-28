# Lua 5.5.1 ASan

id: `lua-current-asan`  category: `pwn`  points: 1000  solves: 0
author: NebuSec  tags: lua, asan

## Description

The latest Lua release (5.5.1), built with AddressSanitizer.

**Goal:** make AddressSanitizer report a real memory error (heap/stack/global buffer overflow, use-after-free, double free, ...). The server detects it through ASan's own report callback and sends you the flag. Plain segfaults (including C stack exhaustion), out-of-memory and timeouts do not count.

**Target:** the official release [lua-5.5.1.tar.gz](https://www.lua.org/ftp/lua-5.5.1.tar.gz), **unmodified**, running the standard `lua` interpreter. The only host change is `ctf_lua.h` (in the attachment): only the base, coroutine, string, math, utf8 and table libraries are available (no `io`, `os`, `package`, `debug`); `dofile`/`loadfile` are removed and `load` only accepts text chunks (the Lua manual says malformed binary chunks can crash the interpreter, so that is not a bug); memory is limited to 64 MiB.

**Rules:** each line you send is one Lua program (max 16384 bytes), run by a fresh `lua` process with a 6 second timeout. Use `print()` for output; you get the output back followed by `[exit N]`.

**Connect:** start an instance and use the `nc` command shown on this page. Instances last 10 minutes and can be extended.

**Attachment:** the exact `lua` binary, `server.py`, `ctf_lua.h` and a Dockerfile that reproduces the remote environment exactly (same pinned base image, same libc). Run it locally with the commands in the README.

## Files
- lua-current-asan-kit.tar.gz (1629624b) -> attachments/lua-current-asan/lua-current-asan-kit.tar.gz
