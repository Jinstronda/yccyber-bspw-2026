# opencode-current — shared brief (coordinator)

Root: `/Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026`
Challenge dir: `challenges/opencode-current` (kit/, work/, payloads/, evidence/)

## Win condition
Execute `/readflag` (setuid root, prints /flag) inside the container as uid 10001.
File read of /flag is impossible (root 0400). **The only accepted proof is the `/readflag` stdout.**

## Target
`opencode-ai@1.19.6` from npm, `opencode serve --port 4096 --hostname 0.0.0.0` in node:22-trixie-slim.
Kit: `kit/opencode-current/{Dockerfile,start.sh,readflag.c}`. No auth env var is set in start.sh.

## What we already know (verified, do not re-derive)
- The npm package is a **Bun-compiled binary** (`opencode-ai@1.19.6.tgz` = 3 KB wrapper; real code in
  optional dep `opencode-linux-x64@1.19.6`, fetched by postinstall.mjs). There is no TS in the npm pkg.
- Upstream source for tag `v1.19.6` is unpacked at `work/src/` (repo moved to `anomalyco/opencode`).
  Read it there; the npm binary may lag the tag slightly, so confirm with `strings` on the binary.
- **The old 1.18.21 win is dead.** `POST /session/{id}/shell {"agent":"build","command":"..."}` (that is how
  `opencode-old` was solved) no longer exists. 1.19.6 replaced the REST API with an Effect HttpApi under `/api/*`.
- Live route inventory from `work/src/packages/protocol/src/groups/`:
  `/api/agent`, `/api/command`, `/api/credential`, `/api/event`, `/api/fs/{find,list,read/*}`,
  `/api/health`, `/api/integration`, `/api/location`, `/api/model`, `/api/permission/{request,saved}`,
  `/api/provider`, `/api/pty` (+`/:ptyID`, `/:ptyID/connect-token`, `/:ptyID/connect` WS),
  `/api/question/request`, `/api/reference`, `/api/session` (+`/:id/{prompt,message,agent,model,compact,
  context,history,event,interrupt,permission,question,revert/*,wait}`), `/api/skill`.
  Global routes still exist at `/global/upgrade` (`packages/opencode/src/server/routes/instance/httpapi/groups/global.ts`).
- **Prime candidate (unverified):** `POST /api/pty` payload `Pty.CreateInput` =
  `{command?, args?, cwd?, title?, env?}` (`packages/schema/src/pty.ts:40`). A command-exec primitive with no
  model in the loop. Output is streamed over `GET /api/pty/:ptyID/connect` (WebSocket, needs a single-use
  ticket from `POST /api/pty/:ptyID/connect-token`). Fallback if WS is awkward: run
  `{"command":"sh","args":["-c","/readflag >/tmp/o 2>&1"]}` then `GET /api/fs/read/tmp/o`.
- Location query is a deepObject: `?location[directory]=/` (default may already be `/`).
- The agent/model is described as a **mocked provider** (no keys, no egress). In 1.18.21 there was in fact
  no mock; do not assume one exists until a lane proves it via `/api/provider` or `/model`.

## Local image (shared — do NOT rebuild)
`ctf-opencode-current` is being built by the coordinator from `kit/opencode-current/` (linux/amd64).
If `docker images | grep opencode-current` is empty, poll every 30 s (emulated build, several minutes).

Run your own container, your own port, never reuse another lane's:
```bash
docker run -d --rm --platform linux/amd64 --name oc-<lane> -p 127.0.0.1:<PORT>:4096 \
  -e CHALLENGE_FLAG='flag{LOCAL_OPENCODE_CURRENT}' \
  --cap-drop ALL --cap-add CHOWN --cap-add SETUID --cap-add SETGID ctf-opencode-current
```
Ports: lane1-pty 17870, lane2-prompt 17871, lane3-audit (no port), lane4-upgrade 17872,
lane5-remote (no local port), lane6-binary 17873.

Negative control (proves RCE, not file read): `/readflag` output is the flag; `cat /flag` must be
`Permission denied` and `id` must show `uid=10001(opencode)`.

## Remote
`python3 ../../scripts/ycc.py start opencode-current` — ONE instance event-wide. Only lane5 starts it.
`ycc.py http opencode-current /api/health`, `ycc.py submit opencode-current 'flag{...}'`.

## Rules
- Every claim needs an artifact on disk under `evidence/<lane>/` (curl -v transcript, response body, log).
- Final payloads in `payloads/`. Report to `evidence/<lane>/RESULT.md`, <=40 lines, with the exact request.
- Do not kill containers you did not start. Do not fight another lane for a port or the remote slot.
- No em dashes in any file you write.
