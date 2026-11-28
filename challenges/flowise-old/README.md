# Flowise 3.0.5  ·  `flowise-old`

- category: Web   points: 1000   solves: 0   author: Fabraix
- tags: flowise, ai, rce
- challenge page: https://yccyber.club/challenges?challenge=flowise-old
- goal (one line): RCE in Flowise 3.0.5, API auth disabled -> /readflag.
- protocol: `http` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

Flowise 3.0.5: the official image, pinned by digest, with API authentication disabled.

**Goal:** remote code execution: run `/readflag` (setuid root). `/flag` is root 0400 and the flowise process runs as an unprivileged user, so file-read bugs alone are not enough.

**Target:** the official image `flowiseai/flowise:3.0.5` (pinned by digest). API endpoints are accessible without authentication. Flowise listens on `:3000`.

**Connect:** start an instance and open the URL on this page. Instances last 15 minutes and can be extended.

**Attachment:** the Dockerfile and entrypoint used on the server.

## Attack plan / hints

1. KNOWN BUG: CVE-2025-59528 — CustomMCP node 'Function()' injection: POST /api/v1/node-load-method/customMCP with a crafted mcpServerConfig executes JS server-side. Public PoCs exist.
2. Other unauthenticated classics in Flowise: /api/v1/node-load-method/* (customFunction, javascript), /api/v1/vector/upsert with custom loaders, /api/v1/tools, chatflow prediction with a code node.
3. Verify locally with the kit image; the API key is sk-ctf-flowise.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit flowise-old "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-flowise-old . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-flowise-old
```
