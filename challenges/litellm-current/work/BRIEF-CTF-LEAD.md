# SHARED BRIEF v2, litellm-current (LiteLLM 1.110.2 RCE)

Authorized CTF engagement, yccyber BSPW 2026. Prize on the line. Work fast, no hedging.

## The win condition
RCE as **uid 10001** inside the container, then run **`/readflag`** (setuid root, prints `/flag`
which is root:0400). Arbitrary file read is NOT a win. Admin escalation is only useful if it gets
code execution.

## Target
- Remote instance (LIVE right now, ~12 min from 12:28Z):
  `http://litellm-current-25fb6dbd4bd8.challs.yccyber.club:33502`
  If it is dead when you probe it, do NOT call `ycc.py start` or `stop` (the lead owns the slot).
  Write `REMOTE DOWN` in your notes, keep going on source/local, and finish.
- Player key: `sk-nebusec-player`. `Authorization: Bearer sk-nebusec-player`.
  Confirmed live: `/key/info` returns user `player`, `team_id: null`, `key_type: default`,
  no admin. `/v1/chat/completions` model `gpt-4o` returns the fixed mock string.
- Auth levels to test per endpoint: (a) no auth, (b) player key, (c) player key + header tricks
  (`x-litellm-user-id`, `x-litellm-role`, `x-litellm-api-key`, JWT, `user_role` in body).

## Source of truth (read this, not the internet)
`challenges/litellm-current/work/litellm-1.110.2/litellm/` = exact 1.110.2, 3050 .py files.
API surface snapshot: `challenges/litellm-current/work/openapi.json` (2.1 MB, every path + params).
Prior sweep (what answered 200/400/403 for the player key): `challenges/litellm-current/work/sweep_out.txt`.
Prior RESULT.md has the one confirmed primitive so far: `POST /utils/transform_request` leaks
**masked** provider creds (`my****ey`) and accepts nested `litellm_params`, but does not execute
`credential_source.executable`.

## The 2026 feature surface (highest prior)
MCP gateway (`/v1/mcp/*`, `/mcp`, stdio server registration), agent management, `/v1/responses`,
guardrails custom code, callbacks, `/config/update`, `/model/new` with a custom provider class
path, prompt template Jinja, `/v1/files`, pass_through endpoints.

## Hard rules
- READ-ONLY on the remote except a genuine exploit attempt. No `/key/delete`, no table drops, no
  `ycc.py stop`, no destructive writes.
- ZERO em dashes in prose.
- A negative claim needs a second, simpler method before you call it negative.
- Write artifacts as you go, a dead worker must not take evidence with it.

## Your artifacts (all under `challenges/litellm-current/work/lane-<X>/`)
- `notes.md` : ranked findings, each with `file:line` citation or exact curl + response
- `reqs.sh`  : runnable, exact curl reproductions, copy-paste ready
- `out.txt`  : raw evidence

## Report back (<=120 words)
verdict, the single best payload (exact curl one-liner), evidence file paths, next best idea.
