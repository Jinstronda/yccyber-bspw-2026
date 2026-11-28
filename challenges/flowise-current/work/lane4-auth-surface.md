# Lane 4: auth and route surface (Flowise 3.1.4)

## What the patch does
Regex in `kit/flowise-current/Dockerfile` matched the real `dist/index.js` in a local node
test: 4169 chars replaced, spanning `initializeJwtCookieMiddleware` plus the whole API-key gate,
swapped for `this.app.use((req,res,next)=>next())`. `validateAPIKey` and
`initializeJwtCookieMiddleware` references drop to 0.

Side effect nobody planned: `req.user` is never set. Every `checkPermission` /
`checkAnyPermission` route returns 403. So `sk-ctf-flowise` is inert, and
`node-load-method`, `node-custom-function`, `tools`, `custom-mcp-servers`, `chatflows`,
`variables`, `document-store/store` are all 403. That kills HANDOFF hypotheses 1 and 2 as written.

## Reachable with no auth and no req.user
- `POST /api/v1/user` -> createUser, no permission guard. DB write.
- `POST /api/v1/account/register` -> user + org + workspace.
- `POST /api/v1/attachments/:chatflowId/:chatId` -> file write on disk.
- `POST /api/v1/feedback`, `PATCH /api/v1/upsert-history` -> DB writes.
- `GET /api/v1/fetch-links?url=` -> SSRF.
- `GET /api/v1/nodes`, `/node-icon`, `/version`, `/ping`, `/settings` -> read.
- `GET /api/v1/get-upload-file` -> needs an existing chatflow UUID.

## Blocked (need req.user, so 403/404)
`prediction`, `vector/upsert`, `internal-prediction`, `flow-config` (404 workspace),
`chatflows`, `variables`, `document-store/upsert|refresh`, `chatflows-uploads`, `mcp/:id` POST.

## Discriminator to run first
`GET /api/v1/chatflows`: 401 "Unauthorized Access" = patch failed, key `sk-ctf-flowise` opens
everything (then use node-custom-function). 403 Forbidden = patch applied, need a req.user-free
sink. Verdict: UNTESTED.
