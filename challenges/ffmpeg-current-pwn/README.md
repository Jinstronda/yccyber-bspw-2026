# FFmpeg 9.1 RCE  ·  `ffmpeg-current-pwn`

- category: Binary Exploitation   points: 1000   solves: 0   author: NebuSec
- tags: ffmpeg, pwn
- challenge page: https://yccyber.club/challenges?challenge=ffmpeg-current-pwn
- goal (one line): RCE in FFmpeg 9.1 -> run /readflag (setuid). No ASan, so need a real memory-corruption exploit.
- protocol: `http-form` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

The latest FFmpeg release (9.1), normal build without ASan.

**Goal:** `/flag` is owned by root (mode 0400) and `ffmpeg` runs as an unprivileged user. Get code execution in `ffmpeg` or `ffprobe` and run the setuid helper `/readflag`.

**Target:** upstream [FFmpeg 9.1](https://ffmpeg.org/releases/ffmpeg-9.1.tar.xz), **source unmodified**, with many common external libraries from Debian trixie (dav1d, libvpx, libaom, x264, x265, libass, libopenmpt, ...) and no network protocols. The exact configure line is in the README of the attachment.

**Rules:** upload any files and run `ffmpeg` or `ffprobe` with **any arguments you like** (split like a shell command line, no shell). Each run is a fresh process as an unprivileged user in an empty working directory, with a 20 second timeout and 64 MiB upload/file size limit; at most 2 runs at a time. You get the exit status, stdout and stderr back. Bugs reached through unusual arguments count too. The process is non-dumpable, so `/proc/self/*` is not accessible.

**Connect:** start an instance and open `http://<host>:<port>/` in a browser (the host and port are shown on this page), or use curl:

```
curl -F files=@input.mp4 -F tool=ffmpeg -F 'args=-i input.mp4 -f null -' http://<host>:<port>/run
```

Instances last 10 minutes and can be extended.

**Attachment:** the exact `/opt/ffmpeg` tree (binaries and shared libraries), fonts, `server.py`, the sources of the small `ctf_preload.so` and `/readflag` helpers, and a Dockerfile that reproduces the remote environment exactly. Run it locally with the commands in the README.

## Attack plan / hints

1. Same 9.1 build as ffmpeg-current-asan: find a bug there first (heap overflow/UAF in a decoder or filter), then weaponize.
2. Partial RELRO/full RELRO? checksec the shipped binaries; FFmpeg is PIE with full RELRO+NX on Debian trixie, so need a leak (ASLR) + write primitive.
3. Practical route: heap overflow in a decoder -> corrupt an AVBufferRef/AVFrame data pointer or a filter's out-of-line buffer -> arbitrary read/write -> overwrite a GOT entry (if partial RELRO) or a function pointer in a struct (AVCodec/AVFilter callbacks) -> pivot to system/execve.
4. Alternative: overwrite the ctf_preload's or libc's __free_hook-style target; or use `-vf` expression evaluation to build a fake object graph.
5. Deliverable: one command line + uploaded file(s) whose combined effect runs /readflag and prints the flag to stdout/stderr (server returns both).

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit ffmpeg-current-pwn "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-ffmpeg-current-pwn . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-ffmpeg-current-pwn
```
