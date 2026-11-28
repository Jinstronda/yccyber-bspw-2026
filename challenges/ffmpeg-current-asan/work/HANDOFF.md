# HANDOFF — ffmpeg-current-asan (lane owner)

## Confirmed facts (evidence in this dir)
- Remote binary: `ffmpeg version 9.1`, gcc 14 ASan build, `--disable-network`, prefix /opt/ffmpeg,
  LD_PRELOAD=libasan.so.8 ctf_preload.so, ASAN_OPTIONS detect_leaks=0:allocator_may_return_null=1:handle_segv=0.
  Verified via `docker exec ffh /c/work/bin91/ffmpeg -version` (binaries copied from
  `attachments/ffmpeg-current-asan/kit/ffmpeg-current-asan/opt/ffmpeg/bin`).
- The ffmpeg-old-asan kit libs are byte-identical to the current kit (shasum -a256 diff = empty).
  So ffh (already-running container from the old-asan lane) is a valid local harness for both lanes.
- Release tarball `ffmpeg-9.1.tar.xz` == git tag `n9.1` (74e4393595, 2026-11-19), diff = only
  .gitignore/FF_VERSION. So target = upstream tag n9.1 exactly.
- Upstream master has 1288 commits after n9.1. Each one is a candidate "the box is one commit old".
- Win condition is trivially reachable by a *memory-safety* bug only; logic/UB bugs give no token.

## Verified dead end (do not repeat)
- `vf_median` 65600x4 depth16 PGM (poc-median-65600x4.pgm idea) is ALREADY PATCHED in n9.1:
  prints "Width 65600 is too large for depth 16" and exits cleanly. Tested locally, no ASan.
  (`a10c197f1e` is an ancestor of n9.1 even though `git merge-base --is-ancestor` on the master
  branch tip disagrees; the file content in `n9.1:libavfilter/vf_median.c` has the check at line 147.)

## Ready-to-use harness
- `work/bin91/` — copies of the exact remote ffmpeg/ffprobe (in ffmpeg-old-asan/work/).
- Container `ffh` is up with `/c/work` -> `challenges/ffmpeg-old-asan/work`, ASan preload set.
  Run: `docker exec ffh /c/work/bin91/ffmpeg -hide_banner -i /c/work/<sub>/in.bin -vf ... -f null -`
- `work/ff.sh` — `docker run` variant (slow here; docker create/start/run take 60-120s on this
  loaded box, so prefer `docker exec ffh`).
- Payload dir: `challenges/ffmpeg-current-asan/payloads/`.

## Next steps (in priority order)
1. Filter the 1288 post-n9.1 commits for fixes whose removed lines still exist in n9.1:
   `python3 work/checkfix.py` (written, too slow as-is: it shells `git show` per file; rewrite with
   a single `git diff n9.1 origin/master` parse, or `git log -p n9.1..origin/master`).
   High-value candidates already spotted by subject grep:
   - dec1770703 vf_nnedi prescreener heap overflow (width not multiple of 4) -> gray 321x120
   - 6044cf950a vf_nnedi OOB reads on narrow planes -> gray 16x16, yuv420p 48x32 chroma
   - 2e70a189b9 af_anlmdn heap-buffer-overflow on short last frame (audio, needs an input file)
   - a10c197f1e vf_median (already patched, dead end above)
   - 7a55e7d4f3 avcodec/utvideodec over-read of add_left_pred source
   - 053660fdb0 vvc refs rpl allocation overflow
   - b30a035bfa libswscale ppc WRITERGB (ppc only, not usable on x86)
   - 53f88ba1cf swscale filter wider than source (scaler, reachable with -vf scale)
   For each: check whether n9.1 still has the vulnerable line; if yes, build the input and fire
   `scripts/withinst.py` -> `scripts/ycc.py submit`.
2. Fastest concrete shot: vf_nnedi on `-f lavfi -i testsrc2=s=321x120 -vf format=gray,nnedi=...`
   (no upload needed at all, pure lavfi). Check n9.1 `libavfilter/vf_nnedi.c` for
   `av_calloc(s->planewidth[0]` (unpatched) vs `FFALIGN(...)`.
3. Fallback: build n9.1 with ASan locally (`--toolchain=gcc-asan`) and run the libFuzzer/AFL
   demuxer+decoder targets; that is the only route to a *fresh* bug if every known fix is already in.

## Submission
`python3 scripts/ycc.py` — see `scripts/ycc.py --help`; instance host from `briefs/_ENV.md`.
Not yet exercised from this lane: no submission attempted.

## Correction to the candidate list above (checked after writing it)
Grepped `work/tag91` (= n9.1):
- `libavfilter/vf_nnedi.c:1108` already reads `av_calloc(FFALIGN(s->planewidth[0], 4), ...)` -> dec1770703 is IN 9.1. Dead.
- `libavfilter/af_anlmdn.c` has no `for (int i = S; i < H + S; i++)` -> 2e70a189b9 is IN 9.1. Dead.
- `vf_median` check present -> a10c197f1e IN 9.1. Dead.
Lesson: any fix dated before 2026-11-19 is almost certainly in n9.1. Only use commits dated AFTER
2026-11-19 19:47 (the n9.1 tag date) and verify the removed line still exists in `work/tag91`.
