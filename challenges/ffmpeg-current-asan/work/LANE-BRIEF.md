# LANE BRIEF — ffmpeg-current-asan (all leaves read this first)

Target: FFmpeg **9.1** release (tag `n9.1`), `--toolchain=gcc-asan`, unmodified source.
Win = stderr contains a real `ERROR: AddressSanitizer` report. Nothing else counts:
plain SIGSEGV (handle_segv=0), OOM, timeout, exit 1, "Invalid data" are NOT wins.

## WHERE TO RUN — the kit, exact binaries, native amd64
Mac docker is dead under load. Use the native amd64 host, binaries are **byte-identical**
to the Mac kit (sha256 verified: ffmpeg `9fc2034c...f9a54`, ffprobe `20588bd9...40536`).

```
ssh gbrainbox 'mkdir -p /root/ffc/w/<lane>'
ssh gbrainbox '/root/ffc/ff.sh <lane> ffmpeg <args...>'
ssh gbrainbox '/root/ffc/fft.sh <lane> ffmpeg <args...>'   # server-exact: token pipe + ctf_preload.so
```
`<lane>` is a directory under `/root/ffc/w/` and is the process CWD (visible as `/w/<lane>`
inside the container). A run costs ~0.1 s. Verify once: `ff.sh <lane> ffmpeg -f lavfi -i testsrc2=d=1 -f null -`.

Use `fft.sh` for any run you intend to submit (server-exact env + token pipe).
`ff.sh` is fine for bulk fuzzing.

To move files: `scp f gbrainbox:/root/ffc/w/<lane>/` and
`scp gbrainbox:/root/ffc/w/<lane>/x ./` .

## HARD LIMITS
- **At most 2 concurrent ffmpeg runs per lane.** Prefix long loops `nice -n 19`.
- Disk on gbrainbox is **98% full (4.1 G free)**. Keep `/root/ffc/w/<lane>` under 150 MB,
  delete junk as you go, do not write to `/tmp` in bulk.
- Stay in your own lane dir. Do not touch other containers. No `docker rm/stop`.
- Timebox: **20 minutes of fuzzing**, then write your report. A lead is polling your file.
- **Do NOT call `scripts/ycc.py`.** Only the lead starts instances and submits (one instance
  exists at a time, globally). Report your repro; the lead runs it remotely.

## THE CANDIDATE SET (read this, it saves you an hour)
`n9.1` is a *release*. Bugs fixed on master **after the tag** are still live in 9.1, and bugs
fixed before the tag may or may not have been cherry-picked into `release/9.1`. So the rule is:
**a fix commit only counts as live if n9.1's file still lacks the fix.** Source checkout:
`challenges/ffmpeg-current-asan/work/ffmpeg-src` (git, `origin/master` = 2026-11-28, 1288
commits past `n9.1`). Check with `git show n9.1:<file> | grep -n '<guard>'`.

Confirmed dead ends (already fixed in n9.1, do not spend time): `vf_median` width check
(a10c197f1e), `vf_nnedi` FFALIGN prescreener (dec1770703 / 6044cf950a), `af_anlmdn` 2e70a189b9.

Strong arg-only leads from the post-n9.1 fix list (verify each in n9.1 source first):
- `vsrc_mandelbrot`: frame size / cycle buffer overflow (42402a89ab, 6ca39883bb)
- `vf_bm3d` search position buffer vs frame size (f4a0848874)
- `vf_transpose` plane check (21361bf17f), `vf_feedback` clamp overflow (bdbb6ad49c)
- `vf_stereo3d` interleaved rows (5fa81277ad)
- `af_adeclick` interpolation matrix size (dbadab2d8a), `af_amerge` channel count (b6d737a49c),
  `af_ladspa` control index (573784882c), `af_afftfilt` window/hop bounds (63b43e8115)
- `swscale/filters` integer boundaries (82b0659fea), `vf_median` 16-bit stack histograms (466465f9c4)
- demuxers/decoders: `avformat/mxfdec` mxf_decrypt_triplet reads (065cfa5497), `avformat/mov`
  iref dimg count (b9dcde1f88), `avcodec/exr` DWA rules (0911c6ca91), `avcodec/sanm` FTCH
  (1d06a0103e), `avformat/rpl` chunk audio size (868ab9f818), `avformat/sbgdec` (1f4b2e22cf),
  `avcodec/utvideodec` add_left_pred (7a55e7d4f3), `avcodec/flicvideo` (27f612b306),
  `avcodec/tiertexseqv` (c896bbb245), `avcodec/bitpacked` (f1205ee018), `avcodec/hap`
  (62c308e041), `avcodec/lcldec` (12e5d4ec98), `avcodec/huffyuvdec` 33 bits (f6d70de099),
  `avcodec/vvc` rpl/refs (053660fdb0), `avcodec/cbs_h265` decoding units (0b95476bd3),
  `avformat/ogg/muxer` Theora header (2e8af63df1).

## SEEDS
The binary has every muxer/encoder. Generate your own small seeds:
`ff.sh <lane> ffmpeg -f lavfi -i testsrc2=d=1:s=64x64 -f lavfi -i sine=d=1 -shortest out.<fmt>`
Keep 1-2 s, low res, a few KB. Then mutate headers/fields.

## REPORT (write to your own file, then a one-line status)
Write `/Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/ffmpeg-current-asan/work/<lane>/REPORT.md`
with: STATUS (WIN / NO-WIN / PARTIAL), the exact `tool` + `args`, the input path, the first 15
lines of the ASan report verbatim, how many runs you did, and the best untried idea.
On a WIN also copy the input to `.../payloads/<lane>-<n>.<ext>` on the Mac.
Never claim a win you did not see in stderr. Log negatives too.
