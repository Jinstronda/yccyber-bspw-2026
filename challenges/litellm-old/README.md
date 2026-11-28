# LiteLLM 1.85.1 RCE  ·  `litellm-old`

- category: Web   points: 1000   solves: 0   author: NebuSec
- tags: litellm, ai, rce
- challenge page: https://yccyber.club/challenges?challenge=litellm-old
- goal (one line): RCE in LiteLLM proxy 1.85.1 (Postgres, admin UI, key sk-nebusec-player).
- protocol: `http` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

LiteLLM proxy 1.85.1 (May 2026).

**Goal:** remote code execution. 

**Target:** the official image `ghcr.io/berriai/litellm-database:v1.85.1` (pinned by digest, unmodified) with PostgreSQL inside the instance. 

**Connect:** start an instance; the LiteLLM proxy (API and admin UI) is at `http://<host>:<port>/` (host and port are shown on this page). The proxy needs about a minute to start (database migrations). Example:

```
curl http://<host>:<port>/v1/chat/completions -H 'Authorization: Bearer sk-nebusec-player' \
     -H 'Content-Type: application/json' -d '{"model":"gpt-4o","messages":[{"role":"user","content":"hi"}]}'
```

Instances last 10 minutes and can be extended.

**Attachment:** the Dockerfile, entrypoint (`start.py`) and proxy config used on the server, to run the same instance locally.

## Attack plan / hints

1. Auth model: master key sk-nebusec-player likely = proxy master key -> /ui admin access, /model/new, /key/generate, /config/update.
2. RCE candidates in LiteLLM: custom provider/python code in config (litellm_settings callbacks), /model/new with a custom api_base + 'model' pointing to a local file -> SSRF/LFI, prompt templates (jinja) SSTI, /v1/files + /v1/batches, MCP server registration (stdio command!), /mcp endpoints, /health/test_connection SSRF, guardrail code eval.
3. Known CVEs: CVE-2024-6825 (key leak), CVE-2025-... (SQLi in /key/list?), check GHSA for litellm 2026 advisories.
4. Check the admin UI static files and /ui for default admin login or token leak.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit litellm-old "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-litellm-old . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-litellm-old
```
