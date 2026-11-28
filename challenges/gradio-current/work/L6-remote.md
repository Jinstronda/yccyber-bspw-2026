# L6 — remote recon against the live gradio-current instance

Instance (only lane allowed to touch it). No flag was submitted.

```
host   : gradio-current-1178479e470d.challs.yccyber.club:80  (title "Gradio")
status : running, timeLeft 492102 ms at last check (extended 4x, kept alive)
raw    : work/lane6/instance.json, work/lane6/extend1.json, work/lane6/extend2.json
logs   : work/lane6/probe*.log, work/lane6/config.json, work/lane6/openapi.json
```

All probes were `curl -m 5`, read-only, one request per path, no brute force.

## 1. Config ground truth (`GET /config`, 200, 10507 B)

| field | value |
|---|---|
| version | **6.32.0** |
| mode | `interface` |
| api_prefix | `/gradio_api` |
| protocol | `sse_v3` |
| dev_mode / vibe_mode | `false` / `false` |
| analytics_enabled | `false` |
| run_history | `true` |
| mcp_server | `false` |
| enable_queue | `true` |
| `allowed_paths` | **absent** (no app-declared allowed path) |
| `blocked_paths` | **absent** |
| `max_file_size` | `null` → **no upload size cap** |
| auth_required / space_id | absent / null (no auth gate at all) |
| root | `http://gradio-current-1178479e470d.challs.yccyber.club` |

Components (14): markdown 3, row 4/8/12, column 5/6/11, **textbox 1 `text`**, **textbox 2 `output` (non-interactive)**, button 9 `Clear`, button 10 `Submit`, button 13 `Flag`, forms 7/14.

Dependencies (6):

| id | targets | inputs → outputs | api_name | visibility | backend_fn | queue |
|---|---|---|---|---|---|---|
| 0 | 10.click, 1.submit | [1] → [2] | `echo` | public | yes | yes |
| 1 | 9.click | [] → [1,2] | `js_fn` | private | no (js) | no |
| 2 | 9.click | [] → [6] | `js_fn_1` | private | no (js) | no |
| 3 | 13.click | [] → [13] | `lambda` | undocumented | yes | no |
| 4 | 13.click | [1,2] → [13] | `Flag` | undocumented | yes | no |
| 5 | 9.click | [] → [13] | `reset` | undocumented | yes | no |

**Correction to a tempting read:** deps 3/4/5 are *not* author-added. They are stock `gr.Interface`
flagging internals (`lambda` sets the button to "Saving...", `Flag` is the `CSVLogger` callback,
`reset` puts the label back). The live app is exactly the kit `app.py`. The `Flag` endpoint is a
server-side **write** (CSV under the flagging dir), never a read of `/flag`. Its 0.8 s duration is
constant and reproducible; it returns `{"value":"Flag","interactive":true}` for any input.

`GET /gradio_api/info` exposes one public endpoint only: `POST /gradio_api/call/v2/echo`
(`text: string` → `string`). `GET /gradio_api/version` → 404.

`GET /openapi.json` (200, 40956 B, saved) lists 79 route paths, including the fresh 6.32 ones:
`/gradio_api/run-history/*`, `/gradio_api/deep_link`, `/gradio_api/svelte/{path}`,
`/gradio_api/stream/...`, `/gradio_api/process_recording`, `/gradio_api/upload_progress`,
`/gradio_api/undo-vibe-edit`, `/gradio_api/vibe-*`.

## 2. Primitive probe matrix (exact status + body)

