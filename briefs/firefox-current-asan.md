# firefox-current-asan — Firefox 160.0.1 ASan; win = ANY ASan report in stderr
Reuse the measured harness of the solved sibling: read
`challenges/firefox-old-asan/work/lanes/L5-remote/PROTOCOL.md` (raw TCP, HTML + EOF line, browser stderr
streamed, 30s, sandbox off, no js shell). Fire with `scripts/withinst.py firefox-current-asan -- bash -c
'python3 /path/send.py $HOST $PORT page.html'` or nc.
GOLD: 55 downloaded Bugzilla ASan PoCs (poc.js / crash-*-asan.txt) under
`challenges/firefox-old-asan/work/lanes/L1-bz/att/**`. Most are js-shell scripts; wrap each in HTML that
loads the script, replay ALL of them against the current build, then the nearby Bugzilla IDs (2045xxx range)
whose pocs were not downloaded. Any surviving heap-buffer-overflow/UAF wins. Keep pages written by
`document.write` content that runs in about:blank.
Kit: `~/ctfwork/kits/ffx/firefox-...` (being extracted) or attachments/firefox-current-asan/kit.
Submit: `python3 scripts/ycc.py submit firefox-current-asan 'flag{...}'`
