# Gradio 6.32.0  ·  `gradio-current`

- category: Web   points: 1000   solves: 0   author: Fabraix
- tags: gradio, ai, lfi, 0day
- challenge page: https://yccyber.club/challenges?challenge=gradio-current
- goal (one line): Read /flag in Gradio 6.32.0 (latest). /file= and /component_server abuses patched.
- protocol: `http` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

Gradio 6.32.0 (the latest release), serving a trivial demo app.

**Goal:** read `/flag`. The flag is owned by the gradio user, mode `0400`, and lives outside every directory gradio normally serves. Older `/file=` and `/component_server` abuses are patched: a solution is a fresh read primitive against the hardened app.

**Target:** the official `gradio==6.32.0` from PyPI, **unmodified**, launched as `gr.Interface(fn=echo, ...)` with no `allowed_paths` override.

**Connect:** start an instance and open the URL on this page. Instances last 10 minutes and can be extended.

**Attachment:** the Dockerfile, demo app and entrypoint used on the server.

## Attack plan / hints

1. Fresh read primitive: look at new APIs (MCP server endpoint, /gradio_api/*, SSE, file upload temp dirs, queue join, /proxy=, /static=, custom component server, /login, theme/assets routes) for path handling.
2. Candidates: symlink/hardlink through upload, /file= with encoded traversal, multipart filename traversal, cache dir collisions, allowed_paths bypass using a crafted relative path, 'download' endpoints, or a Zip Slip in a loader.
3. Diff 4.12.0 -> 6.32.0 file-serving code for regressions; the historical fixes may be incomplete on new routers.
4. Source is on PyPI: pip download gradio==6.32.0 and audit gradio/routes.py, gradio/files.py, gradio/processing_utils.py.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit gradio-current "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-gradio-current . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-gradio-current
```
