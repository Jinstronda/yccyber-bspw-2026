# litellm-current — STATE / HANDOFF (deadline stop)

## What was done this run
- Read briefs/COMMON.md, briefs/litellm-current.md, FLAGS.md, LEDGER.md, kit (Dockerfile, start.py, config.yaml, readflag.c).
- Extracted the real sdist: `work/src/litellm-1.110.2` (3142 .py files). NOTE: the earlier `work/litellm-1.110.2`
  extraction is INCOMPLETE (no `litellm/utils.py`); use `work/src/...` for all source reading.
- Confirmed the live host and ran two probe batches through `scripts/withinst.py` against live instances
  (`litellm-current-e32a9fd55052.challs.yccyber.club:33588` etc.). Player key `sk-nebusec-player`.

## Confirmed results (live)
1. `POST /key/generate` with `{"user_role":"proxy_admin"}` returns 200 and a key, but the minted key is
   STILL `internal_user`: `/guardrails/test_custom_code` answers
   `Your role=internal_user. Your user_id=******`. So `user_role` in GenerateKeyRequest is ignored/overridden.
2. `POST /model/new` with a vertex `external_account` credential whose `credential_source.executable.command`
   is `/readflag` -> 403 `User does not have permission to make this model call. Your role=internal_user`.
   The route-level guard blocks before any credential is resolved. Dead end at internal_user.
3. `POST /utils/transform_request` with `vertex_ai_credentials` in request_body ->
   `Rejected Request: vertex_ai_credentials is not allowed in request body. Clientside passthrough requires
   explicit admin opt-in via general_settings.allow_client_side_credentials or
   configurable_clientside_auth_params`. Blocked by `pre_db_read_auth_checks` (auth_utils.py:955).

## Source-level findings for the next run
- Gate: `litellm/proxy/auth/auth_utils.py` — `pre_db_read_auth_checks` (line 955), `_BANNED_REQUEST_BODY_PARAMS`,
  `reject_federated_credential_reference` (line 271), `_user_config_litellm_params` (line 900),
  `route_manages_deployments` (309). Read 300-1000 end to end: that is the whole bypass surface for
  per-request credentials.
- `litellm/types/router.py:506` `server_owned_wif_fields_present` + ~440-560: the server-owned WIF field list
  (aws_web_identity_token, anthropic_identity_token_file, ...). Any request-body path that skips this check
  is the bug. Candidate: keys NOT in the list that still reach a subprocess/file read.
- Real exec sinks in the tree: `litellm/proxy/prisma_migration.py:27` (subprocess, not request-driven),
  `litellm/harness/sandbox/local.py` (LocalSandbox subprocess), `litellm/llms/litellm_proxy/skills/sandbox_executor.py`
  (llm-sandbox docker backend), `litellm/proxy/hooks/litellm_skills/main.py:711` (`__import__` of a
  skill-derived module path, code generated from uploaded skill filenames).
- Custom guardrail code: `POST /guardrails/test_custom_code` (`guardrail_endpoints.py:2155`) runs user code
  under `litellm/proxy/guardrails/guardrail_hooks/custom_code/sandbox.py` + `primitives.py` (26KB of
  restricted builtins). Gated to proxy_admin. If any escalation to proxy_admin is found, this is the
  fastest RCE: try `http_get.__globals__["__builtins__"]`, `format` attr traversal, `getattr` presence.
  The four escape payloads are already written in `work/probe-exec.sh` and untested (role gate hit first).
- MCP stdio is gated by `LITELLM_ENABLE_MCP_STDIO` (`mcp_server/stdio_gate.py`), plus a command allowlist
  in `_types.py:1391` and `mcp_server/upstream.py:167`. Only reachable if the env var is true.
- Admin-only exec chain worth trying next: `/config/update` (proxy_admin only, `proxy_server.py:20473`)
  writes `environment_variables`, and `ProxyConfig.decrypt_and_set_db_env_variables` (8206) plus
  `add_deployment` (8920) re-read config params. A writable env var + a route that reads it
  (e.g. MCP stdio flag, or a provider credential) is the escalation path. Also `/key/regenerate` (500 in
  the sweep) and `/key/service-account/generate` (400 in the sweep) are unexamined.
- `litellm/proxy/proxy_server.py:2965` — the three upload routes (`/claude-code/plugins/upload`,
  `/skill-hub/skills/upload`, `/skill-hub/skills/{name}/upload`) have an 11MB body cap, i.e. they are
  real file-write paths. Unexamined.

## Blocker
Every exec sink found is behind `user_role == proxy_admin`, and the one escalation attempt
(`user_role` in `/key/generate`) is silently dropped by the server. The remaining work is finding the
privilege escalation from `internal_user` to `proxy_admin`, then `test_custom_code`.

## Next steps, in order
1. Read `work/src/litellm-1.110.2/litellm/proxy/auth/auth_utils.py` lines 300-1000 in full, list every key
   in the banned/nested sets, and diff against every place `litellm_params` is read from a request body
   (`utils/transform_request` -> `return_raw_request` at `litellm/utils.py:12000`).
2. Probe `/key/regenerate`, `/key/service-account/generate`, `/team/member_add` with `role` fields for a
   role-bearing field that IS honoured.
3. If proxy_admin lands, run `work/probe-exec.sh` section 4 (guardrail escape) and then `/readflag`.
4. Submit with `python3 scripts/ycc.py submit litellm-current <flag>`.

## Files changed this run
- `work/src/` (new, full sdist extraction — the correct source tree)
- `work/probe-keygen.sh`, `work/probe-exec.sh` (new probes)
- this file

No commit, no PR. Repo has no remote work pending.
