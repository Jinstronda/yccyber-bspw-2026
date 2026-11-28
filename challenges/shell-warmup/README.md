# Sanity Check  ·  `shell-warmup`

- category: Miscellaneous   points: 575   solves: 11   author: NebuSec
- tags: warmup, shell
- challenge page: https://yccyber.club/challenges?challenge=shell-warmup
- goal (one line): Sanity check: connect, read the banner, run what it asks (usually `cat /flag` or a shell command).
- protocol: `tcp-shell` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

Sanity check. 

## Attack plan / hints

1. 11 solves, 575 pts — trivial. Connect with nc, follow the prompt, capture the flag.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit shell-warmup "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-shell-warmup . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-shell-warmup
```
