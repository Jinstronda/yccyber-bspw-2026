# Firefox 160.0.1 ASan  ·  `firefox-current-asan`

- category: Binary Exploitation   points: 1000   solves: 0   author: NebuSec
- tags: firefox, browser, asan
- challenge page: https://yccyber.club/challenges?challenge=firefox-current-asan
- goal (one line): ASan report in Firefox 160.0.1 (latest, sandbox off).
- protocol: `http-browser` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

The latest Firefox release (160.0.1), Mozilla's official ASan build of that release.

**Goal:** make AddressSanitizer report a real memory error in any Firefox process. The server only accepts reports that ASan itself writes to a log directory your page cannot reach. Plain crashes (MOZ_CRASH, null dereferences, OOM) and timeouts do not count.

**Target:** unmodified Mozilla build, Linux x86-64. The **sandbox is disabled**. Every run starts a fresh headless Firefox with a new profile as an unprivileged user.

Instances last 10 minutes and can be extended.

**Attachment:** the exact target Firefox binary distribution for Linux x86-64, including its required libraries and resources.

## Attack plan / hints

1. No fixed version to copy: fuzz. Nightly-only fixes after 160.0.1 in bugzilla are the best lead (bugs fixed on trunk in Nov 2026 are still present in 160.0.1).
2. Highest-yield: JS JIT (Ion/Warp) with type-confusion patterns, wasm, DOM/IndexedDB, WebGL/WebGPU, WebCodecs, CSS grid/anchor positioning, SVG filters, Workers/SharedArrayBuffer.
3. Run the shipped ASan firefox locally headless under docker; a crash takes ~2-5s per iteration.
4. ASan text written by the browser process to the log dir is the only accepted evidence; a JS-visible crash page is not enough.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit firefox-current-asan "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-firefox-current-asan . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-firefox-current-asan
```
