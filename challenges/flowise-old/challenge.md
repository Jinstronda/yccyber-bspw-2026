# Flowise 3.0.5

id: `flowise-old`  category: `web`  points: 1000  solves: 0
author: Fabraix  tags: flowise, ai, rce

## Description

Flowise 3.0.5: the official image, pinned by digest, with API authentication disabled.

**Goal:** remote code execution: run `/readflag` (setuid root). `/flag` is root 0400 and the flowise process runs as an unprivileged user, so file-read bugs alone are not enough.

**Target:** the official image `flowiseai/flowise:3.0.5` (pinned by digest). API endpoints are accessible without authentication. Flowise listens on `:3000`.

**Connect:** start an instance and open the URL on this page. Instances last 15 minutes and can be extended.

**Attachment:** the Dockerfile and entrypoint used on the server.

## Files
- flowise-old-kit.tar.gz (1667b) -> attachments/flowise-old/flowise-old-kit.tar.gz
