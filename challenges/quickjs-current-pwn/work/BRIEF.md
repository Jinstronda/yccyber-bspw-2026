# SHARED BRIEF — quickjs-current-pwn (read this first, do not re-read the whole repo)

## Objective
Win `quickjs-current-pwn` (yccyber CTF, ends 2026-11-28 18:00 UTC). Remote accepts a JavaScript
payload over TCP (terminated by EOF) and runs it in `qjs` as root, no ASan. Win = the payload
prints the contents of `/flag` (root, 0400). There is no file API in the JS the server exposes.

## Paths
ROOT=/Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/quickjs-current-pwn
SRC=$ROOT/work/qjs-src        # git repo, HEAD detached at target commit e585640 (2026-11-10)
BIN=$ROOT/kit/quickjs-current-pwn/qjs   # the exact remote binary: x86-64 PIE, NOT stripped,
                                        # full DWARF, built with GCC Debian 14.2.0, comp_dir /build/quickjs
ASANBIN=/Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/quickjs-current-asan/kit/quickjs-current-asan/qjs
                                        # ASan build of the SAME commit (x86-64)
Work dir: $ROOT/work.  Your notes: work/notes/<lane>.md.  PoC JS files: work/queue/<lane>_NN.js.

## Key intel already established (do not re-derive)
1. `origin/master` in $SRC has 39 commits AFTER e585640. Each one is a fix for a bug that IS
   PRESENT in the target commit. `git log e585640..origin/master --oneline` lists them.
   Highest-value memory-safety candidates, ranked:
   - `b50e8fc` "don't append in place to strings that are atoms" (1-line fix in
     JS_ConcatStringInPlace: `if (js_rc(p1)->ref_count != 1 || p1->atom_type != 0)`). In-place
     append to an interned atom corrupts/relocates a shared JSString that the atom table still
     points at -> dangling JSString* / atom-table type confusion. Plain JS reachable.
   - `8922f5a` "safer and simpler Map/Set implementation" (full rewrite; old code kept
     JSMapRecord with ref_count + list + hash_next pointers, zombie records for iterators).
     Old-code UAF candidates: iterator/forEach record lifetime, hash chain after resize.
   - `3fe7cd5` js_obj_to_desc exception handling; `b833931` prototype refcount leak/UAF;
     `dfe36a8` Promise.allSettled/all release of element functions; `2519774` missing overflow
     checks on array allocations/reallocation; `4133ff4` Object.isFrozen/isSealed + leak;
     `5e0646c` indexOf/includes fast path; `a6eea6a` array at/with/toReversed HasProperty;
     `6d0b7e1` CreateDataPropertyOrThrow in array constructor; `2f97a49` dropped iterator items;
     `d28175a` stack overflow in JS_IteratorNext fast path; `3579302` build_for_in_iterator.
2. The binary DOES contain quickjs-libc (`js_std_loadFile`, `js_init_module_std/os`, `js_os_exec`)
   and is not stripped, so every symbol address is available. `js_std_loadFile(ctx, filename)`
   is a static function whose 2nd argument (rsi:rdx) is the JSValue filename and which RETURNS
   the file contents as a JS string. Exploit plan of record: once you have arbitrary R/W,
   overwrite a JSFunction's `u.func.cfunc` with `&js_std_loadFile` and call it with
   `this = "/flag"` (JS_Call passes this_val in rsi:rdx, exactly where filename goes), then
   print the returned string. No ROP, no libc base needed, only the PIE base (leak it by
   reading a native JSFunction's cfunc pointer, e.g. `print`).

## Machine reality (respect it)
- Host load average is ~130 from other agents. Docker amd64 emulation is extremely slow
  (a trivial `docker run` can take minutes). DO NOT build docker images, DO NOT `apt-get`.
- Fast oracle instead: build QuickJS natively for macOS arm64 from $SRC:
    cd $SRC && make -j4 qjs            # plain build
    # ASan build: copy tree or use `make` with CFLAGS/LDFLAGS:
    #   make clean && make -j4 qjs CONFIG_ASAN? -> simplest: clang -g -O1 -fsanitize=address \
    #   -o work/notes/qjs-asan qjs.c quickjs.c quickjs-libc.c libregexp.c libunicode.c cutils.c dtoa.c \
    #   libbf.c -lm -lpthread   (drop libbf if not in tree)
  The memory bug is source-level, so it reproduces natively. Only the final payload must be
  validated on the x86-64 kit binary (docker, few runs, nohup + poll, never block >5 min).
- Long jobs: `nohup ... > log 2>&1 &` then poll. Never let one call sit >5 min.

## Rules
- DO NOT run `scripts/ycc.py start|send|stop`. The coordinator owns the single remote instance.
- Only ONE docker container at a time per lane; kill what you start.
- Keep every artifact on disk as you go (a dying worker must not take evidence with it).
- Report facts with the command + observed output. No speculation presented as proof.
