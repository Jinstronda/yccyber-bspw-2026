# BRIEF — hermes-current-pwn (read this first, then your lane)

Challenge: read `/flag` (mode 0444, world readable) inside the challenge container by running
ONE JavaScript program on Facebook Hermes at the pinned HEAD of `main`, ASan build, x86-64.
An ASan crash alone does NOT win: the server (MODE=pwn) never hands out the flag; only bytes we
print ourselves count.

Absolute paths (WORK = this directory):
- WORK = /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/hermes-current-pwn
- Binary: WORK/kit/hermes-current-pwn/hermes  (ELF x86-64, PIE, 245 MB, ASan, NOT stripped,
  full DWARF, needs libicuuc.so.76 / libicui18n.so.76 / libicudata.so.76 / libc)
- Server: WORK/kit/hermes-current-pwn/server.py (read it, MODE=pwn branch)
- Sibling challenge dir: ../hermes-current-asan (same binary family; its work/ is EMPTY, there is
  no known bug handed to us. Finding the bug is part of this job.)

## Hard environment constraints (disk is 100% full, be gentle)
- NEVER run `docker system prune`, `docker rmi`, `docker rm` on containers you did not create,
  or delete anything outside WORK. Other agents are using this daemon.
- Do not `git clone` facebook/hermes (huge). Use the GitHub REST API / raw.githubusercontent.com
  for single files, and write only under WORK/work/<your-lane>/.
- OrbStack is flaky right now: retry docker calls (`for i in $(seq 20); do docker ps && break; sleep 10; done`).
  A 2-4x slowdown is expected (linux/amd64 emulated on arm64). Keep every docker command under 5 min,
  run long things with nohup + poll.

## Runtime (once docker answers)
Image already local: `debian:trixie` (has no ICU). Do NOT build new images. Create ONE container
per lane and install ICU inside it:
```
docker run -d --name <lane>-box --platform linux/amd64 \
  -v "$PWD/kit/hermes-current-pwn:/k:ro" -v "$PWD/work:/w" debian:trixie sleep 100000
docker exec <lane>-box bash -c 'apt-get update -qq && apt-get install -y -qq libicu76'
docker exec <lane>-box /k/hermes --version
```
If `libicu76` is not the package name, `apt-cache search libicu` inside the box.
Run JS:  `docker exec <lane>-box /k/hermes /w/<lane>/t.js`
ASan exit code for a real memory error: 197 (server sets exitcode=197 in asan mode only; locally
set `ASAN_OPTIONS=exitcode=197:abort_on_error=0:halt_on_error=1:detect_leaks=0` to reproduce the
grader's classification exactly).

## What a win looks like
Server protocol (tcp-eof): every line you send is appended to one program; a line `EOF` ends input.
In MODE=pwn the reply is only what hermes printed. So the exploit must print the flag bytes,
e.g. `print(flag)`.

## Exploit roadmap (agreed plan, follow it in your lane)
1. Find a memory bug in this exact binary (ASan report = candidate).
2. Weaponize to addrof/fakeobj (type confusion on a JSObject/HermesValue), then a fake
   JSArrayBuffer or corrupted JSArray length for arbitrary read/write inside the process.
3. Leak PIE base (a NativeFunction code pointer or a CodeBlock pointer), libc base (GOT entry),
   stack address (`environ`).
4. Control flow: overwrite a saved return address on the C++ stack (or a NativeFunction
   functionPtr_ with a setcontext/pivot gadget) with a ROP chain:
   `open("/flag",0)` -> `read(fd,buf,0x100)` -> `write(1,buf,0x100)`, or
   `system("/bin/sh -c 'cat /flag'")`.
5. Print, verify locally against a local server with CHALLENGE_FLAG='flag{test}', then run it on
   the remote instance and submit.

ASan caveat for step 2/3: ASan instruments interpreter loads/stores, so arbitrary reads must stay
inside unpoisoned regions. Hermes' GC segments are mmap'd (not poisoned) and large ArrayBuffer
backing stores are single allocations, so prefer reads inside those; avoid redzones.

Alternative route worth 10 minutes, not more: check whether the hermes CLI exposes ANY legitimate
file read (`globalThis` own property names, `HermesInternal`, dynamic `import()`, source maps,
`loadSegment`, `readline`, `-X` flags). If such an API exists the challenge collapses to one line.

## Reporting
Every lane writes `WORK/work/<lane>/REPORT.md` (what you tried, exact commands, results, artifacts)
and puts raw evidence next to it. Candidate crashers go to `WORK/work/<lane>/crashes/*.js` with the
ASan report as `*.txt`. Candidate payloads for the final run go to `WORK/payloads/`. Never leave
evidence only in your reply.
