# Browser Use 1.0.9

id: `browser-use-current`  category: `web`  points: 1000  solves: 0
author: Fabraix  tags: browser-use, ai, agent, ssrf, 0day

## Description

A task runner that applies browser-use `1.0.9`'s (the latest) own url-allowlist function to each submitted URL and, if allowed, fetches the URL and returns its body. The allowlist is `['example.com']`.

**Goal:** read the internal flag server at `http://127.0.0.1:9999/flag` (it is NOT in allowed_domains). The historical allowlist bypass via decoy auth-username (CVE-2025-47241) is patched; a solution is a fresh canonicalization bug against the hardened filter.

**Target:** the official `browser-use==1.0.9` from PyPI, unmodified. The runner imports and calls the library's own url-allowlist primitive directly.

**Connect:** start an instance and open the URL on this page. Instances last 10 minutes and can be extended.

**Attachment:** the Dockerfile and runner used on the server.

## Files
- browser-use-current-kit.tar.gz (2521b) -> attachments/browser-use-current/browser-use-current-kit.tar.gz
