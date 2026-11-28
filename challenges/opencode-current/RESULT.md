# opencode-current (1.19.6) - SOLVED

`flag{opencode_current_eece3b711b}` - accepted, `badAlreadySolvedChallenge` on resubmit
(the flag is already on our scoreboard, `yourScore: 425` in `/v2/challs`).

## What changed since opencode-old

1.18.21 exposed `/session/:id/shell` as a plain REST route. The 1.19.6 rewrite moved
everything onto an Effect `HttpApi` under `/api` and dropped the old router's shell
endpoint from the public schema. That is the path the old write-up says was patched.

The V1 `SessionApi` was not removed. It is still built in
`packages/opencode/src/server/routes/instance/httpapi/groups/session.ts` with
`const root = "/session"` and `shell: ${root}/:sessionID/shell`, and still mounted on the
server next to `/api`. Nothing in the new auth layer covers it.

## Auth is a no-op

`packages/opencode/src/server/routes/instance/httpapi/middleware/authorization.ts` calls
`ServerAuth.required(config)`. `kit/opencode-current/start.sh` never sets
`OPENCODE_SERVER_PASSWORD`, so `required` is false and the middleware falls straight
through to `next`. Every route on the box, `/api` and `/session` alike, is unauthenticated.

## The surviving route

`POST /session/:sessionID/shell` with

```json
{"command":"/readflag","agent":"build","model":{"providerID":"opencode","modelID":"hy4-flash-free"}}
```

runs the `bash` tool directly. The tool part comes back in the response with the command
output in `parts[].state.output`. No provider call is made before the command runs, so the
container's lack of egress does not matter.

## Live verification (2026-11-28, fresh remote instance)

```
$ ./scripts/withinst.py opencode-current bash -c 'python3 challenges/opencode-current/payloads/exploit.py http://$HOST:$PORT /readflag'
INSTANCE opencode-current-a82b77310261.challs.yccyber.club:80
[*] /global/health -> 200 {'healthy': True, 'version': '1.19.6'}
[*] POST /api/session -> 200
[*] POST /session/ses_ddddf1382ffeyedjBMrRDEmhJJ/shell -> 200
[+] bash (completed): flag{opencode_current_eece3b711b}
```

Transcript: `evidence/verify-run.log`. Original response body: `evidence/shell-response.json`.

## The /global/upgrade and served-archive route is dead (measured, not assumed)

`evidence/upgrade-probe.log` on a fresh instance:

| probe | result |
|---|---|
| `{"target":"../../etc/passwd"}` | 400 `Expected a semantic version at ["target"]` |
| `{"target":"1.19.6; /readflag"}` | 400 `Expected a semantic version` |
| JSON body with `content-type: text/plain` | 415 `Unsupported content-type: text/plain` |
| `{"target":"1.19.7"}` (valid semver) | hangs past 40 s, no response (no registry egress) |

Source confirms the shape: `groups/global.ts` wraps `target` in a `Schema.makeFilter` that
rejects anything `semver.valid` rejects, and `handlers/global.ts` passes it to
`installation.upgrade(method, target)`. `installation/index.ts` maps method `npm` to
`run(["npm","install","-g","opencode-ai@"+target])`. The target is never a URL or a file
path, so there is no archive to serve and no way to point the installer at our host.
Method `curl` would fetch a fixed install script with `VERSION` in the env, and it is not
the method in this image anyway (`npm list -g`). Combined with no DNS in the container,
the upgrade surface cannot be turned into command execution.

## Routes that are dead, and why

- `POST /api/pty` (the obvious arbitrary-command primitive: `Pty.CreateInput` has no
  command allowlist) 500s on every input. The server log shows
  `TypeError: undefined is not an object (evaluating 'M.symbols')` inside `Pty.create`:
  the PTY native module is not wired in the compiled 1.19.6 binary. Dead for everyone.
- `POST /api/session/:id/prompt` reaches the model runner but dies with
  `SessionRunnerModel.UnsupportedApiError: Unsupported API for opencode/hy4-flash-free:
  native`, and the container has no DNS. The model path cannot run an agent turn.
- `GET /api/fs/read/*` is unauthenticated and reads any file the `opencode` user can read
  (`/etc/passwd`, `/proc/1/cmdline`, the server log). `/flag` is `0400 root`, so the file
  API alone stops at `EACCES`. It was still useful: reading
  `/home/opencode/.local/share/opencode/log/opencode.log` through it is how the PTY and
  model errors above were diagnosed.
- `Pty.create` and `fs` are the only command/file primitives on `/api`; the `fs` group is
  read-only (`read`, `list`, `find`), so there is no write-then-execute path.

## Reproduction

```
python3 scripts/ycc.py start opencode-current
python3 challenges/opencode-current/payloads/exploit.py http://<host> /readflag
python3 scripts/ycc.py submit opencode-current 'flag{opencode_current_eece3b711b}'
python3 scripts/ycc.py stop opencode-current
```

Raw response kept in `evidence/shell-response.json`, live rerun in
`evidence/verify-run.log`, server log in `evidence/server-log.txt`.

## Fix

Mount the V1 `SessionApi` behind the same authorization middleware as `/api`, or delete it.
Setting `OPENCODE_SERVER_PASSWORD` in the image would also close the whole surface, but the
real bug is the unauthenticated shell route.
