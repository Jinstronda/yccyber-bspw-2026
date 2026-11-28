# Flowise 3.1.4

id: `flowise-current`  category: `web`  points: 1000  solves: 0
author: Fabraix  tags: flowise, ai, rce, 0day

## Description

Flowise 3.1.4 (the last tagged release; the repo was archived in Aug 2026). The official image, pinned by digest.

**Goal:** remote code execution: run `/readflag` (setuid root). `/flag` is root 0400 and the flowise process runs as an unprivileged user, so file-read bugs alone are not enough.

**Target:** the official image `flowiseai/flowise:3.1.4` (pinned by digest, unmodified). Flowise listens on `:3000`. The historical `CustomMCP` `Function()` injection (CVE-2025-59528) is patched; a solution is a fresh unauth or auth-bypass path. Because Flowise is archived, any bug found here is permanent.

The Flowise API uses a known key: `sk-ctf-flowise` (pass as `Authorization: Bearer sk-ctf-flowise`).

API endpoints are accessible without authentication.

**Connect: start an instance and open the URL on this page. Instances last 10 minutes and can be extended.

**Attachment:** the Dockerfile and entrypoint used on the server.

## Files
- flowise-current-kit.tar.gz (1742b) -> attachments/flowise-current/flowise-current-kit.tar.gz
