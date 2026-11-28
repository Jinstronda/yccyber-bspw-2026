# Lane 3: tools / custom-function / prediction eval sinks (3.1.4)

## Sinks (flowise-components 3.1.4)
- `dist/src/utils.js:1575` `executeJavaScriptCode`. E2B branch needs `E2B_APIKEY` (unset). Otherwise `dist/src/utils.js:1734-1736`: `new vm2.NodeVM({sandbox, eval:false, wasm:false, require:{builtin:mocked, external:deps}})` then `vm.run("module.exports = async function(){" + code + "}()")`. vm2 3.11.2.
- Callers: `nodes/utilities/CustomFunction/CustomFunction.js:120` (`init`, also `run`), `nodes/tools/CustomTool/core.js:63` (`this.code`), `nodes/tools/ChatflowTool/ChatflowTool.js:285`, `nodes/tools/OpenAPIToolkit/core.js:162`, `sequentialagents/CustomFunction`, `Condition`, `IfElseFunction`.
- Direct sink: `POST /api/v1/node-custom-function` -> `controllers/nodes/index.js:81` -> `services/nodes:132` -> `utils/executeCustomNodeFunction.js:32` -> customFunction `init`. No DB write needed.

## Reachability
`dist/index.js` patch removes the whole JWT/api-key block, so `req.user` is always undefined, and `enterprise/rbac/PermissionCheck.js` fails closed (403).

| Route | Gate | Unauth |
|---|---|---|
| POST /api/v1/node-custom-function | checkAnyPermission | 403 |
| POST /api/v1/tools | checkPermission(tools:create) | 403 |
| POST /api/v1/node-load-method | checkAnyPermission | 403 |
| POST /api/v1/chatflows | checkAnyPermission | 403 |
| POST /api/v1/prediction/:id | none | open, but needs a chatflow row |

`createPrediction` -> `getChatflowById` (uuid) -> `utilBuildChatflow` -> node `init`/`run`. CustomFunction executes during build with no input.

No unauth route inserts a ChatFlow. Chain: no create, no execute. Lane 3 dead.
