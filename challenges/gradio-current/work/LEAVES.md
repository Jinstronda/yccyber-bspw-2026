# gradio-current — leaf shared brief (read this, then your lane file)

## Paths
```
CTF=/Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026
CH=$CTF/challenges/gradio-current
SRC=$CH/work/src/unpacked/gradio        # gradio 6.32.0 source (already extracted, USE THIS)
KIT=$CH/kit/gradio-current              # Dockerfile app.py start.py (exact remote build)
VENV=$CH/work/.venv/bin/python          # python 3.11 with gradio==6.32.0 installed
LOCALHOME=/Users/Shared/ctfprobe/home   # cwd for local runs (== /home/gradio in container)
LOCALFLAG=/Users/Shared/ctfprobe/flagdir/flag   # mode 0400, plays the role of /flag
```
Run a local app on YOUR OWN port (the one assigned to your lane):
```
cd /Users/Shared/ctfprobe/home && $VENV -c "import gradio as gr
gr.Interface(fn=lambda t:t, inputs='text', outputs='text').launch(server_name='127.0.0.1', server_port=PORT, show_error=True)" &
```
A coordinator instance is already on 127.0.0.1:7869 — GET probes are fine, do not POST to it.

## Already verified (do not re-derive)
- `GET /config` 200, version 6.32.0, api_prefix `/gradio_api`; only endpoint `/echo`.
- `POST /component_server` at root -> 404. Under `/gradio_api/component_server` -> 404 `Function not found.`
- `GET /file=/flag` 404; `GET /gradio_api/file=/flag` 403 `File not allowed`.
- `/gradio_api/static=/etc/passwd` 404, `/proxy=foo` 400, `/gradio_api/mcp` 404, `vibe-code` 403,
  `custom_component/...` 404 `Component not found`, `dev/reload` hangs (use `-m 5`).
- Container: `/flag` mode 0400, **chown 10001:10001 = the uid the app runs as**, cwd `/home/gradio`,
  temp `/tmp`. So the exploit needs arbitrary read as the app user, not privesc.

## Key source facts (verified by reading SRC)
- `route_utils.file_fetch()`: rejects protocols, `utils.abspath()`, must exist and not be a dir,
  then `utils.is_allowed_file(abs_path, blocked_paths=blocks.blocked_paths,
  allowed_paths=blocks.allowed_paths + _StaticFiles.all_paths,
  created_paths=[upload_dir, get_cache_folder()])`.
  `get_cache_folder()` = `GRADIO_EXAMPLES_CACHE` or `.gradio/cached_examples` **relative to cwd**.
  `upload_dir` = `utils.get_upload_folder()` (GRADIO_TEMP_DIR or a /tmp path) + sha dirs.
  So `/file=` can only serve: app cwd subtree (`/home/gradio`), `.gradio/cached_examples`,
  the upload folder, and `_StaticFiles.all_paths`.
- `utils.is_in_or_equal` resolves symlinks on BOTH sides -> a symlink into /flag does NOT help
  `/file=` (it resolves to /flag and fails). Symlinks may help other routes that do not call it.
- `utils.safe_join` = werkzeug-style; `route_utils.routes_safe_join` adds exists/not-a-dir checks.
- `@router.get("/custom_component/{id}/{environment}/{type}/{file_name}")` does a DOUBLE
  safe_join and then `Path(path).read_text()` + FileResponse. No `is_allowed_file`. Prime lead.
- `/component_server` requires `getattr(fn, "_is_server_fn", False)` (`@server` decorator,
  `components/base.py:123`). Enumerate every such fn.
- `processing_utils._check_allowed` returns early when blocks not launched / `LocalContext.blocks`
  is None; `check_in_upload_folder=not explicit_call`, and only `blocks.py:1869` passes
  `explicit_call=True`. Queue path is the permissive one.
- `blocks.async_move_resource_to_block_cache` / `save_file_to_cache`: `keep_in_cache`/`is_stream`
  branches skip `_check_allowed`.

## Hard rules
- Docker always `--platform linux/amd64`. Never prune. Only containers named `gcur-*` that you
  create, or `ctf-gradio-*`. One `gcur-local` is already used by the coordinator.
- The remote instance slot is exclusive. **Only the coordinator (and lane L6) may call
  `ycc.py start/stop/extend/submit`.** Other lanes: `ycc.py status` is read-only and allowed.
- Write ONLY your own lane file in `$CH/work/`. Never edit another lane's file.
- Never present a fake flag as real. Local value is exactly `flag{LOCAL_GRADIO_CURRENT}`;
  label anything you get locally `LOCAL-ONLY`.
- Keep every artifact on disk (payloads under `$CH/work/laneN/`).

## Output contract (your single file, markdown)
```
# <lane>
STATUS: OK / PARTIAL / BLOCKED
WHAT I RAN: exact commands
EVIDENCE: exact request/response transcript (status codes, bodies, byte counts)
FINDING: one paragraph, PROVEN (ran it) or INFERRED (read the code)
CANDIDATE PAYLOAD: the exact curl/HTTP request to send to the real instance, if any
NEXT: single best next action
```
