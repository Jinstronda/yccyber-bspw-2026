# OpenCode 1.19.6  ·  `opencode-current`

- category: Web   points: 1000   solves: 0   author: Fabraix
- tags: opencode, ai, agent, rce, 0day
- challenge page: https://yccyber.club/challenges?challenge=opencode-current
- goal (one line): RCE in opencode-ai@1.19.6 (latest) -> /readflag. /global/upgrade bug patched.
- protocol: `http` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

OpenCode `opencode-ai@1.19.6` (the latest release) from npm, running `opencode serve --port 4096 --hostname 0.0.0.0`, unmodified.

**Goal:** remote code execution: run `/readflag` (setuid root). `/flag` is root 0400 and the opencode process runs as an unprivileged user — file-read bugs alone are not enough.

**Target:** the official `opencode-ai@1.19.6` from npm, launched as a local HTTP control server. The historical `/global/upgrade` content-type confusion (GHSA-632h-h47v-g4x4) is patched; a solution is a fresh unauthenticated or auth-bypass path. The agent speaks to the model through a mocked provider (no outside network, no real keys).

**Connect:** start an instance and open the URL on this page. Instances last 10 minutes and can be extended.

**Attachment:** the Dockerfile and entrypoint used on the server.

## Attack plan / hints

1. Fresh path on the hardened server: auth token? (opencode serve may print a token; check kit entrypoint), CORS/websocket, /session message tool execution, file write via /file endpoints, plugin loading, /config patch => command execution, LSP/MCP server spawn with attacker-controlled command, project path traversal.
2. The agent itself is the biggest surface: if you can create a session and post a message, the mocked model's tool-call flow may let you run bash. Read the mock provider code in the kit to see exactly how it replies.
3. Audit the npm package source (npm pack opencode-ai@1.19.6) for unauthenticated routes.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit opencode-current "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-opencode-current . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-opencode-current
```
