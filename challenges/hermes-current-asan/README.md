# Hermes (main) ASan  ·  `hermes-current-asan`

- category: Binary Exploitation   points: 1000   solves: 0   author: Fabraix
- tags: hermes, jsvm, asan, 0day
- challenge page: https://yccyber.club/challenges?challenge=hermes-current-asan
- goal (one line): ASan memory error in facebook/hermes (pinned HEAD of main), 20s timeout, ASan exit code 197 wins.
- protocol: `tcp-eof` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

Facebook Hermes (JavaScript VM, C++) at the pinned HEAD of `main`, built with AddressSanitizer.

**Goal:** make AddressSanitizer report a real memory error (heap/stack/global buffer overflow, use-after-free, double free, ...). The server detects it through ASan's exit code and sends you the flag. Plain exceptions, out-of-memory and timeouts do not count.

**Target:** the standalone `hermes` binary from [facebook/hermes](https://github.com/facebook/hermes), unmodified. Each line you send is appended to one JavaScript program, terminated by a line `EOF`; the program is run by a fresh `hermes` process with a 20-second timeout.

**Connect:** start an instance and use the `nc` command shown on this page. Instances last 10 minutes and can be extended.

## Attack plan / hints

1. Hermes is C++; attack surface: RegExp (JSC/Yarr-derived), Intl, typed arrays/BigInt, Function.prototype.toString, Proxy, Array.prototype.sort comparator reentrancy, generators/async, JSON, String.prototype.replace with callbacks, Hermes' own bytecode interpreter.
2. Shipped ./hermes is an ASan build; run locally in docker linux/amd64 to iterate in milliseconds.
3. Known-good patterns: Array.prototype.fill/sort on a length-changed array, TypedArray.prototype.set with overlapping buffers, RegExp lookbehind, String.prototype.normalize, `new Intl.NumberFormat` with odd locales, nested `with`, `eval` of huge nested functions, `Error.captureStackTrace`.
4. Multiple lines are concatenated into ONE program until a line `EOF`.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit hermes-current-asan "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-hermes-current-asan . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-hermes-current-asan
```