### `/gradio_api/file=` (and deprecated `/gradio_api/file/{path}`)
| request | status | body |
|---|---|---|
| `file=/flag` | 403 | `{"detail":"File not allowed: /flag."}` |
| `file=%2fflag` | 403 | same |
| `file=//flag` | 403 | `File not allowed: /flag.` |
| `file=/FLAG` | 403 | `File not allowed: /FLAG.` |
| `file=/flag` + `Range: bytes=0-10` | 403 | same (Range branch is after the check) |
| `file=/etc/passwd` | 403 | `File not allowed: /etc/passwd.` |
| `file=/proc/self/root/flag` | 403 | `File not allowed: /proc/self/root/flag.` |
| `file=../../flag` (`--path-as-is`) | 404 | `{"detail":"Not Found"}` |
| `file=<uploaddir>/../../flag` | 403 | `File not allowed: /tmp/flag.` |
| `file=<uploaddir>/../../../flag` | 403 | `File not allowed: /flag.` |
| `file=/app/app.py`, `/app/Dockerfile`, `/app/entrypoint.sh` | 403 | `File not allowed: ...` |
| `file=/home/gradio/app.py` | 403 | `File not allowed: ...` |
| `file=/home/gradio` (dir) | 403 | `File not allowed: ...` |
| `file=/tmp/gradio/nonexist` | 403 | `File not allowed: ...` |
| `file=<uploaddir>/probe.txt` (control) | **200** | `hello` |

### `/upload`
| request | status | body |
|---|---|---|
| `-F files=@probe.txt` | 200 | `["/tmp/gradio/34b1c806e2284808af6e4766884e25bf2e11b47c84f570440e842edcd0c9f26e/probe.txt"]` |
| filename `../../../home/gradio/p.txt` | 200 | `[".../34b1c806.../p.txt"]` (basename only) |

Upload dir is stable across requests: `/tmp/gradio/<app_id-hash>/`. Filename traversal is killed by
`Path(f.filename).name` + `strip_invalid_filename_characters` + `safe_join` (`route_utils.py:1662-1691`).

### `custom_component`
| request | status | body |
|---|---|---|
| `/custom_component/1/main/frontend/Index.svelte` | 422 | `environment` must be `client` or `server` |
| `/custom_component/1/client/frontend/Index.svelte` | 404 | `{"detail":"Component not found."}` |
| `/custom_component/0/client/...` | 404 | `Component not found.` |
| `/custom_component/<textbox class_id>/client/frontend/Index.svelte` | 404 | `{"detail":"Not Found"}` |
| `/custom_component/<class_id>/server/python/..%2f..%2f..%2f..%2f..%2fflag` | 404 | `Not Found` |
| `/custom_component/1/main/..%2f..%2f..%2fflag/x` | 404 | `Not Found` |

`{id}` is the **`component_class_id` sha**, not the numeric id (numeric ids give `Component not found.`).
With the real class id the handler is reached and returns the *route-level* `Not Found`, i.e. the
second `routes_safe_join` resolved to a path that does not exist. Every `%2F` payload decodes to more
path segments, so Starlette stops matching the 4-segment route and answers the default `Not Found`
before the handler runs. Unencoded `..` is rejected by the first `safe_join` (`Component not found.`).
Route is unusable on this app.

### `component_server`
| request | status | body |
|---|---|---|
| `GET /gradio_api/component_server` | 405 | `Method Not Allowed` |
| `POST {"session_hash":"abc","component_id":1,"fn_name":"move_resource_to_block_cache","data":"/flag"}` | 404 | `{"detail":"Function not found."}` |

No `@server` function exists on any builtin component, so the registry lookup fails first. Patched,
as the brief said.

### `mcp`, `static`, `assets`, `svelte`, `proxy`
| request | status | body |
|---|---|---|
| `/gradio_api/mcp`, `/gradio_api/mcp/` | 404 | `Not Found` (mcp_server false) |
| `/gradio_api/static=/etc/passwd` | 404 | `Not Found` |
| `/static/../../../../../../flag` (`--path-as-is`) | 404 | `Not Found` |
| `/assets/../../../../../../flag` (`--path-as-is`) | 404 | `Not Found` |
| `/gradio_api/svelte/x.js` | 404 | `Not Found` |
| `/gradio_api/svelte/../../../../../../flag` | 404 | `Not Found` |

