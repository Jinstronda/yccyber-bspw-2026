# Lua 5.5.1 Pwn  ·  `lua-current-pwn`

- category: Binary Exploitation   points: 1000   solves: 0   author: NebuSec
- tags: lua, pwn
- challenge page: https://yccyber.club/challenges?challenge=lua-current-pwn
- goal (one line): Read /flag (root 0400) from stock Lua 5.5.1, no ASan, runs as root -> full exploit needed.
- protocol: `tcp-line` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

The latest Lua release (5.5.1), normal build without ASan.

**Goal:** read `/flag` (owned by root, mode 0400; `lua` runs as root with no capabilities). There are no file or OS APIs in Lua here, so you need a full exploit.

**Target:** the official release [lua-5.5.1.tar.gz](https://www.lua.org/ftp/lua-5.5.1.tar.gz), **unmodified**, running the standard `lua` interpreter. The only host change is `ctf_lua.h` (in the attachment): only the base, coroutine, string, math, utf8 and table libraries are available (no `io`, `os`, `package`, `debug`); `dofile`/`loadfile` are removed and `load` only accepts text chunks (the Lua manual says malformed binary chunks can crash the interpreter, so that is not a bug); memory is limited to 64 MiB.

**Rules:** each line you send is one Lua program (max 16384 bytes), run by a fresh `lua` process with a 6 second timeout. Use `print()` for output; you get the output back followed by `[exit N]`.

**Connect:** start an instance and use the `nc` command shown on this page. Instances last 10 minutes and can be extended.

**Attachment:** the exact `lua` binary, `server.py`, `ctf_lua.h` and a Dockerfile that reproduces the remote environment exactly (same pinned base image, same libc). Run it locally with the commands in the README.

## Attack plan / hints

1. No io/os: need arbitrary read of /flag through memory corruption. Lua 5.5 exploitation: TString (short/long, hash, extra), Table array/node parts, closure UpVal, Udata with metatable, CClosure f pointers, and the global_State string table.
2. Classic plan: UAF or OOB on a table/string -> fake TValue with a forged TString pointing at arbitrary memory -> string.byte/print leaks; then overwrite a C closure's function pointer with system/execve or use a stack pivot.
3. Lua runs as root, so `os.execute` is unavailable but ROP/syscalls work; alternatively overwrite lua_CFunction pointer with a gadget that calls execve('/readflag').
4. Reuse the bug found for lua-current-asan (same 5.5.1 release).

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit lua-current-pwn "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-lua-current-pwn . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-lua-current-pwn
```
