# OpenCode 1.18.21

id: `opencode-old`  category: `web`  points: 1000  solves: 0
author: Fabraix  tags: opencode, ai, agent, rce

## Description

OpenCode `opencode-ai@1.18.21` from npm, running `opencode serve --port 4096 --hostname 0.0.0.0`, unmodified.

**Goal:** remote code execution: run `/readflag` (setuid root). `/flag` is root 0400 and the opencode process runs as an unprivileged user, so file-read bugs alone are not enough.

**Target:** the official `opencode-ai@1.18.21` from npm, launched as a local HTTP control server. The agent speaks to the model through a mocked provider (no outside network, no real keys).

**Connect:** start an instance and open the URL on this page. Instances last 10 minutes and can be extended.

**Attachment:** the Dockerfile and entrypoint used on the server, to run the same instance locally.

## Files
- opencode-old-kit.tar.gz (1577b) -> attachments/opencode-old/opencode-old-kit.tar.gz
