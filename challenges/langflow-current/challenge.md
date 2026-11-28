# Langflow 1.13.4

id: `langflow-current`  category: `web`  points: 1000  solves: 0
author: Fabraix  tags: langflow, ai, rce, 0day

## Description

Langflow 1.13.4 (the latest release). The official image, pinned by digest.

**Goal:** remote code execution: run `/readflag` (setuid root). `/flag` is root 0400 and the proxy runs as an unprivileged user, so file-read bugs alone are not enough.

**Target:** the official image `langflowai/langflow:1.13.4` (pinned by digest, unmodified). The proxy listens on `:7860`. The historical `/api/v1/validate/code` RCE is patched (authentication now required); a solution is a fresh unauthenticated or auth-bypass path on the hardened app.

**Connect:** start an instance and open the URL on this page. Instances last 10 minutes and can be extended.

**Attachment:** the Dockerfile and entrypoint used on the server.

## Files
- langflow-current-kit.tar.gz (1738b) -> attachments/langflow-current/langflow-current-kit.tar.gz
