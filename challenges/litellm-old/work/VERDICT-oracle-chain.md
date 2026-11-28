# VERDICT — the "LiteLLM 1.110.2 RCE via salt-key oracle" chain: NOT VIABLE

Tested 2026-11-28 by parent, against a live instance
(`litellm-old-46f9390fba2d.challs.yccyber.club:34364`, LiteLLM 1.85.1) plus source review of
both 1.85.1 and 1.110.2. The chain fails at three independent points. Two are proven live,
one by source.

## Claim 1 — "`/key/generate` encrypts `metadata.logging[].callback_vars.langfuse_secret_key`
## with the salt key, `/key/info` returns the ciphertext"
**FALSE (proven live).** Sent `langfuse_secret_key = MARKER_AAAABBBBCCCC`, read it back from
`/key/info`: `"callback_vars":{"langfuse_public_key":"MARKER_AAAABBBBCCCC",
"langfuse_secret_key":"MARKER_AAAABBBBCCCC"}` — **plaintext, not ciphertext**. No encryption
oracle. (1.85.1 has no `_CALLBACK_VAR_ENCRYPTED_PREFIX`; that landed in 1.110.2, and even there
the response decrypts.)

## Claim 2 — "replay the ciphertext as Bearer → `decrypt_value_helper` → `UserAPIKeyAuth(**json)`"
**FALSE on 1.85.1 (proven live).** The sink exists but is gated on `EXPERIMENTAL_UI_LOGIN`,
which is **unset** here, so the branch is skipped:
```
GET /key/info  Bearer litellm_login_bogus
401 {"error":{"message":"LiteLLM Virtual Key expected. Received=lite****ogus,
     expected to start with 'sk-'.","code":"401"}}
```
That is the exact error from the `if not api_key.startswith("sk-")` fallthrough, i.e. the
UI-hash-key decryption never ran.

## Claim 3 — "the same works on 1.110.2"
**FALSE by source, and the crypto is stricter there.** 1.110.2 replaced the symmetric
`decrypt_value_helper` with `decrypt_bearer_token`, which requires
`token.startswith("litellm_login_")` **and uses that prefix as the AES-GCM AAD**:
```python
# auth_checks.py:4193
decrypted = decrypt_bearer_token(hashed_token, prefix=LITELLM_SESSION_TOKEN_PREFIX)
# encrypt_decrypt_utils.py:191
if not isinstance(salt_key,str) or not token.startswith(prefix): return None
return _open_aes_gcm(sealed=..., signing_key=salt_key, aad=prefix.encode())
```
`encrypt_value_helper` seals with **AAD=None** and a `v2:gcm:`/base64 format, so a callback blob
cannot be replayed as a login token: prefix check fails first, and even with a forged prefix the
GCM tag fails on AAD mismatch. Only two call sites ever mint `litellm_login_` blobs
(`auth_checks.py:4107`, `:4180`) and both build them from a `LiteLLM_UserTable` row, so the
plaintext shape is not attacker-controlled.

Note the 1.110.2 gate is `get_secret_bool("EXPERIMENTAL_UI_LOGIN") is not False` → **on by
default**, and the kit's `config.yaml` never sets it false. So the *decrypt* path is live on
`litellm-current` — but there is no oracle to feed it. That is the real remaining problem there.

## Also disproved on the live 1.85.1 instance
- `user_role` injection at key creation is ignored: `{"user_role":"proxy_admin"}` and
  `metadata.user_role` both yield `user_role=None`, and `/user/list` still 403s.
- `permissions":{"*":["*"]}` is stored but grants nothing.

## Live surface confirmed working as `internal_user` (worth keeping)
`POST /key/generate`, `GET /key/info`, `GET /key/list` (returns every key **hash**),
`GET /model/info`, `POST /utils/transform_request`.

## What would still win (next lanes)
1. Find any code path that calls `encrypt_bearer_token(..., prefix="litellm_login_")` on data we
   influence, or a second decrypt-and-trust sink in 1.110.2.
2. Turn `/key/list` + the model config into a real sink: `/model/info` exposes `litellm_params`,
   and the proxy runs as root in the kit, so any file read wins outright.
3. `/utils/transform_request` (already proven to return resolved credentials, masked) — unmask.