### other live routes (all harmless, no file read)
| request | status | body |
|---|---|---|
| `/gradio_api/token` | 200 | `{"token":null,"user":null}` |
| `/gradio_api/user` | 200 | `null` |
| `/gradio_api/heartbeat/abc` | 200 | SSE `data: ALIVE` (holds the connection, times out at -m 5) |
| `/pwa_icon/192`, `/pwa_icon/<traversal>` | 404 | `Not Found` (no favicon_path set) |
| `/monitoring` | 200 | `See console for monitoring URL.` (dashboard key unknown) |
| `/gradio_api/deep_link?session_hash=abc` | 200 | `"LZyXLRdgH2M"` (wrote `<uploaddir>/deep_links/LZyXLRdgH2M/state.json`) |
| `/gradio_api/api/lambda` | 200 | `{"value":"Saving...","interactive":false}` |
| `/gradio_api/api/reset` | 200 | `{"value":"Flag","interactive":true}` |
| `/gradio_api/api/Flag` | 200 | `{"value":"Flag","interactive":true}`, duration 0.8016 s |
| `/gradio_api/process_recording` | requires multipart `video` part (400 otherwise) |

## 3. What this recon changes for the solve lanes

1. **The read set is not "cwd subtree".** `/app/app.py`, `/home/gradio/app.py`, `/flag`,
   `/etc/passwd` all answer `403 File not allowed`. `file_fetch` (`route_utils.py:1557-1600`) allows
   only `blocks.allowed_paths` (empty here) + `_StaticFiles.all_paths` (empty) + `created_paths`,
   which is `[app.uploaded_file_dir, get_cache_folder()]`. So `/file=` can only ever serve what we
   ourselves upload, plus whatever lands in the examples cache. Any plan that assumes
   `/gradio_api/file=/home/gradio/...` works is dead.
2. **There is no copy primitive in this app.** The server-side copy helpers
   (`save_file_to_cache`, `async_move_resource_to_block_cache`, `move_uploaded_files_to_cache`) are
   only reachable from a File/Image/Audio/Video component's preprocess or postprocess. This app has
   two Textboxes, so none of them run, and `component_server` cannot invoke them.
   `save_file_to_cache` has no HTTP caller at all (`processing_utils.py:273`, callers are
   `image_utils.py`, `components/{video,gallery,annotated_image}.py`, `blocks.py:364/404`).
3. **`custom_component` cannot be reached with a traversal payload** (two stacked `safe_join`, and
   `%2F` breaks route matching). `Path(path).read_text()` in it is dead code for us.
4. **Curl normalizes `..`.** The first traversal probes were misleading (`/home/gradio/../flag`
   became `/home/flag`). Re-run with `--path-as-is`; the server's `os.path.abspath` normalizes
   again before `is_allowed_file`, so the 403 is genuine.
5. `max_file_size` is null and there is no auth, so `/upload` accepts unbounded bodies. Do not use
   that against the shared instance.

## 4. Remaining leads, ranked (for whoever owns the solve)

1. `deep_link` write path: it writes attacker-independent JSON into
   `<uploaddir>/deep_links/<hash>/state.json`, and `load_deep_link` reads
   `<deep_links>/<deep_link>/state.json` back into the served config. `DEEP_LINK_PATTERN` is
   `[A-Za-z0-9_-]{1,128}`, and the source comment at `routes.py:626-635` explains why the base is
   `deep_links` and not the upload dir. If a way exists to make that `state.json` a symlink or to
   place one with a chosen hash, this becomes the read. Worth the most source time.
2. `run_history` is on (`run_history: true`) and the routes are mounted, but every one needs an HF
   token (`history.TokenDep`) and the container has no outbound Hub identity. Low value offline.
3. `/gradio_api/proxy=` is mounted (HEAD+GET, `login_check`) and `/gradio_api/file=<url>` goes
   through `secure_url_stream_response` (safehttpx, public-IP pinned). Both are SSRF-shaped but
   neither reaches `/flag`.
4. `/monitoring/{key}` mounts a whole second gradio dashboard app on a correct `analytics_key`
   guess. 32-byte key, not guessable; note only.

No flag was read and none was submitted. Instance left running and extended; final `timeLeft`
recorded in `work/lane6/` JSON.
