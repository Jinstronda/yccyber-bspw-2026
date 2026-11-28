# quickjs-old-asan — QuickJS snapshot 2026-05-28, ASan, win = ANY ASan report (exit 197)
No server.py in kit: run `qjs` yourself in docker with ASAN_OPTIONS=exitcode=197:abort_on_error=0:detect_leaks=0:allocator_may_return_null=1.
Remote: TCP; per connection send ONE JS program ending with a line `EOF`; if ASan fires the service returns the flag.
Local runner: `docker run --rm --platform linux/amd64 -v $PWD/challenges/quickjs-old-asan:/w -w /w -e ASAN_OPTIONS=exitcode=197:abort_on_error=0:detect_leaks=0 debian:trixie-slim /path/qjs t.js`
Copy the binary once: `docker cp attachments/quickjs-old-asan/kit/quickjs-old-asan/qjs local-qjs:/qjs`.
Hunt: (1) known bellard/quickjs issues between 2026-05 and now (git log of quickjs upstream, GitHub issues,
oss-fuzz bugs) and reproduce the PoC JS; (2) fuzz: mutate JS snippets (test262-style) in parallel, check rc==197.
Quick wins to try: Intl/Date edge cases, regexp backtracking buffers, `JSON.parse` deep, TypedArray/DataView,
`String.prototype.normalize`, Proxy over exotic targets, `structuredClone`, generators + stack overflow,
`Array.prototype.sort` comparator reentrancy, BigInt ops, `eval` of huge nested code, optional-chaining.
Submit: `python3 scripts/ycc.py submit quickjs-old-asan 'flag{...}'`
