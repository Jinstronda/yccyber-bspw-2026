# litellm-old — RESULT (partial, run killed at deadline)

## State: NOT SOLVED, strongest lead live and reproducible

Target: `http://litellm-old-55d9c7d245a9.challs.yccyber.club:33196` (LiteLLM 1.85.1, `berriai/litellm-database`).
Player key from brief: `sk-nebusec-player` (role `internal_user`, user_id `player`).

## What works

1. **Auth baseline confirmed.** `/health/liveliness` -> `"I'm alive!"`. `/v1/chat/completions` with the player
   key returns an upstream error, i.e. the request reaches the model handler. `/key/info` returns user_id `player`.
2. **Admin routes are properly gated.** `POST /model/new`, `/config/update`, `/user/new`, `/user/update` all
   return 401/403 for role `internal_user`. `POST /key/generate` succeeds and mints `sk-YXITfvbrUXYs-7FoaHUO1g`,
   but the `user_role` field is silently dropped, so the new key stays `internal_user`. No privilege gain there.
3. **`POST /utils/transform_request` is reachable with the player key** and passes the whole `request_body`
   into the real LiteLLM completion path, including per-request `vertex_ai_credentials`. That is the
   user-controlled-credential sink.
4. **Confirmed code-exec sink, blocked only by one env var.** Sending `vertex_ai_credentials` as an
   `external_account` JSON with `credential_source.executable.command = "/readflag"` reaches
   `litellm/llms/vertex_ai/vertex_llm_base.py:201 _credentials_from_pluggable` ->
   `google.auth.pluggable.Credentials.from_info(...)` and the stack trace ends at
   `self.refresh_auth(creds)`. The error text is Google's own guard:
   `Executables need to be explicitly allowed (set GOOGLE_EXTERNAL_ACCOUNT_ALLOW_EXECUTABLES to '1') to run.`
   So the command is parsed and about to be spawned; the only thing stopping it is that env var being unset
   in the container.

## Next routes, in order

1. Set `GOOGLE_EXTERNAL_ACCOUNT_ALLOW_EXECUTABLES=1` in-process before the exec. The only lever with the player
   key is anything that writes config/env: `/config/update` (admin only), `litellm_settings` via
   `/model/new` (admin only), or a `litellm_settings` passthrough. All gated. Untested: whether
   `/utils/transform_request` accepts a `litellm_settings`/`environment_variables` key in `request_body`, or
   whether `model_list` entries reach the same path.
2. Alternative exec sinks with the same credential object: `credential_source.executable` is one; also try
   `type: authorized_user` with a `token_url` on our own host, and `identity_pool` `credential_source.file`
   pointing at `/proc/self/environ` or the container env, which would leak `LITELLM_MASTER_KEY` without exec.
   The `file` variant has no env-var guard and was not yet tried.
3. MCP stdio exec: `MCP_STDIO_ALLOWED_COMMANDS` is `npx, uvx, python, python3, node, docker, deno`, and the
   stdio test endpoint is documented as admin-only in GHSA-v4p8-mg3p-g94g (patched). Only useful if a role
   escalation lands first.
4. Local repro is unfinished: `docker build` of the kit was started twice and never finished pulling
   `berriai/litellm-database:v1.85.1`; no image exists yet. Local proof so far is source-level from the
   1.85.1 wheel at `/tmp/litellm-pkg/x` plus the live stack trace above, which names the exact function.

## Handoff notes

- Webhook.site token minted for OOB exfil if a blind variant is needed: `e2848591-360d-4844-8365-f80fe78bcbe7`
  (POST to `https://webhook.site/<uuid>`).
- Nothing submitted to the runner. No flag captured. `LEDGER.md` and `FLAGS.md` untouched.
- Files written: this file, `/tmp/tr1.json`, `/tmp/tr2.json`, plus kit/work build logs.
