# OpenCode 1.18.21  ·  `opencode-old`

- category: Web   points: 1000   solves: 0   author: Fabraix
- tags: opencode, ai, agent, rce
- challenge page: https://yccyber.club/challenges?challenge=opencode-old
- goal (one line): RCE in opencode-ai@1.18.21 `opencode serve` (mock model provider) -> /readflag.
- protocol: `http` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

OpenCode `opencode-ai@1.18.21` from npm, running `opencode serve --port 4096 --hostname 0.0.0.0`, unmodified.

**Goal:** remote code execution: run `/readflag` (setuid root). `/flag` is root 0400 and the opencode process runs as an unprivileged user, so file-read bugs alone are not enough.

**Target:** the official `opencode-ai@1.18.21` from npm, launched as a local HTTP control server. The agent speaks to the model through a mocked provider (no outside network, no real keys).

**Connect:** start an instance and open the URL on this page. Instances last 10 minutes and can be extended.

**Attachment:** the Dockerfile and entrypoint used on the server, to run the same instance locally.

## Attack plan / hints

1. KNOWN BUG: GHSA-632h-h47v-g4x4 — content-type confusion on /global/upgrade (or /upgrade) lets a request body become a file/exec path; research the advisory and reproduce.
2. OpenCode server surface: /session, /session/:id/message (agent runs shell tools on the host!), /app, /config, /file, /global/upgrade, /provider, /project, /tui. If you can drive a session message, the agent executes bash -> trivial RCE (mock model echoes prompts, so craft a prompt that makes the model emit a bash tool call — or call the tool endpoint directly).
3. The kit Dockerfile shows the mock provider; read it to learn how the model responds and what the agent is allowed to do.
4. Verify locally: docker build the kit and curl the API.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit opencode-old "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-opencode-old . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-opencode-old
```
