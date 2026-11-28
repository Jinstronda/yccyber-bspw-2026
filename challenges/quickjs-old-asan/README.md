# QuickJS: May 2026 ASan  ·  `quickjs-old-asan`

- category: Binary Exploitation   points: 1000   solves: 1   author: NebuSec
- tags: quickjs, asan
- challenge page: https://yccyber.club/challenges?challenge=quickjs-old-asan
- goal (one line): ASan must report a real memory error on upstream QuickJS @ e182e3df (2026-05-14).
- protocol: `tcp-eof` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

QuickJS from May 2026, built with AddressSanitizer.

**Goal:** make ASan report a real memory error (heap/stack/global buffer overflow, use-after-free, double free, ...). The server detects it through ASan's own report callback and sends you the flag. Plain segfaults, out-of-memory and timeouts do not count.

**Target:** upstream [QuickJS](https://github.com/bellard/quickjs) at commit `e182e3df5c51017a7faa97a654b3f2b9c6330448` (2026-05-14)

**Rules:** Send your JavaScript payload to the challenge endpoint, ends with `EOF`. 

**Connect:** start an instance and use the `nc` command shown on this page. Instances last 10 minutes and can be extended.

**Attachment:** QuickJS binary runs on the server. 

## Attack plan / hints

1. GOLDEN PATH: diff bellard/quickjs e182e3df..e585640 (Nov 2026 HEAD) and read every commit that fixes a memory bug; the CTF pins the *old* commit because a bug was fixed after it.
2. Sub-areas that historically break: Array.prototype.sort/with, RegExp (backtracking, named groups), JSON.parse/stringify with proxies, BigInt, structuredClone, WeakRef/FinalizationRegistry, generators/async, TypedArray detach, Proxy traps, Map/Set iterators, string rope flattening, class fields, `with`, destructuring, `for-in` on proxies, `Atomics`.
3. Reproduce locally with the shipped ./qjs ASan binary under docker linux/amd64 (boots in <1s). ASan_OPTIONS from kit; any heap-buffer-overflow / UAF / double-free counts.
4. Payload = the JS source, sent to the challenge port, terminated by a line `EOF`.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit quickjs-old-asan "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-quickjs-old-asan . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-quickjs-old-asan
```
