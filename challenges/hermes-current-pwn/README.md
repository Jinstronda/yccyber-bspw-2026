# Hermes (main) PWN  ·  `hermes-current-pwn`

- category: Binary Exploitation   points: 1000   solves: 0   author: Fabraix
- tags: hermes, jsvm, pwn, 0day
- challenge page: https://yccyber.club/challenges?challenge=hermes-current-pwn
- goal (one line): Read /flag (0444, unprivileged user). ASan crash is NOT enough: need a working exploit that leaks the file contents.
- protocol: `tcp-eof` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

Facebook Hermes (JavaScript VM, C++) at the pinned HEAD of `main`, built with AddressSanitizer.

**Goal:** read `/flag`. The flag is written with mode 0444 and the interpreter runs as an unprivileged user — a plain ASan report is not enough here, only a working exploit that leaks the file's contents wins.

**Target:** the standalone `hermes` binary from [facebook/hermes](https://github.com/facebook/hermes), unmodified. Each line you send is appended to one JavaScript program, terminated by a line `EOF`; the program is run by a fresh `hermes` process with a 20-second timeout.

**Connect:** start an instance and use the `nc` command shown on this page. Instances last 10 minutes and can be extended.

## Attack plan / hints

1. Hermes main HEAD, no ASan? (check kit: shipped binary is ASan). If ASan, exploitation means turning a memory bug into arbitrary read, then read /flag via a fake string/ArrayBuffer.
2. Hermes primitives: JSObject/JSArrayBuffer layout in Hermes (HermesValue NaN-boxing, 32-bit pointers in 64-bit HermesValue), ArrayBuffer backing store, JSString, HiddenClass transitions.
3. Path of least resistance: type confusion -> addrof/fakeobj -> fake JSArrayBuffer with attacker-controlled data pointer -> read /flag bytes -> print as string.
4. Reuse any ASan bug found for hermes-current-asan as the entry bug.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit hermes-current-pwn "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-hermes-current-pwn . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-hermes-current-pwn
```
