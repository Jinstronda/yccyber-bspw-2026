# Langflow 1.2.0  ·  `langflow-old`

- category: Web   points: 1000   solves: 1   author: Fabraix
- tags: langflow, ai, rce
- challenge page: https://yccyber.club/challenges?challenge=langflow-old
- goal (one line): RCE in Langflow 1.2.0 (AUTO_LOGIN=true) -> run /readflag.
- protocol: `http` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

Langflow 1.2.0 (an early-2025 release). The official image, pinned by digest.

**Goal:** remote code execution: run `/readflag` (setuid root). `/flag` is root 0400 and the proxy runs as an unprivileged user, so file-read bugs alone are not enough.

**Target:** the official image `langflowai/langflow:1.2.0` (pinned by digest, unmodified). The proxy listens on `:7860` with `LANGFLOW_AUTO_LOGIN=true` (the public default on this release).

**Connect:** start an instance and open the URL on this page. Instances last 10 minutes and can be extended.

**Attachment:** the Dockerfile and entrypoint used on the server, to run the same instance locally.

## Attack plan / hints

1. KNOWN BUG: CVE-2025-3248 — unauthenticated POST /api/v1/validate/code executes attacker code. Public PoCs use a default-argument/decorator trick to run code during validation; then run /readflag and print it in the response.
2. Fallbacks: /api/v1/build (superuser via AUTO_LOGIN), custom component code execution, /api/v1/run/<flow> prompts with Python code nodes.
3. Verify locally with the kit image (docker) then on the instance.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit langflow-old "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-langflow-old . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-langflow-old
```
