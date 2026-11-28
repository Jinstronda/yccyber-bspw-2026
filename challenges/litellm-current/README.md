# LiteLLM 1.110.2 RCE  ·  `litellm-current`

- category: Web   points: 1000   solves: 0   author: NebuSec
- tags: litellm, ai, rce
- challenge page: https://yccyber.club/challenges?challenge=litellm-current
- goal (one line): RCE in LiteLLM 1.110.2 (latest, Postgres, admin UI).
- protocol: `http` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

The latest LiteLLM proxy release (1.110.2).

**Goal:** remote code execution. 

**Target:** the official image `ghcr.io/berriai/litellm-database:v1.110.2` (pinned by digest, unmodified) with PostgreSQL inside the instance. 

**Connect:** start an instance; the LiteLLM proxy (API and admin UI) is at `http://<host>:<port>/` (host and port are shown on this page). The proxy needs about a minute to start (database migrations). Example:

```
curl http://<host>:<port>/v1/chat/completions -H 'Authorization: Bearer sk-nebusec-player' \
     -H 'Content-Type: application/json' -d '{"model":"gpt-4o","messages":[{"role":"user","content":"hi"}]}'
```

Instances last 10 minutes and can be extended.

**Attachment:** the Dockerfile, entrypoint (`start.py`) and proxy config used on the server, to run the same instance locally.

## Attack plan / hints

1. Latest release: hunt a fresh path. Same surface list as litellm-old, plus new 2026 features (MCP gateway, agent/guardrail management, /v1/responses).
2. Try: MCP server registration with stdio command, custom callback code via /config/update, /model/new with custom provider class path, Jinja prompt template SSTI, /v1/files path handling, SSRF through api_base to reach internal services/IMDS. If the goal is just code exec, chaining SSRF+postgres or a template engine is fine.
3. Master/player key sk-nebusec-player is a real key: test /key/info to see its role (proxy_admin?).
4. Audit the Python source (pip download litellm==1.110.2) for eval/exec/subprocess sinks reachable from HTTP handlers.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit litellm-current "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-litellm-current . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-litellm-current
```
