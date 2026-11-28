# flowise-current, remote recon (lane 6)

Instance: `http://flowise-current-3b515b51e29a.challs.yccyber.club`
Taken 2026-11-29, instance extended to 15 min via `ycc.py extend`. No writes, no submit.
Raw captures: `work/lane6-remote.json` (unauth), `work/lane6-remote-key.json` (Bearer key).
Probes: `work/lane6_remote_probe.py`, `work/lane6_remote_probe2.py`.

## GET surface, no auth

| route | status | body |
|---|---|---|
| /api/v1/ping | 200 | `pong` |
| /api/v1/version | 200 | `{"version":"3.1.2"}` |
| /api/v1/nodes | 200 | full node schema array (Agent, customMCP, ...) |
| /api/v1/flow-config | 412 | `flowConfigsController.getSingleFlowConfig - id not provided!` (route open, needs `?id=`) |
| /api/v1/chatflows | 403 | `{"message":"Forbidden"}` |
| /api/v1/tools | 403 | `{"message":"Forbidden"}` |
| /api/v1/variables | 403 | `{"message":"Forbidden"}` |
| /api/v1/apikey | 403 | `{"message":"Forbidden"}` |
| /api/v1/custom-mcp-servers | 200 | SPA HTML (route not mounted in this build, catch-all serves index.html) |
| /api/v1/chatflows/apikey/sk-ctf-flowise | 401 | `Unauthorized` |

The brief's key `sk-ctf-flowise` is rejected: 401 on the apikey lookup and no change to any
403. So the kit's pass-through user carries no permissions; RBAC still gates most routes.

Version mismatch: `/api/v1/version` reports **3.1.2**, while the reference tarball in
`work/src314` is 3.1.4. Both were checked for the sink (below), so the conclusion holds either way.

## 3.0.5 customMCP payload replay

`POST /api/v1/node-load-method/customMCP` with the old `listActions` body:

```
400 {"statusCode":400,"success":false,"message":"Workspace ID is required","stack":{}}
```

Same with `x-workspace-id: 1`, `workspace-id: 1`, `x-workspace: 1`, and with the Bearer key.
The request reaches the controller (not 403), then dies in
`getWorkspaceSearchOptionsFromReq` because the pass-through user has no `activeWorkspaceId`.
`POST /api/v1/node-load-method/` (no name) returns 412 name-not-provided, so the route is reachable.

## Is the sink patched?

Yes, at source, in both candidate versions:

- 3.0.5 (`work/src305/fc-dist/.../CustomMCP.js:238`): `Function('return ' + inputString)()`.
- 3.1.4 (`work/src314/comp/package/.../CustomMCP.js`): `parseJsonBody(inputString)`.
- 3.1.2 (npm tarball pulled this session): `parseJsonBody(inputString)`, no `eval`/`new Function`
  in the file. `parseJsonBody` is JSON5 then `JSON.parse`, no code execution.

So the eval sink is gone. The 400 is a separate gate (workspace requirement) that the payload
now hits first. Any RCE path has to get past `activeWorkspaceId` and then find a different sink.

## Loose ends for other lanes

- `/api/v1/nodes` unauth leaks every node's input schema and `loadMethods` shape (`{}` in the list,
  fetched per-node elsewhere). Useful for finding a node whose loader spawns a process.
- `/api/v1/flow-config` is open and needs an `id`; an id leak would matter.
- The 400 gate is the only thing between an unauth caller and `listActions`; a workspace-carrying
  request (valid API key, or an endpoint that takes workspace from the body) reopens the path.
