# quickjs-current-asan — binary reports "QuickJS version 2026-06-04" (NOT November)
Win = any ASan report on the TCP service (JS program + line `EOF`, 128 KiB cap).
Because the build is June 4, every bug fixed June→Nov applies. Small pure-JS candidates from upstream:
- #611 object spread of a primitive (b19b2ec) — `{...("abc")}`, also with a Proxy in between
- #597 js_get_length32 misuse (e25861c) — Array iterator on objects/strings with length > 2^32
- #585 array length truncation (3c4c6ed) — `a.length=0` on a huge sparse fast array then store/re-read
- #604 JS_DefineProperty malloc error (e36f864) — needs allocation failure: allocate huge ArrayBuffers
  (512MB+ works, 1GB times out) then Object.defineProperty data->accessor; combine with `--memory-limit`-less OOM
- #631/#619 GC/finalizer and Object.isFrozen paths
Read the upstream commits (`git show <sha>` in /tmp/qjsrepo2) for the exact repro, adapt to <=128KB.
Submit: `python3 scripts/ycc.py submit quickjs-current-asan 'flag{...}'`
