# Lua 5.5.0 ASan  ·  `lua-old-asan`

- category: Binary Exploitation   points: 1000   solves: 0   author: NebuSec
- tags: lua, asan
- challenge page: https://yccyber.club/challenges?challenge=lua-old-asan
- goal (one line): ASan memory error in stock Lua 5.5.0 (no io/os/package/debug, 64MB cap).
- protocol: `tcp-line` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

Lua 5.5.0 (the latest release in May 2026), built with AddressSanitizer.

**Goal:** make AddressSanitizer report a real memory error (heap/stack/global buffer overflow, use-after-free, double free, ...). The server detects it through ASan's own report callback and sends you the flag. Plain segfaults (including C stack exhaustion), out-of-memory and timeouts do not count.

**Target:** the official release [lua-5.5.0.tar.gz](https://www.lua.org/ftp/lua-5.5.0.tar.gz), **unmodified**, running the standard `lua` interpreter. The only host change is `ctf_lua.h` (in the attachment): only the base, coroutine, string, math, utf8 and table libraries are available (no `io`, `os`, `package`, `debug`); `dofile`/`loadfile` are removed and `load` only accepts text chunks (the Lua manual says malformed binary chunks can crash the interpreter, so that is not a bug); memory is limited to 64 MiB.

**Rules:** each line you send is one Lua program (max 16384 bytes), run by a fresh `lua` process with a 6 second timeout. Use `print()` for output; you get the output back followed by `[exit N]`.

**Connect:** start an instance and use the `nc` command shown on this page. Instances last 10 minutes and can be extended.

**Attachment:** the exact `lua` binary, `server.py`, `ctf_lua.h` and a Dockerfile that reproduces the remote environment exactly (same pinned base image, same libc). Run it locally with the commands in the README.

## Attack plan / hints

1. GOLDEN PATH: https://www.lua.org/bugs.html lists every bug of 5.5.0 fixed in 5.5.1, each with a tiny Lua repro. Port the repros (table.sort, utf8, string.format/pack, coroutine.close, goto/label, metamethod reentrancy, integer overflow in string.rep, table.move overlapping, os-free).
2. Also diff lua-5.5.0 vs lua-5.5.1 source (only bug fixes) and test each fix's regression test in testes/.
3. Constraints: only base/coroutine/string/math/utf8/table; no debug library (so no getinfo tricks); `load` text-only; 64MiB allocator cap; 6s timeout; one program per line (<=16KB).
4. ASan report => flag; stack overflow and OOM are excluded, so aim at heap UAF/overflow.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit lua-old-asan "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-lua-old-asan . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-lua-old-asan
```
