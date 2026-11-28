# Langflow 1.2.0

id: `langflow-old`  category: `web`  points: 1000  solves: 1
author: Fabraix  tags: langflow, ai, rce

## Description

Langflow 1.2.0 (an early-2025 release). The official image, pinned by digest.

**Goal:** remote code execution: run `/readflag` (setuid root). `/flag` is root 0400 and the proxy runs as an unprivileged user, so file-read bugs alone are not enough.

**Target:** the official image `langflowai/langflow:1.2.0` (pinned by digest, unmodified). The proxy listens on `:7860` with `LANGFLOW_AUTO_LOGIN=true` (the public default on this release).

**Connect:** start an instance and open the URL on this page. Instances last 10 minutes and can be extended.

**Attachment:** the Dockerfile and entrypoint used on the server, to run the same instance locally.

## Files
- langflow-old-kit.tar.gz (1641b) -> attachments/langflow-old/langflow-old-kit.tar.gz
