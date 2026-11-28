# flowise-current: handoff 4 (unauth RCE entry found, vm2 primitive is Node-26-only)

Status: **no flag**. Real progress: an unauthenticated code-execution entry is confirmed
live, and the reason the "proven" vm2 primitive does not fire on the target is now
identified exactly, with a reproduction on the same Node version the image ships.

## 1. What is confirmed against the live instance

`POST /api/v1/agentflowv2-generator/generate` with

```json
{"question":"x","selectedChatModel":{"name":"customFunction","inputs":{"javascriptFunction":"<js>"}}}
```

runs `<js>` on the server with no auth and no RBAC. The route has no permission
middleware, and it calls `init(config.componentNodes[config.selectedChatModel.name], '', options)`
with attacker-controlled `nodeData`, so naming the node `customFunction` reaches
`executeJavaScriptCode()` and a vm2 `NodeVM`.

Proof it is our code running (not a stub):
- `await new Promise(r=>setTimeout(r,12000)); return 'slept'` -> response after 13.29 s.
- Same with `class E extends Error {}`, an async generator, and a recursive `so(d)` present ->
  each still ~9.3 s, so all of those constructs compile and run in the sandbox.
- The request returns HTTP 200 `{"error":"Failed to validate response format","rawResponse":{...}}`
  because the generator expects an agentflow JSON back. That is downstream of our code, so
  the return value is never visible; any exfil must be a side effect (see section 5).

Fixed server overhead per request is ~1.3 s (measured).

## 2. Exact reason the "proven" primitive fails on the target

`work/vm2test/asyncgen2.js` (the async-generator + `i.return({then(r){f();r();}})` +
binary-search `so(d)` overflow) depends on the sandbox `await` **resolving with the
thrown error as a value** when `f()` throws inside the thenable's `then`.

