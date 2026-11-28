# SHARED BRIEF — firefox-old-asan (read this first, every lane)

CTF: yccyber.club "Break Something People Want", ends 2026-11-28 18:00 UTC. 1000 pts, 0 solves.
Challenge dir: `/Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/firefox-old-asan`
Kit (exact target): `kit/firefox-old-asan/firefox/` — official Mozilla ASan build, Linux x86-64.

## Target facts (verified from kit)
- `application.ini`: Version=151.0.1, BuildID=20260520211922,
  SourceStamp=`08b6bd8d41197610421c9afa119fdf1cb8b8153e` (mozilla-central changeset), CodeName=Nightly.
- `libxul.so` has debug_info, not stripped. `llvm-symbolizer` ships in the tree (needed for symbolized ASan stacks).
- **No `js` shell binary in the dist.** Everything must be triggered through the browser from a page or JS file.
- Sandbox is disabled on the remote. Fresh profile per run, unprivileged user, headless, 10-min instance.

## Win condition
AddressSanitizer must write its OWN report (heap-buffer-overflow / heap-use-after-free / stack-buffer-overflow /
global-buffer-overflow / SEGV in ASan shadow) into the server's log directory. Plain MOZ_CRASH, null deref, OOM,
timeout, or a JS exception do NOT count.

## Local runner (image build already launched by the lead)
- Image tag: `ctf-firefox-old-asan` (built from `work/runner/Dockerfile`, `--platform linux/amd64`).
- If `docker images | grep ctf-firefox-old-asan` is empty, build it yourself:
  `cd work/runner && docker build --platform linux/amd64 -t ctf-firefox-old-asan .` (takes 10-25 min under emulation; run it with nohup and poll the log, never block).
- Run one page:
  `docker run --rm --platform linux/amd64 -v "$PWD/work/out:/logs" -v "$PWD/work/cand:/cand" ctf-firefox-old-asan \
     /opt/firefox/firefox --headless --no-remote --new-instance -profile /tmp/p -no-first-run /cand/test.html`
- ASan reports land in `/logs/asan.<pid>` inside the container => `work/out/asan.*` on the host.
  Success = a file matching `ERROR: AddressSanitizer`.
- Always bound runtime: `timeout 180 docker run ...`. Firefox will not exit on its own; kill after the page settles
  (`-jsconsole` is not available headless; use `--screenshot` or a `setTimeout` self-close, or just let timeout fire
  and then inspect /logs).
- Useful env: `ASAN_OPTIONS=detect_leaks=0:log_path=/logs/asan:symbolize=1`.

## Rules for every lane
- Write only inside your own `work/lanes/<your-lane>/`. Never touch another lane's files. Keep every artifact on disk.
- No secrets. Do not start more than one remote instance; the lead owns instance timing unless your task says otherwise.
- Prefer primary sources: `bugzilla.mozilla.org` REST, `hg.mozilla.org`, `github.com/mozilla/gecko-dev`,
  `archive.mozilla.org`, `searchfox.org`. Network egress works (bugzilla occasionally times out: retry once).
- Report at the end of your task: what you found, absolute paths of artifacts, exact repro command, and the
  confidence that it fires ASan. Candidate-only is a valid result; do not claim a reproduction you did not see.
