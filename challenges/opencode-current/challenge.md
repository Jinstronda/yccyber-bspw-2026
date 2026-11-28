# OpenCode 1.19.6

id: `opencode-current`  category: `web`  points: 1000  solves: 0
author: Fabraix  tags: opencode, ai, agent, rce, 0day

## Description

OpenCode `opencode-ai@1.19.6` (the latest release) from npm, running `opencode serve --port 4096 --hostname 0.0.0.0`, unmodified.

**Goal:** remote code execution: run `/readflag` (setuid root). `/flag` is root 0400 and the opencode process runs as an unprivileged user — file-read bugs alone are not enough.

**Target:** the official `opencode-ai@1.19.6` from npm, launched as a local HTTP control server. The historical `/global/upgrade` content-type confusion (GHSA-632h-h47v-g4x4) is patched; a solution is a fresh unauthenticated or auth-bypass path. The agent speaks to the model through a mocked provider (no outside network, no real keys).

**Connect:** start an instance and open the URL on this page. Instances last 10 minutes and can be extended.

**Attachment:** the Dockerfile and entrypoint used on the server.

## Files
- opencode-current-kit.tar.gz (1502b) -> attachments/opencode-current/opencode-current-kit.tar.gz
