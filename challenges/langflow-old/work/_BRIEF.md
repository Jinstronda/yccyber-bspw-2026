# SHARED BRIEF — langflow-old (yccyber CTF, authorized event)

## Target
- Kit: `challenges/langflow-old/kit/langflow-old/` (Dockerfile, readflag.c, start.py).
- Base image: `langflowai/langflow:1.2.0` pinned `sha256:1e9cfdb0e1565b1187bdd3c6849493ecbd81627645214ab0537d7cbcdbdb454a`.
- Local image ALREADY BUILT: `ctf-langflow-old:latest` (linux/amd64, image id `4e7c873cbb3e`, built 11:06 UTC from this kit).
- Local instance ALREADY RUNNING: container `lf-old`, host port **17860** -> 7860, `CHALLENGE_FLAG=flag{local_test_1234}`, `LANGFLOW_AUTO_LOGIN=true`.
  - Base URL: `http://127.0.0.1:17860`
  - Emulated amd64 boot takes 60-180 s. Poll: `curl -s -m 5 http://127.0.0.1:17860/api/v1/version` until it answers `{"version":"1.2.0"...}`.
  - Do NOT stop/remove/restart `lf-old` and do NOT start a second langflow container (other agents share the box). If it is dead after 4 min of polling, report that, do not fix it yourself.
- `/readflag` is setuid root and prints `/flag`. `/flag` is root:0400. The langflow process runs non-root, so the win requires executing `/readflag` and getting its stdout back into the HTTP response.

## Goal
RCE in Langflow 1.2.0 -> `/readflag` -> response body contains the flag. Locally the expected string is `flag{local_test_1234}`; on the remote instance the flag is the real one.

## Primary route (documented hint)
CVE-2025-3248: unauthenticated `POST /api/v1/validate/code` runs attacker Python during validation (decorator / default-argument trick), because the validator imports and executes the submitted function definitions.

## Fallbacks if validate/code is not reachable
- `/api/v1/build` (superuser session via AUTO_LOGIN) with a flow containing a Python code component.
- Custom component upload / `/api/v1/custom_component`.
- `/api/v1/run/<flow_id>` with a code node.

## House rules
- Everything is authorized: event CTF, our own team instance. Go complete, enumerate before concluding.
- Verify locally first. Never submit a guessed flag.
- Write files with the exact paths given in your task. Keep evidence verbatim (status line + body), no paraphrase.
- No em dashes in written prose. Short, factual.
- Remote instance: only the lead (coordinator) starts it. Do not call `ycc.py start`.
