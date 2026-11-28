# BRIEF — quickjs-old-asan leaf lanes

## Goal
Make ASan fire (heap/stack/global overflow, UAF, double free) on upstream bellard/quickjs at
commit `e182e3df5c51017a7faa97a654b3f2b9c6330448` (2026-05-14), using only a JavaScript file
fed to `qjs`. Plain segfault, OOM and timeout do NOT count.

## Facts already established (do not re-derive)
- Kit binary: `kit/quickjs-old-asan/qjs` (ELF x86-64, static ASan inside, Debian GCC 14.2, not stripped).
- It is built WITHOUT Intl, WITHOUT Temporal, WITHOUT ICU, and without the `std` module.
  => Every `intl/*` and `temporal/*` fix commit in the range is UNREACHABLE. Do not spend time there.
  Verify any assumption with `console.log(typeof Intl, typeof Temporal)`.
- Source trees: `work/qjs-e182` (worktree at the vulnerable commit, already built once on macOS),
  `work/qjs-src` (worktree at upstream HEAD, `git log e182e3df..HEAD` = 166 commits).
- HEAD commit range is local and complete; no network needed for diffs.

## Local repro harness (exact, works)
```bash
cd /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/quickjs-old-asan
docker run --rm --platform linux/amd64 \
  -e ASAN_OPTIONS=detect_leaks=0:abort_on_error=1:symbolize=1 \
  -v "$PWD/kit/quickjs-old-asan:/k:ro" -v "$PWD/work/cands:/w:ro" \
  debian:trixie /k/qjs /w/<yourfile>.js 2>&1 | head -60
```
- The script MUST be a real file path (qjs seeks; `/dev/stdin` fails with "Illegal seek").
- Put every candidate in `work/cands/<lane>/name.js`. Nothing else is shared-writable.
- Write your findings to `work/lanes/<lane>.md`: for each candidate give the JS, the commit it
  targets, the exact ASan line (`ERROR: AddressSanitizer: heap-buffer-overflow ...`), and a
  one-line verdict FIRES / no-crash / clean-error.
- Never write outside your own lane directory. Never `docker rm`/`prune`. Never edit `kit/`.

## Success criteria for a lane
At least one JS file that produces `ERROR: AddressSanitizer:` (not SEGV-on-null, not OOM kill,
not `out of memory`). Rank candidates by how short and deterministic they are. Prefer the
smallest deterministic trigger, because the remote feeds one script and the ASan callback must fire.

## Remote (only the coordinator runs this)
`python3 ../../scripts/ycc.py start|send|submit|stop quickjs-old-asan`. Payload = JS source plus
a final line `EOF`. Do not start instances yourself.