- Node **26.8.2** (this Mac's default node): resolves with the error ->
  `e.constructor.constructor('return process')()` works. Verbatim payload: 6/6 escapes in
  41-211 ms (`work/vm2test/t_verbatim.js`).
- Node **20.20.2**, the runtime of the deployed image (read from the image config blob,
  `flowiseai/flowise@sha256:3922767a...`, env `NODE_VERSION=20.20.2`, `USER node`,
  app at `/usr/local/lib/node_modules/flowise`): the same payload **rejects** instead of
  resolving, and the error that comes back is the sandbox's own
  `The iterator does not provide a 'throw' method.` when the iterator lacks `throw`
  (`work/vm2test/t_node20.js` -> `REJECTED:boom:host=Error`).

Live behaviour matches Node 20, not Node 26. Confirmed with the branch encoded in a delay
(`work/flowise-current/work/x_enc.py`): the live server takes the REJECTED path (10.04 s),
so `doCatch` never returns a host error as a value and the binary search never yields a
host-realm `RangeError`.

Give the iterator a full `next`/`throw`/`return` protocol and the rejection goes away, but
the binary search then only ever sees sandbox `RangeError/RangeError`; no escape.

So: the primitive in `asyncgen2.js` is Node-26-only. It is not a Flowise config problem.
The deployed config is byte-for-byte what was tested (`console:'inherit'`, `eval:false`,
`wasm:false`, `fixAsync:true`, `timeout`, builtin list `['assert','buffer','crypto','events',
'path','querystring','timers','url','zlib']`, external `['axios','node-fetch']`,
`nodeVMOptions` merged from `nodeData.nodeVMOptions` but only when `nodeData.inputs` is set,
which the generator path does not do).

## 3. What was tried and does not work on Node 20 (all local, exact config)

`work/vm2test/t_battery.js`, `t_hosterr.js`, `t_enum.js`, all run with
`/tmp/n20/node-v20.20.2-darwin-arm64/bin/node`:

- `require('crypto').constructor.constructor('return process')()` -> blocked, vm2
  `eval:false` gives a host Function but `Code generation from strings disallowed for this context`.
- Host builtins throwing (`path.join({})`, `createHash('nope')`, `createCipheriv`,
  `assert.ok(false)`, `Buffer.from('x','nope')`, `zlib.deflateSync(1)`,
  `timers.setTimeout(1,'nope')`) both directly and inside the thenable: every error is
  **wrapped** by vm2; `e.constructor.constructor('return process')()` throws the
  "code generation disallowed" sandbox error. No host object crosses.
- `Symbol.for('nodejs.util.inspect.custom')`, `Error.prepareStackTrace` with a `Proxy`
  `name.toString`, deep-object `console.log` overflow, proxy `apply` traps: no escape.
- Enumeration of every property of `globalThis` and of every allowed builtin module plus
  their `prototype`s, looking for any object whose `constructor.constructor` is a host
  Function: result `[]`, none.
- `require('events').once()` with no args throws a host `TypeError` that **escapes vm2 and
  kills the host process** (`node:events:1033` stack, process died). That is a DoS, and on
  the target it would take the instance down, so it was deliberately not fired live.
  Note it as a crash primitive, not a flag path.

## 4. Files added this run (all uncommitted, no repo git state changed)

- `challenges/flowise-current/work/x_verbatim.py` - verbatim `asyncgen2` payload over the
  unauth route, prints the full response.
- `challenges/flowise-current/work/x_timing.py` - fail-slow/succeed-fast breakout probe.
- `challenges/flowise-current/work/x_ctrl.py` - 12 s sleep control, measures fixed overhead.
- `challenges/flowise-current/work/x_bisect.py` - per-construct execution bisect
  (`plain`, `classE`, `asyncgen`, `so`, `doCatch`); `doCatch` is the construct that stops
  execution early, which is what led to the Node 20 finding.
- `challenges/flowise-current/work/x_enc.py` - branch-encoded-in-delay test of the
  doCatch return path on the live server.
- `challenges/flowise-current/work/x_rce.py` - full payload with a 60x retry loop plus two
  side-effect exfil channels (public ChatFlow row, `zzf.txt` in the served UI build dir).
- `challenges/flowise-current/work/x_rce_diag.py`, `x_agentflow_init_rce.py` - earlier
  versions of the same, superseded by `x_rce.py`.
- `challenges/flowise-current/work/payload_body.js` - the payload body shared by the above.
- `challenges/flowise-current/work/vm2test/t_verbatim.js`, `t_node20.js`, `t_battery.js`,
  `t_hosterr.js`, `t_enum.js`, `t_docatch.js`, `t_loop.js`, `t_rate.js`, `t_bisect.js`,
  `t_body.js`, `t_findhost.js` - the local testbed matrix.
- `/tmp/n20/node-v20.20.2-darwin-arm64/bin/node` - Node 20.20.2 for reproducing the image
  runtime. Re-download with
  `curl -sL https://nodejs.org/dist/v20.20.2/node-v20.20.2-darwin-arm64.tar.gz | tar xz -C /tmp/n20`.

Nothing was committed or pushed. `scripts/ycc.py start flowise-current` was used to get the
endpoint; the instance was left running (no `stop` was issued before the deadline).

## 5. Where to go next (ranked, none of it started)

1. **Find a vm2 3.11.2 primitive that works on Node 20.** This is now the only blocker.
   The sandbox config is hostile (eval off, wasm off, only 9 builtins, no `process`), and
   the classic routes are all wrapped. Worth 30-60 minutes of reading
   `node_modules/vm2/lib/{bridge,transformer,setup-sandbox}.js` in `work/vm2test/` for a
   place where a host function is called with a host `this` that a sandbox proxy can
   reach. Test each candidate on Node 20 with the exact config before touching the live
   host. Note that `t_hosterr.js` shows the `events` path throws a real host `TypeError`
   with a host stack; something in the bridge is reachable there, it just has not been
   turned into a `Function` yet. That thread is the most promising.
2. **If a Node-20 escape is found**, the exfil channels are already built and verified for
   shape in `x_rce.py`: (a) `AppDataSource` from `getRunningExpressApp()` is reachable from
   `process.mainModule` once you have it, so insert a `ChatFlow` row with
   `isPublic:true` and `flowData` = JSON report, then read it back with the unauth
   `GET /api/v1/public-chatflows/:id`; (b) `getNodeModulesPackagePath('flowise-ui')` gives
   the static dir, so writing `zzf.txt` there is served at `/zzf.txt`. Both are
   unauthenticated reads, no cleanup needed beyond deleting the row.
3. Do not fire the `events.once()` crash live. It kills the container and the instance
   restart costs the whole boot window.

## 6. Blocker summary in one line

The unauth RCE entry works and runs our JavaScript, but every vm2 3.11.2 escape available
needs a host-realm error to cross into sandbox code, and on Node 20.20.2 (the image
runtime) the async-generator primitive that does that on Node 26 instead rejects, so the
binary search only ever sees sandbox errors. Need a Node-20-compatible primitive.
