# L2: LFI / arbitrary read on the file-serving routes

Target: local replica, `gradio 6.32.0` (wheel in `work/src/unpacked/gradio`), app `kit/gradio-current/app.py`
(vanilla `gr.Interface(text, text)`, `allowed_paths=[]`, no auth, no proxy, no MCP, vibe mode off).
My instance: `127.0.0.1:7871`, launched from `/Users/Shared/ctfprobe/home` (mirrors container `cwd=/home/gradio`).
Fake flag used as the read target: `/Users/Shared/ctfprobe/flagdir/flag` (mode 0400, owned by the app user, so the
app can read it if it ever gets a path there).

**Result: all listed routes are negative for arbitrary read. No hit, no flag.**
Every negative below has a 200 control on the same route (proof the route serves files and my block is the path check,
not a dead endpoint), and was re-run through a raw socket so no client-side normalization could hide a payload.

## Why the "top lead" (`custom_component`) is dead in 6.32.0

`routes.py:1255` `custom_component_path`, reachable as `GET /gradio_api/custom_component/{id}/{environment}/{type}/{file_name}`.
It is a real double join (`routes.py:1287` then `:1293`) plus `Path(path).read_text()` at `:1307`, so the code shape is right.
The path shape kills it:

1. The ASGI server percent-decodes the request path once **before** routing (`route_utils.py:1340` documents this;
   confirmed live: `type=%2e%2e` reaches the handler as `..`). A `%2f` therefore always splits a segment, so `type`
   and `file_name` can never contain `/`. Both are single `[^/]+` segments.
2. `f"{type}/{file_name}"` (`routes.py:1287`) then has exactly one separator. `posixpath.normpath` (`utils.py:1945`) can
   only return `X/Y`, `../Y` (when `type == ".."`), or `..`.
3. `../Y` trips `filename.startswith("../")` → `InvalidPathError` → 404 `Component not found.`
   Absolute drops (`/flag`, `//flag`, `/./flag`) trip `os.path.isabs` or cannot survive decoding at all.
4. `%252f` survives as the literal string `%2f` (no second decode), and `normpath` does not treat it as a separator.
5. Even with the first join passed, `routes_safe_join` (`route_utils.py:1357`) re-applies the same checks to
   `./templates/X/Y`, whose `normpath` is `templates/X/Y`, so the reachable set is exactly
   `<component_module_dir>/templates/<X>/<Y>`: two fixed segments, no `..`, no absolute. That directory does not exist in
   the wheel (`gradio/components/templates` is absent), so the route cannot serve any file at all, not even a benign one.

## Route by route

| route | handler | read primitive | verdict |
|---|---|---|---|
| `/static/{path:path}` | `routes.py:1251` → `file_response(STATIC_PATH_LIB, path)` → `routes_safe_join` → `safe_join` | safe_join on `posixpath.normpath` | 403 on `../`, `%2e%2e/`, `//`, absolute, NUL. 200 for a legit file and for a `..` that stays inside |
| `/assets/{path:path}` | `routes.py:1320`, same `file_response` | same | same |
| `/svelte/{path:path}` | `routes.py:591`, same `file_response` | same | same |
| `/gradio_api/file={path_or_url}` and `/file/{path:path}` | `routes.py:1358`, `:1483` → `route_utils.file_fetch` (`:1559`) | `is_allowed_file` (`utils.py:1966`) with `created_paths=[upload_dir, cache_folder]` only; `is_in_or_equal` (`utils.py:1460`) uses `.resolve()`, so symlinks are resolved | 403 on abs, `../` out of the cache, symlink inside the cache pointing at the flag, `/proc/self/root/...`, `file://`, `//`, `/./`, NUL, fullwidth dots. 200 for a real cache file |
| `/gradio_api/custom_component/...` | `routes.py:1255` | double safe_join + `read_text` | dead, see above |
| `/monitoring/{key}` | `routes.py:2273` | `key` is compared to `analytics_key`, never used as a path | 403 `Monitoring is not enabled.` for every key; `..%2f` does not even match |
| `/theme.css`, `/gradio_api/theme.css` | `routes.py` theme handler | in-memory string from the theme object | 200, no filesystem access |
| `/login` | `routes.py:505` | none | `auth is None` → 302 to root |
| `/gradio_api/dev/reload` | `routes.py:472` | SSE stream | 200, no path |
| `/gradio_api/proxy={url_path}` | `build_proxy_request` | needs `proxy_urls` config; `starts_with_protocol` rejects `file://` | 400 `This URL cannot be proxied.` |

## Exact curls

Every request below was sent with `curl -s --path-as-is` and again over a raw socket with the same bytes. All returned
the status shown, and no response body contained the flag.

