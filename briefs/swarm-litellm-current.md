# SWARM BRIEF — litellm-current (1000 pts, 0 solves)

Workdir: `/Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026`
Read `SUBMIT_HERE.md` first. Instance lease: `challenges/litellm-current/work/INSTANCE.txt`
(reuse a live host <10 min old; only the starter stops it; retry `badEndpoint` every 60s).

## Established (do not re-derive)
- Proxy 1.110.2, player credential `sk-nebusec-player`, role `internal_user`.
- Container: uid 10001; `start.py` (root) writes `/flag` 0400 and a **random master key that is never printed**; `/readflag` is setuid root → the win is **code execution**, not a file read.
- `POST /utils/transform_request` is reachable by the player key and returns **resolved outbound credentials masked** (`first4****last4`).
  - Nested `litellm_params.api_key` bypasses `is_request_body_safe` (auth_utils.py:775; `_NESTED_CONFIG_KEYS` at :358 only covers `litellm_embedding_config` + `extra_body`).
  - `os.environ/LITELLM_MASTER_KEY` → `my****ey`; `vertex_ai_credentials.credential_source.file=/proc/self/environ` → `Authorization: Be****3k` + project `london-hackatron`.
  - `credential_source.executable` validates but does not run during transform.
- Every admin route tested returns 401/403 for the player key.

## Lanes (3 agents, one each)
**A — unmask.** Get a secret back whole. Ideas: an error path that echoes the resolved header
(bad api_base, unreachable host, malformed JSON), a response field that is not run through the
masker, `return_raw_request`, a debug/verbose flag, `/health/test_connection` with a model that
fails after auth resolution, or a second route (`/utils/token_counter`, `/v1/completions` with
`mock_response` off) that reports the credential. Success = the full master key or the Postgres
password (then `psql` on 127.0.0.1 for `litellm` users/keys).

**B — admin gate.** Find a role check that lets `internal_user` through: `_is_admin` variants,
routes that only check "authenticated", self-service `/key/update` or `/user/update` that can
write `user_role`, `/key/generate` with `team_id` or `user_id` of an admin, JWT/`sk-` prefix
confusion, or a management route missing from `allowed_routes`. Any admin route = code exec via
`/config/update`, `/guardrails/test_custom_code`, or `/v1/mcp/server` (stdio).

**C — exec sinks / SSRF.** Routes that exec without admin: MCP client connect with a URL we
control (SSRF to 127.0.0.1 services), `/mcp-rest/test/connection`, custom callbacks,
`/v1/mcp/toolset`, passthrough endpoints, or any `subprocess`/`eval` reachable with the player
key. Also: read `/proc/self/environ` through a route that *returns* file content (cert loaders,
`google_application_credentials`, service-account JSON parse errors).

## Rules
No `docker build`, no `docker pull` (RAM/OrbStack). Read source from
`challenges/litellm-current/work` or `npm/pip` unpack — never a container build.
Submit only via `ycc.py submit litellm-current '<flag>'`, then `FLAGS.md` + `RESULT.md`.
