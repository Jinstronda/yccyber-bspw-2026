# Langflow 1.13.4  ·  `langflow-current`

- category: Web   points: 1000   solves: 0   author: Fabraix
- tags: langflow, ai, rce, 0day
- challenge page: https://yccyber.club/challenges?challenge=langflow-current
- goal (one line): RCE in Langflow 1.13.4 (latest) -> /readflag. /api/v1/validate/code now requires auth.
- protocol: `http` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

Langflow 1.13.4 (the latest release). The official image, pinned by digest.

**Goal:** remote code execution: run `/readflag` (setuid root). `/flag` is root 0400 and the proxy runs as an unprivileged user, so file-read bugs alone are not enough.

**Target:** the official image `langflowai/langflow:1.13.4` (pinned by digest, unmodified). The proxy listens on `:7860`. The historical `/api/v1/validate/code` RCE is patched (authentication now required); a solution is a fresh unauthenticated or auth-bypass path on the hardened app.

**Connect:** start an instance and open the URL on this page. Instances last 10 minutes and can be extended.

**Attachment:** the Dockerfile and entrypoint used on the server.

## Attack plan / hints

1. AUTO_LOGIN is off here; look for unauthenticated endpoints: /api/v1/auto_login, /api/v1/version, /health, /api/v1/files/*, MCP endpoints, /api/v1/webhook/*, /api/v1/monitor, static file serving.
2. Auth bypass candidates: missing dependency on new routers, JWT secret default, 'auto_login' still enabled for localhost, API key header confusion, path traversal into authenticated route (/api/v1/...%2f..), or GraphQL/introspection.
3. Then get code exec: custom component build, PythonCodeTool, MCP server config, or the file upload + import flow.
4. Diff 1.2.0..1.13.4 security fixes for regressions; check GHSA advisories for langflow in 2026.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit langflow-current "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-langflow-current . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-langflow-current
```
