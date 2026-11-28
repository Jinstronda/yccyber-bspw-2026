# gradio-current — Gradio 6.32.0 (latest), fresh bug needed
Win: read /flag (gradio uid, 0400). The CVE-2024-1561 `/component_server` chain is patched but its
attack surface is large. Local: `./scripts/runlocal.sh gradio-current 17860`.
Ideas: (a) enumerate `/config` for components whose fn_names are still callable via /component_server and
whose methods touch the filesystem (`move_resource_to_block_cache`, `postprocess`, `preprocess`, `as_example`,
`read_from_cache`); (b) check /gradio_api/file= and /file= path normalization (`..`, `%2e%2e`, absolute,
`/proc/self/root`); (c) inspect the installed gradio source in the image (`docker exec -it local-gradio-current
python -c "import gradio,os;print(os.path.dirname(gradio.__file__))"` then grep `component_server`, `safe_join`,
`allowed_paths`, `blocked_paths`) for a bypass. /flag path itself must be reachable.
Submit: `python3 scripts/ycc.py submit gradio-current 'flag{...}'`
