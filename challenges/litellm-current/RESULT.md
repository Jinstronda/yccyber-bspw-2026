# litellm-current (LiteLLM 1.110.2) — PARTIAL, run killed at deadline

## State
- Instance up: `litellm-current-5bf8051c6225.challs.yccyber.club:33332`, player key `sk-nebusec-player` (non-admin, role unknown but sees only `/model/info` empty).
- No local build yet: Docker/OrbStack daemon was down (`docker ps` failed), `docker pull ghcr.io/berriai/litellm-database:v1.110.2` never ran. Source tree at `work/litellm-1.110.2/` is readable and is ground truth.
- Nothing submitted. No flag.

## Confirmed primitive (live, read-only)
`POST /utils/transform_request` is reachable by the non-admin player key and returns resolved
outbound credentials, **masked** as `first4****last4`:

1. Nested `litellm_params.api_key` with a secret reference is NOT blocked. `is_request_body_safe`
   (litellm/proxy/auth/auth_utils.py:775) checks top-level keys only; `_NESTED_CONFIG_KEYS`
   (auth_utils.py:358) covers just `litellm_embedding_config` and `extra_body`.
   `{"model":"gemini/gemini-1.5-pro","litellm_params":{"api_key":"os.environ/LITELLM_MASTER_KEY"}}`
   -> `"x-goog-api-key":"my****ey"`.
2. `vertex_ai_credentials.credential_source.file` with `/proc/self/environ` is accepted; the
   response carries `Authorization: "Be****3k"` from the resolved file, and the api_base switches to
   the victim GCP project (`projects/london-hackatron`).
3. `credential_source.executable` is accepted by validation but nothing executed: `command=/readflag`
   and `command=id` both returned the same `Be****3k` header, i.e. transform only builds the request,
   it does not run the credential source. Execution needs a real outbound provider call.

## Next steps (not done)
1. Turn the masked leak into the full master key, or into code execution:
   - `first4`/`last4` of the master key is 8 known hex chars; the mask is `f"{k[:4]}****{k[-4:]}"`
     (user_api_key_auth.py:3126, key_management_endpoints.py:1757). Enumerate `os.environ/<NAME>`
     refs and file paths (`/proc/self/environ`, `/proc/1/environ`, `/app/config.yaml`) to pull more.
   - Drive an actual provider request so `credential_source.executable` runs `/readflag`: the code
     path is `google.auth` external_account with `GOOGLE_EXTERNAL_ACCOUNT_ALLOW_EXECUTABLES=1`
     (grep found no such guard in-tree, so it may be unconditional). Needs a route that calls the
     provider: `/health/test_connection` (requires a real `model_info.team_id`; every guessed team id
     returned `Team id=X does not exist in db`) or `/v1/chat/completions` against a configured
     deployment. The empty `/model/info` means no deployment is exposed to this key, so the master
     key is the likelier path.
2. Once `/readflag` output or the master key is in hand: submit via `scripts/ycc.py`, then
   `ycc.py stop litellm-current`.
3. Still unchecked: `/config/update` needs admin; `key/update`, `user/update`, `user/new`,
   `key/bulk_update`, `guardrails/register`, `guardrails/test_custom_code`, `model/new`,
   `/claude-code/plugins`, `/v1/mcp/server/register`, `/moyai/connect/exchange` all returned 401/403
   for the player key. `moyai_endpoints.py` (286 lines) is unaudited past line 120.
