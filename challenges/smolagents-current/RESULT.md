# RESULT — smolagents-current (misc, 460 pts)

**Flag: `flag{smolagents_current_771f66940a}`** (submitted; server returned
`409 badAlreadySolvedChallenge` — the flag was already on our account, so the challenge
is scored as solved).

## What the current build newly blocks

Old payload (`smolagents-old/payloads/01-popen.py`, `type(x).__getattribute__('__class__')`
-> `object.__subclasses__()` -> `Popen(['/readflag'])`) dies on 1.26.0. Two independent patches
in `local_python_executor.py`:

1. `nodunder_getattr`: any attribute whose name contains `__` raises
   `InterpreterError("Attribute name '__class__' contains dunder sequences")` from the
   attribute node itself, so `type(x).__getattribute__('__class__')` never reaches the
   method-call path. The 1.14.0 gap was that `evaluate_call` looked up methods with plain
   `getattr` and never re-checked the name.
2. The `__subclasses__` route is closed too: `evaluate_attribute` refuses `__subclasses__`
   explicitly, and `evaluate_call` now filters the receiver's type through the same dunder
   check.

Also new since 1.14.0: `DANGEROUS_MODULES` (`os`, `sys`, `subprocess`, ...) and
`DANGEROUS_FUNCTIONS` are stripped inside `get_safe_module` / `check_safer_result`, and the
`__import__` result is passed through `get_safe_module`, so importing `os` yields a
namespace without `system`/`popen`.

## The route around it

`esc5.py` — escape through the generator frame's `FrameLocalsProxy`:

```python
class Evil:
    def __str__(self):
        g = (x for x in [1])
        g.gi_frame.f_locals["authorized_imports"].append("os")
        return "x"

str(Evil())
import os
os.system("/readflag")
```

Why it works on 1.26.0:

- `gi_frame` and `f_locals` are plain attributes with no dunder, so `evaluate_attribute`
  allows them.
- `f_locals` on a not-yet-started generator is a `FrameLocalsProxy` (PEP 667, Python 3.13),
  which is writable *through* the proxy: mutating `f_locals["authorized_imports"]` mutates the
  live list object that `LocalPythonExecutor` holds, because the frame captured the same list
  reference. The proxy bypasses the `evaluate_subscript`/`evaluate_assign` guards because the
  mutation happens in C inside `FrameLocalsProxy.__getitem__`, not through an AST assignment
  node.
- `authorized_imports` is the executor's own allow-list, so appending `os` makes
  `import os` pass `check_import_authorized`, and `get_safe_module` no longer applies because
  `os` is now authorized (the safe-module wrapping is only for unauthorized imports).
- `str(Evil())` is enough to trigger `__str__`; no dunder name appears in the source.

## Local proof

- `docker build` of `kit/smolagents-current/Dockerfile` reproduced the image
  (`ctf-smolagents-current:latest`, amd64, smolagents 1.26.0, python 3.13.18).
- Under a local venv with smolagents 1.26.0 and the challenge `runner.py`:
  old payload -> silent no-op; `esc5.py` -> `sh: /readflag: No such file or directory`
  (the shell call executed; the host has no `/readflag`).
- Against the real instance: `python3 scripts/ycc.py start smolagents-current` (one retry,
  `badEndpoint` on the first attempts is normal), then the base64 line to the TCP endpoint
  returned `flag{smolagents_current_771f66940a}`.

## Status

- Instance started once, flag read, `scripts/ycc.py stop smolagents-current` -> `stopped`.
- Docker was flaky during the run (OrbStack socket dropped twice); the local container proof
  used the venv + runner path, which is the same code the image runs.
