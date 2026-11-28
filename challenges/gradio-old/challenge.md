# Gradio 4.12.0

id: `gradio-old`  category: `web`  points: 1000  solves: 0
author: Fabraix  tags: gradio, ai, lfi

## Description

Gradio 4.12.0 (early 2024), serving a trivial demo app.

**Goal:** read `/flag`. The flag is owned by the gradio user, mode `0400`, and lives outside every directory gradio normally serves. The default `/file=` route refuses it.

**Target:** the official `gradio==4.12.0` from PyPI, **unmodified**, launched as `gr.Interface(fn=echo, ...)` with no `allowed_paths` override. The proxy runs as an unprivileged user.

**Connect:** start an instance and open the URL on this page. Instances last 10 minutes and can be extended.

**Attachment:** the Dockerfile, demo app and entrypoint used on the server, to run the same instance locally.

## Files
- gradio-old-kit.tar.gz (1766b) -> attachments/gradio-old/gradio-old-kit.tar.gz
