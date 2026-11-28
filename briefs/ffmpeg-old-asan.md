# ffmpeg-old-asan — FFmpeg 8.1.1 ASan, win = ASan report (token from ctf_preload.so)
HTTP service: POST /run multipart, fields files=@..., tool=ffmpeg|ffprobe, args=... — free arguments allowed.
Local build: `docker build --platform linux/amd64 -t ctf-ffmpeg-old-asan attachments/ffmpeg-old-asan/kit/ffmpeg-old-asan`
run with -p 17857:31337, then POST to localhost. Hunt known 8.1.x ASan bugs (trac.ffmpeg.org, oss-fuzz),
or craft malformed containers for obscure demuxers/decoders (mov/avi/wav/ogg/ivf/apng/subtitle/iec61883...).
ffprobe with weird args also counts. Any ASan heap/stack/global error, UAF or double-free wins.
Submit: `python3 scripts/ycc.py submit ffmpeg-old-asan 'flag{...}'`
