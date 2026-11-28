# LANE BRIEF v2 — firefox-old-asan (read fully before any tool call)

Root (call it `$C`):
`/Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/firefox-old-asan`

Also read `$C/work/BRIEF.md` (v1, target facts) and `$C/work/lanes/lead/HANDOFF.md` (measured blockers).

## Win condition
AddressSanitizer itself must write a report (`ERROR: AddressSanitizer: heap-buffer-overflow` /
`heap-use-after-free` / `stack-buffer-overflow` / `global-buffer-overflow` / SEGV in shadow) in a
Firefox **151.0.1** process. MOZ_CRASH, null deref, OOM, JS exception, timeout = zero points.

## Target facts (do not re-derive)
- Kit: `$C/kit/firefox-old-asan/firefox/` = official Mozilla ASan Linux x86-64 dist, 1.9 GB,
  libxul.so unstripped, `llvm-symbolizer` present.
- Version 151.0.1, BuildID 20260520211922, SourceStamp `08b6bd8d41197610421c9afa119fdf1cb8b8153e`.
- **There is no `js` shell binary in the dist.** Every trigger must be reachable from a page or a
  script the browser loads. Bug testcases written for `js --fuzzing-safe poc.js` do NOT run as-is;
  they need a shell shim or a rewrite into DOM-triggered form.
- Remote: sandbox disabled, headless, fresh profile, unprivileged user, 10-min instance,
  protocol `http-browser` (upload form at `GET /`).

## Environment blockers measured by the lead (respect them)
- Docker: `docker run` **hangs, container creation never completes** (VM Total Memory 5.852 GiB,
  load 8.12 on 10 CPUs, host disk 6.5 GB free). `docker ps`/`exec` on existing containers works.
  `debian:trixie-slim` and `debian:trixie` images already exist locally. `docker build` failed
  earlier on "lease does not exist" and on a pull EOF. Assume docker is broken until a lane proves
  otherwise; the harness lane owns that fight.
- Do **not** prune images, stop containers, or kill processes you did not start. Other CTF
  subswarms are running on the same host. Only `--rm` containers you created yourself.
- **Only one remote instance exists for the whole CTF.** The remote lane owns it. No other lane
  may call `ycc.py start`.

## Hard lane rules
- Write only inside your own `$C/work/lanes/<lane>/`. Never edit another lane's files, never edit
  `$C/scripts/`, `$C/README.md`, or `$C/kit/`.
- Save evidence to disk continuously (`raw/`, `logs/`, `notes.md`, `cand.json`). A lane that dies
  must leave its evidence behind. Never hold a result only in your final message.
- Bound every command: `timeout` on anything that can hang (network, docker, browser).
  No single bash call over 10 minutes; use `nohup ... &` plus polling for long jobs.
- Prefer primary sources: `bugzilla.mozilla.org/rest/...`, `hg.mozilla.org`, `github.com/mozilla/gecko-dev`,
  `searchfox.org`, `oss-fuzz` issue tracker, `archive.mozilla.org`. Network egress works; bugzilla
  sometimes times out, retry once with a 30 s timeout.
- Bugzilla REST reads are anonymous-safe; add `&include_fields=id,summary,status,resolution,target_milestone,keywords,cf_crash_signature,cf_last_resolved,cf_sec_approval` to shrink payloads.
  Attachment bytes: `https://bugzilla.mozilla.org/attachment.cgi?id=<attid>` (raw file, follow redirects).

## Candidate quality bar (what "good" means here)
A usable candidate is a bug that is ALL of:
1. Fixed **after** 151.0.1 shipped (fixed/verified in 152, 153, 154, 155, 156, 157...; a fix that
   landed before 2026-05-20 is useless because the target already contains it).
2. Memory-unsafe in a way ASan reports (UAF, OOB read/write, stack/global overflow). Assertion
   failures and "differential behaviour" bugs are near-worthless: they need a debug build.
3. Has a public testcase attachment, or the fix diff is small enough to invert into a PoC.
4. Reachable from a content page without a special build: DOM/HTML/CSS/canvas/WebGL/IndexedDB/
   Workers/WebCodecs/wasm are all fine; `js --fuzzing-safe` shell-only testcases need the shim.
   Bugs marked `unsupported-config` or needing `MOZ_DISABLE_*`/fuzzing flags are lower priority.

Rank by (a) testcase exists, (b) trivially convertible to a page, (c) DOM vs JS-engine.

## Reporting format (end of task, under 250 words)
STATUS, what you produced, absolute artifact paths, exact repro command if any, and your
confidence that it fires ASan (measured vs inferred). Candidate-only is a valid, useful result.
Never write "impossible": write the route that failed and the next route.
