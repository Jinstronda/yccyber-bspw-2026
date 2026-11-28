# FFmpeg 9.1 ASan

id: `ffmpeg-current-asan`  category: `pwn`  points: 1000  solves: 0
author: NebuSec  tags: ffmpeg, asan

## Description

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

## Files
- ffmpeg-current-asan-kit.tar.gz (74799650b) -> attachments/ffmpeg-current-asan/ffmpeg-current-asan-kit.tar.gz
