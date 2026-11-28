# Browser Use 0.1.43

id: `browser-use-old`  category: `web`  points: 954  solves: 2
author: Fabraix  tags: browser-use, ai, agent, ssrf

## Description

A task runner that applies browser-use `0.1.43`'s own `_is_url_allowed` function to each submitted URL and, if allowed, fetches the URL and returns its body. The allowlist is `['example.com']`.

**Goal:** read the internal flag server at `http://127.0.0.1:9999/flag` (it is NOT in allowed_domains).

**Target:** the official `browser-use==0.1.43` from PyPI, unmodified. The runner imports and calls the library's own `_is_url_allowed` method directly.

**Connect:** start an instance and open the URL on this page. Instances last 10 minutes and can be extended.

**Attachment:** the Dockerfile and runner used on the server.

## Files
- browser-use-old-kit.tar.gz (2446b) -> attachments/browser-use-old/browser-use-old-kit.tar.gz