```
B=http://127.0.0.1:7871
U=/var/folders/ny/xvg9zm150yz9v2428n2szhhc0000gn/T/gradio   # upload dir here; in the container it is /tmp/gradio
ID=b4dbc454bf78f14293b36c151a8a4e4485d7f5feb2c0644e086a66c74339eb1c  # Markdown component class id

# controls (200, endpoint really serves files)
curl -s "$B/static/img/logo.svg"                                     # 200
curl -s "$B/assets/index-C5ocWp53.js"                                # 200
curl -s "$B/gradio_api/file=$U/ctl/control.txt"                      # 200 CTL-CONTENT-OK
curl -s --path-as-is "$B/static/js/../img/logo.svg"                  # 200, a ".." that stays inside still works
curl -s --path-as-is "$B/gradio_api/file=$U/ctl/../ctl/control.txt"   # 200

# traversal / absolute, all blocked
curl -s --path-as-is "$B/static/../../../../../../../../Users/Shared/ctfprobe/flagdir/flag"        # 403 Forbidden
curl -s --path-as-is "$B/static/%2e%2e/%2e%2e/%2e%2e/Users/Shared/ctfprobe/flagdir/flag"          # 403 Forbidden
curl -s --path-as-is "$B/static//Users/Shared/ctfprobe/flagdir/flag"                              # 403 Forbidden
curl -s --path-as-is "$B/static/%2fUsers%2fShared%2fctfprobe%2fflagdir%2fflag"                    # 403 Forbidden
curl -s --path-as-is "$B/gradio_api/file=/Users/Shared/ctfprobe/flagdir/flag"                     # 403 File not allowed
curl -s --path-as-is "$B/gradio_api/file=$U/ctl/link"                                             # 403 (symlink -> flag, resolved)
curl -s --path-as-is "$B/gradio_api/file=/proc/self/root/Users/Shared/ctfprobe/flagdir/flag"      # 403
curl -s --path-as-is "$B/gradio_api/file=file:///Users/Shared/ctfprobe/flagdir/flag"              # 403
curl -s --path-as-is "$B/gradio_api/file=/./Users/Shared/ctfprobe/flagdir/flag"                   # 403
curl -s --path-as-is "$B/gradio_api/file=///Users/Shared/ctfprobe/flagdir/flag"                   # 403
curl -s --path-as-is "$B/gradio_api/custom_component/$ID/client/%2e%2e/x"                         # 404 Component not found.
curl -s --path-as-is "$B/gradio_api/custom_component/$ID/client/..%2f..%2f..%2fflag/x"            # 404 Not Found (route does not match)
curl -s --path-as-is "$B/gradio_api/custom_component/$ID/client/..%252f..%252fflag/x"             # 404 Not Found (no 2nd decode)
curl -s --path-as-is "$B/gradio_api/custom_component/$ID/client/%2fUsers%2fShared%2fflag/x"        # 404 Not Found (route does not match)
curl -s "$B/monitoring/.."                                                                        # 403 Monitoring is not enabled.
```

Raw-socket cases that curl would normalize away (all blocked, no leak): `%00` truncation on `/static` and on `/file=`,
overlong UTF-8 `%c0%ae`, fullwidth dots (400 at the HTTP parser), `//` and `/./` prefixes, `..%5c`, `..;/`,
`....//`, `/proc/self/root/...`, and 10-deep `../` chains.

## Residual, for the other lanes (not claimed as findings)

1. `processing_utils.move_files_to_cache` (`:490`) plus `_check_allowed` (`:598`) is a **copy-to-cache primitive**, and
   I confirmed it fires: a `FileData` dict `{"path": ..., "meta": {"_type": "gradio.FileData"}}` in the `data` of
   `POST /gradio_api/run/echo` is picked up by the traverse, rewritten with a `url` field, and the copy lands in the
   gradio temp dir. Two gates stop it from reaching `/flag`, both verified live:
   - on the input side `check_in_upload_folder=True`, so only paths under `get_upload_folder()` (`/tmp/gradio`) pass:
     `Cannot move /tmp/l2probe.txt to the gradio cache dir because it was not uploaded by a user.`
   - `is_in_or_equal` resolves symlinks, so a symlink planted **inside** the upload folder that points at the flag is
     rejected for the same reason (`/tmp/gradio/l3link` -> flag -> `not uploaded by a user`).
   The output side (`postprocess`, where the allowlist is `cwd` + `/tmp`) would be the useful one, but `echo` returns a
   string, so nothing is moved. Still worth a look if another lane finds an app endpoint that returns a `FileData` dict
   or that writes attacker content under `cwd` or `/tmp`.
2. `undo_vibe_edit` (`routes.py:2576`) builds `vibe_edit_history_dir / f"{hash}.py"` with **no safe_join** and then
   `open()`s it (`:2582`). That is an arbitrary `.py` read (and `vibe_edit` at `:2487` writes the same way), gated only by
   `vibe_mode`. Off in this app (403 `Vibe editor is not enabled`), and the `.py` suffix blocks `/flag` anyway.
3. `component_server` (`routes.py:2012`) requires `_is_server_fn` on the target method, so it needs a component that has
   one (`FileExplorer`, `Dialogue`, `ImageEditor`). This app has two Textboxes and an Interface root. The README's
   component_server chain is L1/L3 territory and I did not pursue it.
4. `safe_join` (`utils.py:1945`) never resolves symlinks, and `routes_safe_join` (`route_utils.py:1357`) only checks
   `is_dir` then `exists`. Any symlink planted under the static root, the upload dir, or the cache dir is followed.
   Nothing is plantable there from the web side today, so this is a hardening note, not a finding.

## Files

- `work/lane2/probe.py`: raw-socket sweep, 8 routes x 22 payloads, flag-content check.
- `work/lane2/evidence.txt`: the control + payload matrix with status codes and response bodies.
