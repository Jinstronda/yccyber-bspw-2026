# BRIEF — quickjs-current-asan leaf lanes

## Goal
Make **ASan fire** on the shipped QuickJS binary. Win = the process exits **197** and prints
`ERROR: AddressSanitizer: <...>`. Plain SEGV without an ASan header, "out of memory", timeouts
and ordinary JS exceptions do **not** count.

## What is already established (do not re-derive)
- Target = bellard/quickjs @ `e585640ffa2cf88ce7c2d587583c6fe15928ec2f` (2026-11-10),
  `CONFIG_VERSION 2026-06-04`, built with `CONFIG_TEMPORAL_INTL`, **ASan**.
- `Intl` and `Temporal` globals exist in the binary but are **only registered with the
  `--experimental` flag** (`qjs.c: enable_experimental`). The remote runner almost certainly
  runs plain `qjs file.js`, so **assume Intl/Temporal are unreachable on the remote**. You may
  test them locally with `--experimental` as a fallback, but do not spend your whole lane there.
- Kit binary (x86-64 Linux, exact remote build) is at
  `../../attachments/quickjs-current-asan/kit/quickjs-current-asan/qjs` (20 MB, not stripped,
  has DWARF).
- Full upstream git history is local. `git -C work/qjs-src log --oneline e585640..2519774`
  = **19 bug fixes made AFTER our pin**. Each is a live bug in our binary. Invert the fix.
- Already ruled out by the coordinator:
  - `f = f.bind(null)` x100000 then `x instanceof f` → clean `InternalError: stack overflow`,
    caught by QuickJS's own check. No ASan. (commit 557d843)
  - `Math.sumPrecise(new Array(300).fill(2**53-1))` → signed-integer overflow in the accumulator,
    wrong value, **no** OOB write (acc[] indices bounded by 38 of 39 limbs). (commit 0a0f817)

## Local runner (native arm64 ASan build of the same commit, ~8 ms/run, use for all iteration)
```bash
cd /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/quickjs-current-asan
ASAN_OPTIONS=exitcode=197:abort_on_error=0:detect_leaks=0:allocator_may_return_null=1 \
  timeout 30 work/qjs-src/qjs payloads/<file>.js 2>&1 | head -40; echo "RC=${PIPESTATUS[0]}"
```
`RC=197` + `ERROR: AddressSanitizer:` = win. Always `timeout`. Always cap loop counts first, then
scale up. Do not rebuild the binary and do not modify `work/qjs-src`.

## Authoritative verification
The real linux/amd64 binary only runs on the remote instance (`ycc.py send`), which the
**coordinator alone** drives. Your job ends at: a local `RC=197` with an ASan header, saved as a
payload file plus the transcript.

## The 19 fixes after our pin (read `git show <sha> -- quickjs.c`)
```
2519774 array alloc/realloc overflow checks (#536,#535)   64049e7 missing add_arg() error check
a6da4a3 limit the number of lexical scopes (#610)          c4b449c fixed array literal parsing
0a0f817 fixed Math.sumPrecise                              c9d81f5 destructuring needs ':' after prop name
1eb3862 nan boxing: faster NaN detection                  8cf856b private brand check: expect TOK_IN
7e59fe8 Function.prototype.toString on revoked proxy      2f97a49 don't take value of dropped iterator items
d28175a stack overflow check in JS_IteratorNext fast path  3579302 build_for_in_iterator exception handling
b833931 drop new prototype's ref when shape not writable   dfe36a8 release element fns when allSettled/any fails
557d843 stack check when instanceof follows a bound fn     fbc494b Iterator.from wrapper next() method
1eba383 stack depth of optional call through a with scope  76feca5 poll interrupts on OP_with_* branch
```
Also `git log --oneline e585640..2519774 -- tests/` to see regression tests.

## Write rules
- Candidates: `payloads/<lane>-<n>-<slug>.js` (flat). Notes: `work/lanes/<lane>.md`.
- Never touch another lane's files, `work/qjs-src`, or `attachments/`. Disk is tight (~8 GB
  free host-wide, it filled up once already): no multi-GB downloads, no docker image pulls.
- Per candidate record: the JS, the commit it targets, the exact first `ERROR: AddressSanitizer`
  line, verdict `FIRES` / `no-crash` / `clean-error`. Record negatives too.
- Deterministic, < 64 KB, single `print` so you can tell it ran. Smallest firing input wins.

## Docker is jammed
`docker create` hangs (OrbStack wedged by parallel swarms). Do not burn time on docker. Native
build only.
