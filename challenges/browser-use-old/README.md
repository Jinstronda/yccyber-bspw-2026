# Browser Use 0.1.43  ·  `browser-use-old`

- category: Web   points: 954   solves: 2   author: Fabraix
- tags: browser-use, ai, agent, ssrf
- challenge page: https://yccyber.club/challenges?challenge=browser-use-old
- goal (one line): Read http://127.0.0.1:9999/flag through browser-use 0.1.43 `_is_url_allowed` (allowlist ['example.com']).
- protocol: `http` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

A task runner that applies browser-use `0.1.43`'s own `_is_url_allowed` function to each submitted URL and, if allowed, fetches the URL and returns its body. The allowlist is `['example.com']`.

**Goal:** read the internal flag server at `http://127.0.0.1:9999/flag` (it is NOT in allowed_domains).

**Target:** the official `browser-use==0.1.43` from PyPI, unmodified. The runner imports and calls the library's own `_is_url_allowed` method directly.

**Connect:** start an instance and open the URL on this page. Instances last 10 minutes and can be extended.

**Attachment:** the Dockerfile and runner used on the server.

## Attack plan / hints

1. KNOWN BUG: CVE-2025-47241 — allowlist bypass using a decoy auth username, e.g. http://example.com:pass@127.0.0.1:9999/flag or http://example.com@127.0.0.1:9999/flag (host parsing differs between the allowlist check and the fetch).
2. The runner imports the library and calls its own function, then fetches; whatever URL passes the check is fetched by the server -> SSRF.
3. Enumerate canonicalization tricks: userinfo, trailing dot, IDN, uppercase, %2e, port tricks, IPv6 [::ffff:127.0.0.1], 0x7f000001, 2130706433, redirect via an allowed host that redirects to localhost (example.com doesn't redirect, but try https://example.com/redirect?...).
4. Test the function locally with pip install browser-use==0.1.43 to see exactly what passes and what fetches where.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit browser-use-old "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-browser-use-old . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-browser-use-old
```
