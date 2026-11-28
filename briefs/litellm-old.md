# litellm-old — LiteLLM proxy 1.85.1, authenticated RCE as uid 10001
Win: run `/readflag`. Player key: `sk-nebusec-player` (role internal_user). Local:
`./scripts/runlocal.sh litellm-old 17853` (boot ~40s; postgres on 127.0.0.1 inside).
Research RCE for LiteLLM 1.85.x: candidate surfaces — `/config/update` + `/reload` (import a python
callback module we can plant), custom `litellm_settings.callbacks`, `/v1/files` (where do uploads land?),
`/utils/tokenizer` remote tokenizer config, MCP server stdio config, `/v1/rerank` remote code, guardrails
custom code, `custom_llm_provider` with `api_base` and `custom_pricing` eval, `/model/info` config.
Known LiteLLM CVEs to check by version: CVE-2024-6825, CVE-2025-0330, "litellm proxy RCE config".
Build payloads in `challenges/litellm-old/`. Every request: `-H "Authorization: Bearer sk-nebusec-player"`.
Submit: `python3 scripts/ycc.py submit litellm-old 'flag{...}'`
