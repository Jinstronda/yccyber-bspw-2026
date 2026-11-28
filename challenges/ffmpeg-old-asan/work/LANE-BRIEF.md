# BRIEF — ffmpeg-old-asan (shared context for all lanes)

Challenge: yccyber.club "Break Something People Want". Target: **FFmpeg 8.1.1 upstream, unmodified**,
built with `--toolchain=gcc-asan` (ASan, gcc, -g, stripped binary), `--disable-network`,
`--disable-autodetect`, plus these external libs: zlib bzlib lzma iconv libxml2 dav1d libvpx libaom
libwebp libopenjpeg libjxl libsnappy x264 x265 theora opus vorbis mp3lame speex gsm soxr openmpt
freetype fontconfig fribidi harfbuzz libass zvbi. No ffplay.

GOAL: make AddressSanitizer report a **real memory error** (heap/stack/global overflow, UAF, double
free, ...) in `ffmpeg` or `ffprobe`. Any arguments allowed. 64 MiB upload, 20 s timeout, 2 runs at a
time. `ASAN_OPTIONS=detect_leaks=0:allocator_may_return_null=1:handle_segv=0:handle_sigbus=0:handle_abort=0:handle_sigfpe=0:handle_sigill=0`
so a plain segfault, OOM or timeout does **not** count. Only `ERROR: AddressSanitizer:` reports do.
`ctf_preload.so` sets PR_SET_DUMPABLE=0, so /proc/self/* tricks are dead ends.

WORKDIR: /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/ffmpeg-old-asan
- `kit/ffmpeg-old-asan/` exact remote tree (opt/ffmpeg/bin/{ffmpeg,ffprobe}, opt/ffmpeg/lib/*, server.py, src/ctf_preload.c)
- `work/ffmpeg-src/` git clone of FFmpeg (tags n8.1.1 = 150ba6d, n9.1 = 9d106a4)
- `work/` scratch; `payloads/` final inputs; `work/evidence.txt` shared evidence log (append only)

## Local harness (already built, use it; do NOT rebuild the image)
```
# fast single run, cwd = <dir> mounted at /w
challenges/ffmpeg-old-asan/work/ff.sh <dir-with-inputs> ffmpeg -i poc.mkv -f null -
challenges/ffmpeg-old-asan/work/ff.sh payloads ffprobe -show_frames poc.mkv
challenges/ffmpeg-old-asan/work/ff.sh payloads ffmpeg -f lavfi -i testsrc=d=1 -f null -
# detection
work/ff.sh payloads ffmpeg -i x.bin -f null - 2>&1 | grep -A20 'ERROR: AddressSanitizer'
```
Emulated x86-64: a run costs ~2-6 s, so batch your ideas; a 20 s wall clock timeout applies
remotely, so keep candidate commands well under that.
Sanity baseline that must exit 0 with no ASan: `work/ff.sh payloads ffmpeg -f lavfi -i testsrc=d=1 -f null -`

## Rules for every lane
- Read-only local work. Do NOT start or stop the remote instance, do NOT submit flags. Only the
  coordinator does that.
- Write findings to your own lane file under `work/` and append one-line entries to `work/evidence.txt`.
- A candidate is only real if `ERROR: AddressSanitizer` appears with the kit binary. Always rerun it
  twice to confirm determinism, and record the exact command + the first 15 lines of the report.
- If a lane is blocked, write what you tried to the lane file. Never idle.

## Output format (each lane file, markdown)
```
# lane <name>
## Candidate <n>
commit/CVE/ticket: <ref>
why 8.1.1 is affected: <one line>
payload: payloads/<file>  (or "args only")
command: <exact ff.sh / remote curl args>
result: ASAN-CONFIRMED (2/2) | no-report | segv | timeout
evidence: <first lines of ASan report>
```
Rank candidates by confidence that 8.1.1 is affected and that the command fits 20 s.

## Harness status (2026-11-28, coordinator)
Host load is ~145 from sibling swarms building images, so a fresh `docker run` can hang for
minutes. Use `work/ff.sh` only: it execs into the persistent container `ffh` (challenge tree at
/c, inputs at /c/payloads) and falls back to `docker run`. If it hangs, wait 60 s and retry.
Never start your own docker build. Never run more than 3 `ff.sh` calls at once.
Host `kit/ffmpeg-old-asan/opt/ffmpeg/bin/*` are x86-64 ELF; they do not run on macOS directly.

## Lead already identified by the coordinator (lane 1 owns it)
Commit `9bca18ebcd` "lavfi/bwdif: fix heap-buffer-overflow with small height videos" (in n8.1.2/8.1.3,
NOT in n8.1.1). Documented repro:
`ffmpeg -i /tmp/bwdif_test_input_160x4_gray16.jpg -vf "bwdif" -f null -`
`filter_intra` reads cur[mrefs3]/cur[prefs3] = 3 lines away; for h <= 4 this is a heap-buffer-overflow.
Upstream test file: https://code.ffmpeg.org/attachments/db2ace24-bc00-4af6-a53a-5df6b0d51b15 (160x4 gray16 JPEG)
Better still: bwdif also accepts yuv410p / yuv420p10 / yuv444p16, so a lavfi-only arg chain may trigger it
(`-f lavfi -i "color=black:s=160x4:r=25:d=1,format=yuv410p" -vf bwdif -f null -`). Needs >= 2 frames.
Trac ticket: #21570.
