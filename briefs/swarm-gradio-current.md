# SWARM BRIEF — gradio-current (1000 pts, 0 solves)

Workdir: `/Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026`
Read `SUBMIT_HERE.md` first. Instance lease: `challenges/gradio-current/work/INSTANCE.txt`
(reuse a live host <10 min old; only the starter stops it; retry `badEndpoint` every 60s).

## Established (do not re-derive — see `challenges/gradio-current/work/NOTES.md`)
- Gradio 6.32.0. **`start.py` chowns `/flag` to uid 10001, the uid the app runs as** → any
  arbitrary read *as the app user* wins. No privesc needed.
- Dead: `POST /gradio_api/component_server` + `move_resource_to_block_cache` (404 "Function not
  found"), `/gradio_api/file=` out-of-tree (403 File not allowed), api/predict with a FileData
  (`InvalidPathError: not uploaded by a user`), MCP (404), vibe editor (403), proxy (hf.space
  only), `/static=` and `/assets/` traversal (404).

## Lanes (3 agents, one each)
**A — make the file "uploaded by a user".** The api/predict path only trusts paths it moved into
the cache itself. Find a way to register `/flag` in that cache: a filename with `../` in the
upload route, a chunked/`upload` endpoint that accepts a server path, `_upload_and_move`,
`save_file_to_cache` with an attacker-controlled `Path`, or a symlink dropped via any write
primitive. Then the FileData check passes.

**B — the surviving read route.** Enumerate the full Gradio 6.32.0 route table from the installed
package (`work/.venv/lib/python3*/site-packages/gradio/routes.py`) and find any handler that opens
a caller-influenced path without the "uploaded by user" check: `/file=`, `/static=`, `/assets/`,
`/theme.css`, `/custom_css`, `/api/`, `/queue/*`, `/monitor`, `/heartbeat`, `/login`, `/logout`,
`/info`, `/config`, plus the `allowed_paths`/`blocked_paths` resolution and the
`Component.server_fns` surface. Read the code, do not guess.

**C — component_server / block-cache by another name.** The old `move_resource_to_block_cache`
dispatch is gone, but other `server_fns` may still be callable: enumerate every `api_name` and
`server_fn` in the app's own `app.py` + the library, and every `/component_server` `fn_name` that
still exists. Any fn that takes a path, a URL, or a component id whose value is a path.

## Rules
No `docker build`, no `docker pull`. Use the existing `challenges/gradio-current/work/.venv`
(gradio 6.32.0 already installed) for local reads of the source; a local server is optional and
only if it fits in RAM. Submit only via `ycc.py submit gradio-current '<flag>'`, then `FLAGS.md`
+ `RESULT.md`.
