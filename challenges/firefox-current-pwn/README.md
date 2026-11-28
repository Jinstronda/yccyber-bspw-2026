# Firefox 160.0.1 RCE  ·  `firefox-current-pwn`

- category: Binary Exploitation   points: 1000   solves: 0   author: NebuSec
- tags: firefox, browser, rce
- challenge page: https://yccyber.club/challenges?challenge=firefox-current-pwn
- goal (one line): RCE in Firefox 160.0.1 (sandbox disabled) -> run /readflag or read /flag.
- protocol: `http-browser` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

The latest Firefox release (160.0.1), the official build everyone runs.

**Goal:** Get remote code execution. 

**Target:** unmodified Mozilla build, Linux x86-64. The **sandbox is disabled**. Every run starts a fresh headless Firefox with a new profile as an unprivileged user.

Instances last 10 minutes and can be extended.

**Attachment:** the exact target Firefox binary distribution for Linux x86-64, including its required libraries and resources.

## Attack plan / hints

1. Same build as firefox-current-asan; reuse its bug. With the sandbox off, a single renderer-RCE chain is enough.
2. Classic JS-engine exploitation: addrof/fakeobj via type confusion, then arbitrary read/write; escape the JS heap, build ROP; or abuse JIT RWX pages (W^X off in some builds) to run shellcode.
3. Check whether /flag is readable directly by the browser process user (0444?) or needs /readflag (setuid): description says RCE -> run /readflag.
4. Deliverable: HTML/JS page that spawns the flag output; print it into the DOM or alert (the server returns page/log).

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit firefox-current-pwn "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-firefox-current-pwn . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-firefox-current-pwn
```
