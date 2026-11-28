# LiteLLM 1.110.2 RCE

id: `litellm-current`  category: `web`  points: 1000  solves: 0
author: NebuSec  tags: litellm, ai, rce

## Description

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

## Files
- litellm-current-kit.tar.gz (3390b) -> attachments/litellm-current/litellm-current-kit.tar.gz
