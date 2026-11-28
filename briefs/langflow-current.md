# langflow-current — Langflow 1.13.4 (latest), fresh bug needed
Win: `/readflag`. Local: `./scripts/runlocal.sh langflow-current 17861`.
First replay old tricks: /api/v1/validate/code decorator exec, then study the current source in the image
(`docker exec ... grep -rn "validate/code\|exec(" /usr/local/lib/python3*/site-packages/langflow`) for the new
sandbox. Candidate surfaces: code validation, `/api/v1/run` flows (create flow with Code node via API),
custom components, MCP/tool loading, file upload parsing. /flag is root 0400: only /readflag works.
Submit: `python3 scripts/ycc.py submit langflow-current 'flag{...}'`
