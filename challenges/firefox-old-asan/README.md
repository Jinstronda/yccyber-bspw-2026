# Firefox 151.0.1 ASan  ·  `firefox-old-asan`

- category: Binary Exploitation   points: 1000   solves: 0   author: NebuSec
- tags: firefox, browser, asan
- challenge page: https://yccyber.club/challenges?challenge=firefox-old-asan
- goal (one line): ASan report in any Firefox 151.0.1 process (sandbox disabled, headless, fresh profile).
- protocol: `http-browser` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

Firefox 151.0.1 (May 2026), Mozilla's official ASan build of that release.

**Goal:** make AddressSanitizer report a real memory error in any Firefox process. The server only accepts reports that ASan itself writes to a log directory your page cannot reach. Plain crashes (MOZ_CRASH, null dereferences, OOM) and timeouts do not count.

**Target:** unmodified Mozilla build, Linux x86-64. The **sandbox is disabled**. Every run starts a fresh headless Firefox with a new profile as an unprivileged user.

Instances last 10 minutes and can be extended.

**Attachment:** the exact target Firefox binary distribution for Linux x86-64, including its required libraries and resources.

## Attack plan / hints

1. GOLDEN PATH: bugzilla.mozilla.org — fixed memory-safety bugs in 152..160 with a public testcase (often a JS file or HTML attachment). Search 'sec-critical', 'heap-buffer-overflow', 'use-after-free' with 'testcase' keyword and target 151.
2. Also: Mozilla's own fuzz corpus (js/src/tests, dom fuzz bugs), and Adam's 'bugmon' reports.
3. The kit's firefox/ tree is the exact ASan build: run locally with xvfb? No — headless: `MOZ_HEADLESS=1 ./firefox -profile <tmp> file.html` under docker linux/amd64 (needs the bundled libs, ASAN_OPTIONS=detect_leaks=0).
4. Triggers usually: JS engine (Ion/Warp, wasm), DOM (IndexedDB, WebGL, canvas, Workers), CSS/layout, media (WebCodecs), IndexedDB/FileSystem.
5. Server accepts a page/JS through its web UI; discover the exact upload protocol on the instance (GET /).

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit firefox-old-asan "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-firefox-old-asan . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-firefox-old-asan
```
