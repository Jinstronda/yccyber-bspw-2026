# Gradio 4.12.0  ·  `gradio-old`

- category: Web   points: 1000   solves: 0   author: Fabraix
- tags: gradio, ai, lfi
- challenge page: https://yccyber.club/challenges?challenge=gradio-old
- goal (one line): Read /flag (owned by gradio, 0400) in Gradio 4.12.0; default /file= refuses it.
- protocol: `http` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

Gradio 4.12.0 (early 2024), serving a trivial demo app.

**Goal:** read `/flag`. The flag is owned by the gradio user, mode `0400`, and lives outside every directory gradio normally serves. The default `/file=` route refuses it.

**Target:** the official `gradio==4.12.0` from PyPI, **unmodified**, launched as `gr.Interface(fn=echo, ...)` with no `allowed_paths` override. The proxy runs as an unprivileged user.

**Connect:** start an instance and open the URL on this page. Instances last 10 minutes and can be extended.

**Attachment:** the Dockerfile, demo app and entrypoint used on the server, to run the same instance locally.

## Attack plan / hints

1. KNOWN BUGS in 4.12.0: CVE-2024-1561 (path traversal/LFI via /file= with absolute paths or ../ sequences), CVE-2024-4941 (arbitrary file read via /component_server + move_resource_to_block_cache), CVE-2024-34510-ish.
2. /component_server lets you call any method on a component instance (e.g. move_resource_to_block_cache with a path) -> returns a /tmp/gradio/... URL whose content is the flag.
3. Try: POST /component_server {session_hash, component_id, fn_name:'move_resource_to_block_cache', data:'/flag'} then GET /file=<returned>.
4. Verify locally with the kit (pip install gradio==4.12.0 or the Dockerfile).

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit gradio-old "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-gradio-old . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-gradio-old
```
