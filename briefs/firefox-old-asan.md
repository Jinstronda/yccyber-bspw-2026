# firefox-old-asan — Firefox ASan, win = ANY ASan report
Kit is a `firefox` binary (x86_64). Run under debian trixie in docker; likely `firefox -headless -no-remote`
with a test page, or the JS shell if it is `js`. Check `docker run debian:trixie-slim /firefox --version`.
Local: copy binary into a debian container and drive it; ASan env handle_segv=0, exit 197 on error.
Hunt: known Mozilla ASan crashes (bugzilla.mozilla.org with keyword crash + ASan, oss-fuzz), or fuzz JIT
(`--ion-eager` if js shell), wasm, regexp, DOM APIs in headless page. Print an ASan-triggering page/JS.
Remote protocol: infer from server behaviour (connect and read banner — likely HTTP upload or TCP JS).
Submit: `python3 scripts/ycc.py submit firefox-old-asan 'flag{...}'`
