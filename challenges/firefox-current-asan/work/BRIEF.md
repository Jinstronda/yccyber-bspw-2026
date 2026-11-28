# SHARED BRIEF — firefox-current-asan (read this first, every lane)

CTF: yccyber.club "Break Something People Want", window ends 2026-11-28 18:00 UTC. 1000 pts, 0 solves.
Challenge dir: `/Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/firefox-current-asan`
Kit (exact target, unmodified): `kit/firefox-current-asan/firefox/` (2.2 GB, official Mozilla ASan build, linux x86-64).

## Target facts (verified from kit, 2026-11-28 11:50 UTC)
- `application.ini`: Version=160.0.1, BuildID=20261116130455, CodeName=**Nightly**,
  SourceStamp=`b1145b0710192f716be5f59f5b2dfeed650d5294` (mozilla-central changeset, 2026-11-16).
- ASan is real: `firefox-bin` exports `__asan_report_load1/2/4/8/16`, `libxul.so` has `__asan_init`.
  Both have `debug_info`, not stripped. `llvm-symbolizer` ships in the tree.
- **No `js` shell** in the dist. Every trigger must come from a page (or a file URL) loaded by the browser.
- Remote: headless, fresh profile per run, unprivileged user, **sandbox disabled**, 10-min instance,
  protocol `http-browser` (a page/JS upload; discover the form at `GET /`).

## Win condition
AddressSanitizer must write its OWN report (heap-buffer-overflow / heap-use-after-free / stack-buffer-overflow /
global-buffer-overflow / SEGV-on-shadow / alloc-dealloc-mismatch ...) into the server's log dir.
MOZ_CRASH, null deref, OOM, timeout, JS exception do NOT count. Any ASan-written report counts.

## Local runner (already provisioned by the lead)
Image tag `ctf-ff-cur-asan` = debian:trixie-slim + GTK/ALSA/mesa/softpipe deps (built by
`work/runner/Dockerfile`; check `docker images | grep ctf-ff-cur-asan`; if missing, build it:
`cd work/runner && docker build --platform linux/amd64 -t ctf-ff-cur-asan .` with nohup, ~2-5 min).
The kit is **mounted**, never copied:

```
work/runner/run1.sh <page.html|page.js|url> <timeout_sec> [prefs=default|feature] [name]
# -> writes work/out/<name>/ {asan.*, stdout.log, verdict.txt}
# verdict.txt starts with HIT when an ASan report was written
```
Raw form (equivalent):
```
docker run --rm --platform linux/amd64 -v "$PWD/kit/firefox-current-asan/firefox:/opt/firefox:ro" \
  -v "$PWD/work/out:/logs" -v "$PWD/work/cand:/cand" ctf-ff-cur-asan \
  /opt/firefox/firefox --headless --no-remote --new-instance -no-first-run -profile /tmp/p \
  -width 1280 -height 800 file:///cand/test.html
```
Success = `work/out/<name>/asan.*` contains `ERROR: AddressSanitizer`.
Firefox will not exit by itself; `timeout` bounds the run, then the logs are inspected.
Report symbolization works out of the box (`ASAN_OPTIONS=symbolize=1`, llvm-symbolizer on PATH).

## Remote protocol facts (from firefox-current-pwn probe, same harness family)
- The TCP endpoint answers HTTP/0.9-style: `curl -sS http://host:port/` fails with
  "Received HTTP/0.9 when not allowed" => it is a **raw socket that speaks a tiny custom protocol**.
  Read the banner with `printf '\n' | nc -q 3 host port` or a plain python socket before assuming HTTP.
- `scripts/ycc.py start <id>` prints JSON with host/port; `stop <id>` frees it. Only ONE instance
  exists globally at a time: never hold one longer than a single probe unless you are the submit lane.

## Rules for every lane
- Write only inside `work/lanes/<your-lane>/` (plus `work/out/` for run output). Never edit another lane.
- Keep every artifact on disk as you go; a lane that dies must not take evidence with it.
- Local runs: `timeout` always, max ONE docker run in flight per lane (host RAM is shared with 30
  other challenge swarms). Page self-close via `setTimeout(()=>{try{window.close()}catch(e){}},N)` is
  optional; the timeout does the work.
- Prefer **default prefs** (what the remote runs). `prefs=feature` adds nightly/experimental prefs
  (`work/runner/user-feature.js`); a candidate that only fires with feature prefs is a weak candidate.
- Prefer primary sources: `hg.mozilla.org`, `searchfox.org`, `github.com/mozilla/gecko-dev`,
  `bugzilla.mozilla.org` REST (rate-limited: it answers 429 to plain curl, use a browser UA, one
  query at a time, back off 30 s, and fall back to searchfox/hg if it stays 429).
- Network egress works. Do not start a remote instance unless your task says so.
- Report: what you found, absolute artifact paths, exact repro command, and honest confidence.
  Candidate-only is a valid result. Never claim a reproduction you did not see.

## Highest-yield hypotheses (rank by impact x likelihood)
1. Bug fixed on trunk **after** 2026-11-16 (build date) => still present in this binary. Testcase in the bug.
2. JS engine: Ion/Warp type confusion, wasm GC/exception handling, RegExp irregexp, structured clone,
   ArrayBuffer detach races, `Atomics`/SharedArrayBuffer in workers.
3. Storage: IndexedDB (blobs, structured clone of exotic objects, cursor mutations), FileSystem
   (OPFS) handles, Cache API, QuotaManager.
4. Graphics: WebGL/WebGPU with software rendering, canvas `drawImage` edge cases, SVG filters,
   CSS grid/anchor/`content-visibility`.
5. Media: `WebCodecs` VideoDecoder/AudioDecoder with crafted bitstreams, `<video>` with a mutated
   container (Firefox ships ffmpeg: `libmozavcodec.so`, `libgkcodecs.so`), image decoders
   (JPEG/WebP/AVIF/PNG), and font sanitizing (OTS) via `FontFace` with a mutated TTF
   (`kit/.../firefox/fonts/TwemojiMozilla.ttf` is a ready seed).
