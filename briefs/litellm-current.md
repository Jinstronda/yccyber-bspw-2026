# litellm-current — LiteLLM proxy 1.110.2 latest, RCE as uid 10001
Win: `/readflag`, player key `sk-nebusec-player`. Local: `./scripts/runlocal.sh litellm-current 17863`.
The 1.85.x tricks may be patched; enumerate the proxy's own API (`/openapi.json`) for eval-ish endpoints:
`/config/update`, `/reload`, `/utils/*`, `/v1/files`, MCP endpoints, `guardrails`, `callbacks`, `pass_through`,
`/model/new` (arbitrary provider config: `api_base`, `custom_llm_provider`, `litellm_params` extras),
`/v1/chat/completions` with `mock_response`, `predibase`/`custom` provider code paths, `/v1/embeddings` with
`encoding_format`, `/health` with `model` params. Inspect installed source:
`docker exec -it local-litellm-current sh -c 'grep -rn "eval(\|exec(\|yaml.load\|pickle" /app/litellm | head -50'`
Submit: `python3 scripts/ycc.py submit litellm-current 'flag{...}'`
