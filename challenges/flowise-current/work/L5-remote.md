# L5 remote lane: live instance probe (flowise-current)

Instance: `http://flowise-current-d31445eec3be.challs.yccyber.club:80`
Lane start: 2026-11-28 ~12:35Z. Raw JSON: `work/l5-remote.json`, `work/l5-remote2.json`.

## 0. Version is 3.1.2, not 3.1.4

`GET /api/v1/version` -> `{"version":"3.1.2"}`.
`GET /api/v1/settings` -> `{"status":"open source", ...}` (platform open source, not cloud/enterprise).

Consequence: every guard/route assumption taken from the 3.1.4 tree is wrong. I pulled the real
package (`npm pack flowise@3.1.2`, `flowise-components ^3.1.2`) into `/tmp/f312` and diffed the
route guards against the 3.1.4 tree in `work/src314`.

## 1. What the patch actually removes (simulated on the real 3.1.2 index.js)

Applying the kit regex to `flowise@3.1.2 dist/index.js` gives the same 4169-character match as
3.1.4. The removed block is:

- `await initializeJwtCookieMiddleware(this.app, this.identityManager)` (so `_initializePassportMiddleware`
  never runs: no express-session, no `passport.initialize()`, no `passport.session()`, no `jwt` strategy)
- the `this.app.use(async (req,res,next))` gate that runs `verifyToken`, `validateAPIKey`,
  `req.headers['x-request-from'] === 'internal'` and the **`req.user = {...}` API-key assignment**
- `// If the req path does not contain /api/v1 ... next()` bypass

Result: `req.user` is never populated, by any header, cookie, body field or token. Verified in
source: the only assignments to `req.user` left in the whole 3.1.2 dist are
`passport/index.js:415,439` (inside `verifyToken`, which is only mounted on `/admin/queues` and is
unreachable), `workspace.controller.js:126` (switchWorkspace, itself requires `req.user.id` first),
and `IdentityManager.js:434` (Stripe webhook, requires `req.user`).

## 2. `/api/v1/node-load-method/customMCP` — 400 on every variant

The route is **unguarded in 3.1.2** (`routes/node-load-methods/index.js`: `router.post(['/', '/:name'], nodes.getSingleNodeAsyncOptions)`).
3.1.4 added `checkAnyPermission` to it; 3.1.2 did not. So it is reachable unauthenticated, and the
only thing standing between us and the load method is the controller's workspace guard.

| request | status | body |
|---|---|---|
| POST body `{loadMethod:listActions, inputs:{mcpServerConfig:"..."}}` | 400 | `{"message":"Workspace ID is required"}` |
| + `Authorization: Bearer sk-ctf-flowise` | 400 | same |
| + `x-workspace-id: 1` | 400 | same |
| + `x-workspace: 1` | 400 | same |
| + `workspace-id: 1` | 400 | same |
| + body `workspaceId: "1"` | 400 | same |
| + body `searchOptions:{workspaceId:"1"}` | 400 | same |
| empty body `{}` | 400 | same |
| `/node-load-method/nosuchnode` (any node name) | 400 | same |

Cause, from `enterprise/utils/ControllerServiceUtils.js` (3.1.2):

```js
const getWorkspaceSearchOptionsFromReq = (req) => {
    const workspaceId = req.user?.activeWorkspaceId;
    if (!workspaceId) throw new InternalFlowiseError(400, `Workspace ID is required`);
    return { workspaceId: Equal(workspaceId) };
};
```

`getSingleNodeAsyncOptions` calls it **before** it looks at the node name, so the check is not
node-specific and no header or body field can satisfy it. There is no header fallback anywhere in
the 3.1.2 dist (grepped for `headers['x-`): the only two hits are `x-request-from: internal` in the
removed block and in `controllers/documentstore/index.js:206`, both of which still need
`req.user` for org/workspace ids.

**Verdict: the CustomMCP load-method surface is closed on this build. Not bypassable by headers or body.**

## 3. Unauth probes requested by the brief

| probe | status | body / note |
|---|---|---|
| `POST /api/v1/user` `{name,email,password}` | **201** | creates a user row unauthenticated; returns `{user:{id,...}, tempToken:null}`. Repeatable. |
| `POST /api/v1/account/register` | **201** (first call), 400 later | creates user + organization + workspace + organizationUser (role owner). Second call: `"You can only have one organization"` |
| `POST /api/v1/export-import/import` | 403 | `{"message":"Forbidden"}` (checkAnyPermission, RBAC format) |
| `POST /api/v1/attachments/x/y` | 500 | `Invalid chatflowId format - must be a valid UUID`; with a UUID it needs a real chatflow row with fullFileUpload |
| `GET /api/v1/verify/apikey/sk-ctf-flowise` | 401 | key does not exist in this DB |
| `GET /api/v1/verify/apikey/` | 412 | `apikey not provided` |
| `GET /api/v1/flow-config?id=` | 412 | `id not provided` |
| `GET /api/v1/flow-config?id=1` | 412 | `id not provided` (reads `req.params.id`; the route is `GET /` so it can never be satisfied) |

`sk-ctf-flowise` is not seeded in the instance DB. The `Authorization: Bearer sk-...` header has no
reader at all on this build (the api-key branch was removed with the block), so the key is a decoy
for every route.

## 4. Can we get a `req.user`? (register -> login -> cookie)

No.

- `POST /api/v1/account/register` succeeds and creates org/workspace/user, but returns no token.
- `POST /api/v1/account/login` `{user:{email, credential}}` -> `accountService.login` returns
  `{user, workspaceDetails}` only. No JWT, no Set-Cookie (the cookie is minted by the removed
  `initializeJwtCookieMiddleware`).
