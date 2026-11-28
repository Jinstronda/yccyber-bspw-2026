# QuickJS: November 2026 ASan  ·  `quickjs-current-asan`

- category: Binary Exploitation   points: 1000   solves: 0   author: NebuSec
- tags: quickjs, asan
- challenge page: https://yccyber.club/challenges?challenge=quickjs-current-asan
- goal (one line): ASan memory error on QuickJS @ e585640 (2026-11-10, HEAD).
- protocol: `tcp-eof` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

The latest QuickJS (November 2026), built with AddressSanitizer.

**Goal:** make ASan report a real memory error (heap/stack/global buffer overflow, use-after-free, double free, ...). The server detects it through ASan's own report callback and sends you the flag. Plain segfaults, out-of-memory and timeouts do not count.

**Target:** upstream [QuickJS](https://github.com/bellard/quickjs) at commit `e585640ffa2cf88ce7c2d587583c6fe15928ec2f` (2026-11-10).

**Rules:** Send your JavaScript payload to the challenge endpoint, ends with `EOF`. 

**Connect:** start an instance and use the `nc` command shown on this page. Instances last 10 minutes and can be extended.

**Attachment:** QuickJS binary runs on the server. 

## Attack plan / hints

1. No fix to copy from: fuzz the shipped ASan qjs locally (fast startup ~10ms) with grammar-aware JS generation + mutation of test262/fuzz corpora.
2. Seed corpus: test262 tests vendored in the upstream repo (tests/), QuickJS's own tests, and payloads that crashed older versions (see ../quickjs-old-asan/payloads).
3. Target the newest features (2026 additions: iterator helpers, decorators, RegExp modifiers, Float16Array, ShadowRealm-ish proposals) — newest code has the least fuzzing.
4. Anything ASan reports counts; keep payload < 1MB and deterministic.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit quickjs-current-asan "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-quickjs-current-asan . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-quickjs-current-asan
```
