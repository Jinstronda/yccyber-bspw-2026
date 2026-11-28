# SHARED BRIEF — hermes-current-asan (read this first, do not skip)

## Goal
Trigger a real AddressSanitizer memory error inside Facebook Hermes JS VM (pinned HEAD of
`main`, unmodified, ASan build). The remote server treats ASan exit code **197** as the win and
prints the flag. Plain JS exception, OOM, timeout, or a plain segfault do NOT win.

## Target artifact (exact remote build)
`/Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/attachments/hermes-current-asan/kit/hermes-current-asan/hermes`
ELF 64-bit x86-64, PIE, with debug_info, not stripped, 244 MB. Runs only on linux/amd64.
`server.py` in the same dir is the exact remote harness: 128 KiB max input, 20 s timeout,
ASAN_OPTIONS=`exitcode=197:abort_on_error=0:halt_on_error=1:detect_leaks=0:allocator_may_return_null=1:handle_segv=0:handle_sigbus=0:handle_abort=0:handle_sigfpe=0:handle_sigill=0`,
run as uid 10001, LC_ALL=C, cwd=/tmp.

## How to run the binary (host is macOS arm64 — docker --platform linux/amd64 only)
The image `ctf-hermes-current-asan` is being built from the kit Dockerfile. Once it exists:

    D=/Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/hermes-current-asan
    docker run --rm --platform linux/amd64 -v "$D":/w -w /w \
      -e ASAN_OPTIONS='exitcode=197:abort_on_error=0:halt_on_error=1:detect_leaks=0:allocator_may_return_null=1:handle_segv=0:handle_sigbus=0:handle_abort=0:handle_sigfpe=0:handle_sigill=0' \
      ctf-hermes-current-asan timeout -s KILL 20 /usr/local/bin/hermes /w/work/case.js ; echo "rc=$?"

Faster loop (recommended): one long-lived container, exec per case.

    docker run -d --name hermes-loop --platform linux/amd64 -v "$D":/w -w /w \
      -e ASAN_OPTIONS='exitcode=197:abort_on_error=0:halt_on_error=1:detect_leaks=0:allocator_may_return_null=1:handle_segv=0:handle_sigbus=0:handle_abort=0:handle_sigfpe=0:handle_sigill=0' \
      ctf-hermes-current-asan sleep infinity
    docker exec hermes-loop sh -c 'timeout -s KILL 20 /usr/local/bin/hermes /w/work/case.js; echo rc=$?'

**rc=197 means WIN.** Also capture the `ERROR: AddressSanitizer:` block text as proof.
Hermes may not ship `print`; use `print()` if available else `console.log` / `throw`.

## Rules
- Stay inside `/Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/hermes-current-asan/`.
  Write ONLY to your own assigned files/dirs (given in your task). Never edit another lane's files.
- Keep every case file on disk under your own `work/<lane>/`. A lane that dies must not take
  evidence with it.
- Each bash call must finish in < 10 min. Use `nohup ... &` + polling for long fuzz loops.
- Report the exact file path of any rc=197 case plus the first 40 lines of the ASan report.
- Hermes version: identify from `strings` on the binary (look for `hermes` version banner,
  `Hermes version:`, git hashes) and report it — the research lane needs it.
- No em dashes in any output. Short sentences.
