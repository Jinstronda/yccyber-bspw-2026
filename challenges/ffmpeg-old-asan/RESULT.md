# RESULT: ffmpeg-old-asan

Solved, remote, 2026-11-28 11:5x UTC. Flag:

```
flag{the_Best_cod3C_is_m3m0RY_CorRUpti0n}
```

Submitted with `scripts/ycc.py submit ffmpeg-old-asan '...'` while the instance was alive:
`{"kind": "goodFlag", "message": "The flag is correct."}`. The flag is per-instance
(`CHALLENGE_FLAG` env popped by `server.py`), so an instance must be running at submit time.

## Bug

`avfilter/vf_swaprect` allocates its temp row buffer from the luma geometry only:

```c
s->temp = av_malloc_array(inlink->w, s->pixsteps[0]);   /* 17 bytes for a 17-wide NV12 frame */
```

then swaps every plane with the rect geometry of that plane. For NV12 the chroma plane is
`AV_CEIL_RSHIFT(w, 1)` samples wide with `pixsteps[1] == 2`, so a full-width rect copies
`ceil(17/2)*2 = 18` bytes into the 17-byte buffer. One byte of heap past the allocation, caught
by ASan as a `heap-buffer-overflow WRITE`.

Fixed upstream by `6dec9118b5 avfilter/vf_swaprect: size the temp row buffer for the widest
plane`, which is in n8.1.2/n8.1.3 and therefore absent from the 8.1.1 binary.

## Reproducer (no upload, args only)

```
ffmpeg -f lavfi -i color=s=17x17:d=1 \
       -vf format=nv12,swaprect=w=17:h=17:x1=0:y1=0:x2=0:y2=0 -f null -
```

Remote output:

```
==48==ERROR: AddressSanitizer: heap-buffer-overflow on address 0x509000007311
WRITE of size 18 at 0x509000007311 thread T17 (vf#0:0)
    #0 memcpy
    #1 ffmpeg+0xcf7bbb
0x509000007311 is located 0 bytes after 17-byte region [0x509000007300,0x509000007311)
```

Same command on a 9-wide frame gives `WRITE of size 10` into a 9-byte region.

The trigger needs a semi-planar format, where the chroma plane is addressed with
`pixsteps[1] == 2`, so `ceil(w/2)*2 == w+1` for odd `w`. Planar `yuv422p` keeps
`pixsteps[1] == 1` and never overflows. Verified on a second instance: 16x16 NV12 exits 0 with no
ASan report, 17x17 `yuv422p` exits 0, 17x17 NV12 exits 1 with the heap-buffer-overflow. The even
width control is in `payloads/repro.sh`.

## Evidence

- `work/evidence-asan-report.log` - full server response for every candidate tried, including
  the complete ASan report and the `CTF-ASAN-TOKEN`.
- `payloads/repro.sh` - crash + negative control against any `host:port`.
- `work/batch1.sh` - the candidate sweep used (see below).

## How it was found

`work/ffmpeg-src` carries upstream git, so the search was `git log n8.1.1..n8.1.3` (423 commits,
the two patch releases after the challenge build). Filtering that for memory-safety subjects gives
the set of bugs the 8.1.1 binary still has. Candidates were ranked by how cheap the trigger is
(args-only beats a crafted file) and whether ASan can see it (an overread into FFmpeg's 64-byte
input padding is invisible; a write past an internal `av_malloc` buffer is not).

Tried in `work/batch1.sh`, all negative on the same instance: `boxblur` with `2*radius ==
FFMIN(w,h)` (overread stays inside the frame plane), `bwdif` >8-bit small height (needs a
multi-frame edge case, single-frame lavfi input did not reach it), swscale `uyvytoyuv422` odd
width (the scalar tail's one-byte write lands inside the destination linesize), `af_join`
buffer-dedup use-after-free (pool buffer, so the memory is recycled instead of freed), `showcwt`,
`v360` and `xpsnr` on tiny frames.

`vif` on a 1x1 frame is the same class of bug (`339931f548`, 17-tap filter over a 1-sample
buffer) and would have worked, but the filter is present and swaprect fired first.
