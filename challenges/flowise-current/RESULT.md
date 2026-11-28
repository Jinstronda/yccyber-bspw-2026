# flowise-current: RESULT (no flag yet)

Flag: **not obtained**.

## What is new (lane A, authorization)

Unauthenticated arbitrary JavaScript execution in the Flowise process, with a return channel,
on a stock 3.1.4 image. No JWT, no API key, no chatflow needed.

```
POST /api/v1/agentflowv2-generator/generate
{"question":"x","selectedChatModel":{"name":"customFunction","inputs":{"javascriptFunction":"<js>"}}}
```

The route has no RBAC middleware. `generateAgentflowv2` resolves
`config.selectedChatModel.name` out of the whole component pool and calls
`nodeClass.init(selectedChatModel, '', options)`. Pointing that at the utilities
`customFunction` node feeds `inputs.javascriptFunction` into `executeJavaScriptCode`
(vm2 3.11.2). The node's return value is echoed back to the client through
`data.label` in the JSON response, so sandbox output is readable.

Live proof against `flowise-current-8370047ad5fa.challs.yccyber.club`, 2026-11-28:

```
200 {"nodes":[{"id":"pwn_1","type":"agentFlow",...,"data":{"label":"NOBREAK",
    "name":"customFunction","version":3,...}}]}
```

`label` is our code's return value.

## Auth facts (settles the JWT lane)

The Dockerfile regex that strips the `/api/v1` guard matches 3.1.4 exactly
(`initializeJwtCookieMiddleware` + guard, 4169 chars, dist/index.js lines 193-264). After the
rewrite index.js has 0 references to `initializeJwtCookieMiddleware`, 0 to `validateAPIKey`,
and no `session()` mount. So:

- invalid, expired, empty or `alg:none` tokens are all equivalent: nothing verifies them.
- the advertised `sk-ctf-flowise` key is decorative and never sets `req.user`.
- `req.user` is always undefined, so `checkAnyPermission` 403s every RBAC route
  (`node-custom-function`, `node-load-method`, `POST /chatflows`, export/import, ...).
- `req.session` does not exist, so workspace switch and the auth routes cannot mint identity.

## Blocker

vm2: no `fs`, no `child_process`, `eval:false`. Escaping needs a host-realm error to reach
sandbox code; on this remote every overflow and cross-realm error comes back as a sandbox-realm
error, so `e.constructor.constructor('return process')()` resolves to the restricted sandbox
Function. The HANDOFF-2 async-generator payload returns `NOBREAK` here (9 requests). It works
locally about 1 run in 8.

## Next

Feed any working sandbox escape into `payload2.js` in `work/laneA/`, or use a node whose `init`
spawns a process (`CustomMCP` / `npx`) or reads a file (container runs `USER root`, so `/flag`
is readable as root). Detail and full route table: `work/laneA/RESULT.md`.
