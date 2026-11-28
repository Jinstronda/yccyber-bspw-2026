# Lua 5.5.1 ASan  ·  `lua-current-asan`

- category: Binary Exploitation   points: 1000   solves: 0   author: NebuSec
- tags: lua, asan
- challenge page: https://yccyber.club/challenges?challenge=lua-current-asan
- goal (one line): ASan memory error in stock Lua 5.5.1 (latest release).
- protocol: `tcp-line` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

The latest Lua release (5.5.1), built with AddressSanitizer.

**Goal:** make AddressSanitizer report a real memory error (heap/stack/global buffer overflow, use-after-free, double free, ...). The server detects it through ASan's own report callback and sends you the flag. Plain segfaults (including C stack exhaustion), out-of-memory and timeouts do not count.

**Target:** the official release [lua-5.5.1.tar.gz](https://www.lua.org/ftp/lua-5.5.1.tar.gz), **unmodified**, running the standard `lua` interpreter. The only host change is `ctf_lua.h` (in the attachment): only the base, coroutine, string, math, utf8 and table libraries are available (no `io`, `os`, `package`, `debug`); `dofile`/`loadfile` are removed and `load` only accepts text chunks (the Lua manual says malformed binary chunks can crash the interpreter, so that is not a bug); memory is limited to 64 MiB.

**Rules:** each line you send is one Lua program (max 16384 bytes), run by a fresh `lua` process with a 6 second timeout. Use `print()` for output; you get the output back followed by `[exit N]`.

**Connect:** start an instance and use the `nc` command shown on this page. Instances last 10 minutes and can be extended.

**Attachment:** the exact `lua` binary, `server.py`, `ctf_lua.h` and a Dockerfile that reproduces the remote environment exactly (same pinned base image, same libc). Run it locally with the commands in the README.

## Attack plan / hints

1. Check lua.org/bugs.html for bugs reported against 5.5.1 (post-release, unfixed -> perfect for 'current'). If none are memory bugs, fuzz: random Lua programs over base/string/table/utf8/coroutine/math with gc steps, weak tables, coroutine.close, table.sort comparators that mutate, string.pack/unpack, utf8.char/offset, load() of generated text.
2. LuaJIT-style candidates: table.sort with inconsistent comparator, string.rep/format with huge widths, utf8.codes with invalid sequences, coroutine yield across pcall/metamethods, __gc/__close ordering with errors.
3. One program per line; print() output returned; 6s timeout; 64MiB cap; no io/os/debug/package.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit lua-current-asan "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-lua-current-asan . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-lua-current-asan
```
