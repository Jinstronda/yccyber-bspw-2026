# Flowise 3.1.4  ·  `flowise-current`

- category: Web   points: 1000   solves: 0   author: Fabraix
- tags: flowise, ai, rce, 0day
- challenge page: https://yccyber.club/challenges?challenge=flowise-current
- goal (one line): RCE in Flowise 3.1.4 (archived, final) -> /readflag. CustomMCP Function() patched.
- protocol: `http` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

Flowise 3.1.4 (the last tagged release; the repo was archived in Aug 2026). The official image, pinned by digest.

**Goal:** remote code execution: run `/readflag` (setuid root). `/flag` is root 0400 and the flowise process runs as an unprivileged user, so file-read bugs alone are not enough.

**Target:** the official image `flowiseai/flowise:3.1.4` (pinned by digest, unmodified). Flowise listens on `:3000`. The historical `CustomMCP` `Function()` injection (CVE-2025-59528) is patched; a solution is a fresh unauth or auth-bypass path. Because Flowise is archived, any bug found here is permanent.

The Flowise API uses a known key: `sk-ctf-flowise` (pass as `Authorization: Bearer sk-ctf-flowise`).

API endpoints are accessible without authentication.

**Connect: start an instance and open the URL on this page. Instances last 10 minutes and can be extended.

**Attachment:** the Dockerfile and entrypoint used on the server.

## Attack plan / hints

1. Find a fresh unauth path in the final release: node-load-method variants, custom tool/loader code eval, MCP client (stdio command injection), vector store loaders (e.g. local file loaders with path), 'chatflow' with code interpreter, or /api/v1/prediction with an agent that runs tools.
2. Also check auth-bypass: API key check on some routers missing, whitelist routes, /api/v1/auth/*.
3. Since the repo is archived, the bug is permanent: good target for source audit (bundle is readable in the image /opt/flowise).

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit flowise-current "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-flowise-current . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-flowise-current
```
