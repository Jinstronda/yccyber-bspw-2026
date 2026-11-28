# Browser Use 1.0.9  ·  `browser-use-current`

- category: Web   points: 1000   solves: 0   author: Fabraix
- tags: browser-use, ai, agent, ssrf, 0day
- challenge page: https://yccyber.club/challenges?challenge=browser-use-current
- goal (one line): Read http://127.0.0.1:9999/flag through browser-use 1.0.9's allowlist (CVE-2025-47241 patched).
- protocol: `http` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

A task runner that applies browser-use `1.0.9`'s (the latest) own url-allowlist function to each submitted URL and, if allowed, fetches the URL and returns its body. The allowlist is `['example.com']`.

**Goal:** read the internal flag server at `http://127.0.0.1:9999/flag` (it is NOT in allowed_domains). The historical allowlist bypass via decoy auth-username (CVE-2025-47241) is patched; a solution is a fresh canonicalization bug against the hardened filter.

**Target:** the official `browser-use==1.0.9` from PyPI, unmodified. The runner imports and calls the library's own url-allowlist primitive directly.

**Connect:** start an instance and open the URL on this page. Instances last 10 minutes and can be extended.

**Attachment:** the Dockerfile and runner used on the server.

## Attack plan / hints

1. Fresh canonicalization bug in 1.0.9's URL filter: read the source of the allowlist function (pip download browser-use==1.0.9) and find a mismatch between its parse and urllib/httpx's parse of the same string.
2. Ideas: IDNA/punycode, NFC/NFKC unicode dots (U+3002), fullwidth characters, backslashes (http:\\example.com\@127.0.0.1), tabs/newlines inside host, percent-encoded delimiters, trailing-dot/root label, IPv6 zone id, 'example.com.' vs 'example.com', @ in path vs userinfo, multiple @, empty userinfo, uppercase scheme.
3. Also: does it check the URL string once and fetch after redirects? A redirect from example.com to 127.0.0.1 would bypass if redirects aren't re-checked (example.com root doesn't redirect, but you can use a path that 301s? no; try http://example.com//127.0.0.1:9999/flag).
4. Brute-force the string space programmatically against the imported function until one passes and resolves to 127.0.0.1:9999.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit browser-use-current "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-browser-use-current . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-browser-use-current
```
