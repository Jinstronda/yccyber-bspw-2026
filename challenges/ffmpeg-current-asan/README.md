# FFmpeg 9.1 ASan  ·  `ffmpeg-current-asan`

- category: Binary Exploitation   points: 1000   solves: 0   author: NebuSec
- tags: ffmpeg, asan
- challenge page: https://yccyber.club/challenges?challenge=ffmpeg-current-asan
- goal (one line): ASan memory error in FFmpeg 9.1 (latest).
- protocol: `http-form` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

The latest FFmpeg release (9.1), built with AddressSanitizer.

**Goal:** make AddressSanitizer report a real memory error (heap/stack/global buffer overflow, use-after-free, double free, ...) in `ffmpeg` or `ffprobe`. The ASan report callback prints a random per-run token that only the server knows, so printing fake ASan text does nothing. Plain segfaults, out-of-memory and timeouts do not count.

**Target:** upstream [FFmpeg 9.1](https://ffmpeg.org/releases/ffmpeg-9.1.tar.xz), **source unmodified**, with many common external libraries from Debian trixie (dav1d, libvpx, libaom, x264, x265, libass, libopenmpt, ...) and no network protocols. The exact configure line is in the README of the attachment.

**Rules:** upload any files and run `ffmpeg` or `ffprobe` with **any arguments you like** (split like a shell command line, no shell). Each run is a fresh process as an unprivileged user in an empty working directory, with a 20 second timeout and 64 MiB upload/file size limit; at most 2 runs at a time. You get the exit status, stdout and stderr back. Bugs reached through unusual arguments count too. The process is non-dumpable, so `/proc/self/*` is not accessible.

**Connect:** start an instance and open `http://<host>:<port>/` in a browser (the host and port are shown on this page), or use curl:

```
curl -F files=@input.mp4 -F tool=ffmpeg -F 'args=-i input.mp4 -f null -' http://<host>:<port>/run
```

Instances last 10 minutes and can be extended.

**Attachment:** the exact `/opt/ffmpeg` tree (binaries and shared libraries), fonts, `server.py`, the sources of the small `ctf_preload.so` and `/readflag` helpers, and a Dockerfile that reproduces the remote environment exactly. Run it locally with the commands in the README.

## Attack plan / hints

1. No later release to diff: fuzz 9.1 locally (kit image has identical binaries). Use ffmpeg's own tools/target_dec_fuzzer-style generation manually: random/corrupt container headers + lavfi synthetic sources.
2. Newest code (2026): new decoders/filters/demuxers, VVC, JPEG-XL, IAMF, AV2 experiments, Whisper filter, vulkan filters. Also argument-only paths (e.g. `-vf` expressions, `-f lavfi -i` graphs, `-ss`/`-frames` combos).
3. Try known-crash patterns from ffmpeg-old-asan payloads (regressions often reintroduced in new code).
4. Every run gets a random ASan token; only the sanitizer report wins.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit ffmpeg-current-asan "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-ffmpeg-current-asan . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-ffmpeg-current-asan
```
