# QuickJS: November 2026 Pwn  ·  `quickjs-current-pwn`

- category: Binary Exploitation   points: 1000   solves: 0   author: NebuSec
- tags: quickjs, pwn
- challenge page: https://yccyber.club/challenges?challenge=quickjs-current-pwn
- goal (one line): Read /flag (root 0400). qjs runs as root, NO ASan. Need a full exploit from a JS memory bug.
- protocol: `tcp-eof` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

The latest QuickJS (November 2026), normal build without ASan.

**Goal:** read `/flag` (owned by root, mode 0400; `qjs` runs as root with no capabilities). There are no file APIs in JavaScript, so you need a full exploit.

**Target:** upstream [QuickJS](https://github.com/bellard/quickjs) at commit `e585640ffa2cf88ce7c2d587583c6fe15928ec2f` (2026-11-10).

**Rules:** Send your JavaScript payload to the challenge endpoint, ends with `EOF`. 

**Connect:** start an instance and use the `nc` command shown on this page. Instances last 10 minutes and can be extended.

**Attachment:** QuickJS binary runs on the server. 

## Attack plan / hints

1. Same binary version as quickjs-current-asan (e585640): any ASan bug found there is a candidate; here you must turn it into RW primitives.
2. QuickJS exploitation classics: JSValue NaN-boxing (32-bit tag + 64-bit payload), ArrayBuffer/typed-array backing_store pointer overwrite, JSRuntime->class_array function pointers (JS_CLASS_* dispatch table), and bytecode/regexp objects holding C pointers.
3. Get addrof/fakeobj via type confusion on a Float64Array vs JSObject*; overwrite a JSFunction's u.func.cfunc pointer or a class's finalizer, then call a libc gadget; the binary is PIE but not ASan, checksec it.
4. No file API in JS: either ROP to open/read/write syscalls or overwrite a JS function pointer with a stack pivot into a ROP chain built in an ArrayBuffer.
5. Print leaks with console.log; the server returns stdout.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit quickjs-current-pwn "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-quickjs-current-pwn . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-quickjs-current-pwn
```
