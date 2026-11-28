# gradio-current (6.32.0) — work in progress notes

## Environment state
- Docker (OrbStack) was down at start; came back after `open -a OrbStack`. `docker build` for
  `ctf-gradio-current` was attempted twice and failed with docker API EOF / socket errors. Image
  NOT built. Only `ctf-gradio-old:latest` exists.
- Fallback local runtime that WORKS: `work/.venv` (uv, python 3.11) with `gradio==6.32.0`.
  ```
  cd /Users/Shared/ctfprobe/home && /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/gradio-current/work/.venv/bin/python app_local.py
  ```
  `app_local.py` is kit `app.py` with server_port 7869. Fake flag at
  `/Users/Shared/ctfprobe/flagdir/flag` (mode 0400) plays the role of `/flag`.
  Server on http://127.0.0.1:7869 (still running at handoff, log `/tmp/gradio_local.log`).
- Source tree for reading: `work/src/unpacked/gradio/` (6.32.0 wheel, extracted).
  Also `/tmp/gdiff/v31` and `/tmp/gdiff/v32` = 6.31.0 vs 6.32.0 wheels for diffing.
  `diff -u /tmp/gdiff/v31/gradio/routes.py /tmp/gdiff/v32/gradio/routes.py` is only ~90 lines,
  i.e. 6.31 -> 6.32 changed almost nothing in routes.py.

## Old win vs current behavior (probed on 6.32.0)
Old win: `POST /component_server` with `fn_name=move_resource_to_block_cache` and
`component_id` resolved through the session config.

Probes against the live 6.32.0 server:
- `POST /gradio_api/component_server` `{"session_hash":"abc","component_id":1,
  "fn_name":"move_resource_to_block_cache","data":"<abs path>"}` -> **404 `{"detail":"Function
  not found."}`**. So the handler no longer dispatches arbitrary component methods by name; it
  resolves `fn_name` from a registry. Handler lives at `gradio/routes.py:2005-2050`; the
  `@server` decorator that sets `_is_server_fn = True` is `gradio/components/base.py:123`, and the
  only decorated example in the wheel is `gradio/server.py:47`. Enumerating every fn carrying
  `_is_server_fn` in 6.32 is the first thing to finish.
- `GET /gradio_api/file=/Users/Shared/ctfprobe/flagdir/flag` -> **403 "File not allowed"**
  (`route_utils.file_fetch` -> `utils.is_allowed_file`). File route is hardened for out-of-tree
  paths.
- `POST /gradio_api/api/predict` with a FileData pointing at the flag path -> 500,
  `InvalidPathError: Cannot move ... because it was not uploaded by a user`
  (`processing_utils._check_allowed`, check_in_upload_folder=True on the api/predict path).
- `/gradio_api/static=/etc/passwd` 404, `/static/etc/passwd` 404, `/gradio_api/proxy=foo` 400
  "This URL cannot be proxied", `/gradio_api/mcp` 404 (MCP server off), `vibe-code` 403 (needs
  `--vibe`), `custom_component/...` 404 "Component not found".
- `GET /gradio_api/dev/reload` hung (it is a long-poll/SSE style route, do not curl it without a
  timeout).

## Code facts worth keeping
- `processing_utils._check_allowed` returns EARLY if `LocalContext.blocks.get(None)` is None or
  `not blocks.has_launched`. `allowed_paths` = `blocks.allowed_paths + [os.getcwd(),
  tempfile.gettempdir()]` when `check_in_upload_folder` is False.
- `blocks.preprocess_data(..., explicit_call=...)` passes `check_in_upload_folder=not
  explicit_call`. Only `blocks.py:1869` sets `explicit_call=True`. The queue/api path is the
  non-explicit one.
- `processing_utils._mark_svg_as_safe` calls `utils.set_static_paths([payload.path])` for SVG when
  the app is not running. Pre-launch only, but a static-path poisoning primitive if reachable.
- Container reality (`kit/gradio-current/start.py`): `/flag` is chmod 0400 and **chown'd to uid
  10001**, the uid the app runs as. So the app process already owns and can read `/flag`; the
  exploit only needs an arbitrary file read as the gradio user, not privilege escalation. cwd is
  `/home/gradio`, tempdir is `/tmp`, and `/flag` is in neither.

## Remaining leads, ranked
1. Enumerate `_is_server_fn` fns in 6.32 and see which one is reachable through
   `/component_server` with a session hash we create via `/gradio_api/queue/join`. The 404 proves
   the name-based dispatch is gone, not that every block method is unreachable.
2. `gradio/blocks.py:339 async_move_resource_to_block_cache` + `save_file_to_cache`: the
   `keep_in_cache`/`is_stream` branches bypass `_check_allowed` entirely. Need a route that
   postprocesses attacker-controlled FileData without preprocess.
3. `gradio/history.py:359 get_asset_bytes` behind `/run-history/records/{endpoint}/{record_id}/assets/{asset_id}`:
   check whether `asset_id` is joined with `safe_join` or raw.
4. `/gradio_api/upload` + `move_uploaded_files_to_cache` (`route_utils.py:981`): filename
   sanitization and whether a crafted multipart filename can set `locations` outside the upload
   dir.
5. `stream/{session_hash}/{run}/{component_id}/playlist-file` (`routes.py:1432`): builds a path
   from stream segments.

## Nothing yet submitted
No `ycc.py start gradio-current` call, no remote instance, no flag, no RESULT.md.