- `POST /api/v1/workspace/switch` `{userId, workspaceId}` -> 401 `Unauthorized: User not found`;
  the handler reads `req.user.id` first (`workspace.controller.js:100`).
- `POST /api/v1/organization` -> 400 `Invalid User Id` (needs an existing user id + req.user).
- `POST /api/v1/workspace` -> 403 (RBAC).

## 5. Other unguarded routes probed (all dead ends, kept as negative controls)

| route | status | why it dies |
|---|---|---|
| `POST /api/v1/node-custom-function` | 403 | checkAnyPermission; the vm2 `executeCustomFunction` sink is behind RBAC |
| `POST /api/v1/prediction/<uuid>` | 500 | `Chatflow ... not found`; DB is fresh, no chatflows exist |
| `POST /api/v1/vector/upsert/<uuid>` | 500 | `Chatflow ... not found` |
| `POST /api/v1/text-to-speech/generate` `{text,chatflowId}` | 200 SSE | `Chatflow ... not found in the database!` |
| `POST /api/v1/openai-realtime/<uuid>` | 500 | `executeAgentTool - Chatflow ... not found` |
| `GET /api/v1/validation/<uuid>` | 500 | `flow not found` |
| `POST /api/v1/document-store/refresh/<uuid>` + `x-request-from: internal` | 412 | `organizationId not provided!` (needs `req.user.activeOrganizationId`) |
| `POST /api/v1/document-store/upsert/<uuid>` + `x-request-from: internal` | 412 | same |
| `POST /api/v1/leads` | **200** | creates a lead row unauthenticated (DB write, no code path) |
| `POST /api/v1/node-config` | 500 | `flowNode.data.inputParams is not iterable` (needs a node object, no sink) |
| `GET /api/v1/stats` | 412 | `id not provided` |
| `GET /api/v1/public-chatflows/` | 412 | `id not provided` |
| `DELETE /api/v1/files/` | 403 | RBAC |
| `GET /api/v1/loginmethod` | 403 | RBAC |
| `GET /api/v1/pricing` | 200 | static JSON |
| `POST /api/v1/mcp-endpoint/...`, `/api/v1/node-configs`, `/api/v1/auth/login`, `/api/v1/chatflows-uploads/...` | 200 HTML | route not mounted in 3.1.2 (falls through to the SPA catch-all) |

## 6. Structural conclusion

- The 3.1.2 build has **no `child_process` usage at all** (`grep -rn "child_process|execSync|spawn"` over
  the whole dist returns nothing). The only code-exec sink in this product is the flowise-components
  `vm2` `executeJavaScriptCode`, reachable from a CustomFunction node, a CustomTool, or a load
  method. Every entry point to it is either RBAC-guarded (`node-custom-function`, `chatflows`,
  `tools`) or workspace-guarded (`node-load-method`), and both guards need `req.user`.
- Every unguarded sink that would run a flow (`prediction`, `vector/upsert`, `text-to-speech`,
  `openai-realtime`, `validation`) needs a **pre-existing chatflow row**, and the DB has none. The
  two routes that could create one (`POST /api/v1/chatflows`, `POST /api/v1/export-import/import`)
  are RBAC-guarded.
- The unauth writes that do work (`POST /api/v1/user`, `POST /api/v1/account/register`,
  `POST /api/v1/leads`) create rows but hand back no session, and no route accepts a user id or
  token as proof of identity.

So on the remote instance the removed-auth patch alone does not yield RCE. An additional primitive
is required: a way to set `req.user` (or a workspace id inside a controller), a way to create a
chatflow row unauthenticated, or a memory/injection bug in a route that parses a body before the
workspace check. Lanes L1 (runtime), L2 (req.user) and L4 (write paths) are the ones that could
supply it; I replay anything they mark ready.

## 7. Extra dead ends closed this lane (live + source)

- **`POST /api/v1/nvidia-nim/*` (handoff 3 hypothesis 1)**: `pull-image` and `get-image` ->
  500 `NVIDIA NIM is not installed.`; `start-container` -> 400 `nimRelaxMemConstraints must be 0 or 1`
  (validation before install). The dependency (`flowise-nim-container-manager@1.0.11`, unpacked to
  `/tmp/nim111`) talks to a podman HTTP socket, it does not build a shell string from the body.
  Dead on this image.
- **`convertToValidJSONString` break-out (handoff 3 hypothesis 3)**: `parseJsonBody` is the only
  thing it calls, and `parseJsonBody` in 3.1.2 and 3.1.4 is byte-identical JSON5/JSON.parse with
  cleanup regexes and **no `eval`, no `new Function`**. There is no break-out there, in either
  version. The only caller is `CustomMCP.js:150`, which is behind the workspace gate anyway.
- **`POST /api/v1/vector/internal-upsert/:id`** (unguarded): `utils/upsertVector.js` resolves the
  chatflow from the DB by `req.params.id` and then does
  `if (workspaceId !== req.user?.activeWorkspaceId) throw UNAUTHORIZED`. Even the "internal"
  variant needs `req.user`. Dead.
- **`POST /api/v1/prediction/:id`** -> `predictions.buildChatflow` -> `validateFlowAPIKey(req, chatflow)`:
  the only unauthenticated case is a chatflow whose `apikey` column is empty, which still needs a
  `chat_flow` row. No unguarded route inserts one.
- **3.1.4-only routes** (`custom-mcp-servers`, `mcp-endpoint`, `mcp-server`, `webhook`,
  `webhook-listener`) do not exist on this build; `/api/v1/mcp-endpoint/...` falls through to the
  SPA (200 HTML).

## 8. Lane coordination

Polled `work/L1-runtime.md`, `work/L2-requser.md`, `work/L4-write-paths.md` every 2 minutes.
Status at time of writing: none of the three files existed yet; polling continues. Update appended below as they appear.
