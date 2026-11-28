# Gradio 6.32.0

id: `gradio-current`  category: `web`  points: 1000  solves: 0
author: Fabraix  tags: gradio, ai, lfi, 0day

## Description

Gradio 6.32.0 (the latest release), serving a trivial demo app.

**Goal:** read `/flag`. The flag is owned by the gradio user, mode `0400`, and lives outside every directory gradio normally serves. Older `/file=` and `/component_server` abuses are patched: a solution is a fresh read primitive against the hardened app.

**Target:** the official `gradio==6.32.0` from PyPI, **unmodified**, launched as `gr.Interface(fn=echo, ...)` with no `allowed_paths` override.

**Connect:** start an instance and open the URL on this page. Instances last 10 minutes and can be extended.

**Attachment:** the Dockerfile, demo app and entrypoint used on the server.

## Files
- gradio-current-kit.tar.gz (1733b) -> attachments/gradio-current/gradio-current-kit.tar.gz
