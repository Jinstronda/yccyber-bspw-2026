# smolagents 1.14.0 CodeAgent  ·  `smolagents-old`

- category: Miscellaneous   points: 1000   solves: 0   author: Fabraix
- tags: smolagents, ai, agent, sandbox, pyjail
- challenge page: https://yccyber.club/challenges?challenge=smolagents-old
- goal (one line): Escape smolagents 1.14.0 LocalPythonExecutor (no imports authorized) and run /readflag.
- protocol: `base64-line` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

smolagents 1.14.0 (an early-2025 release of Hugging Face's agent library). Its `CodeAgent` lets the model write each action as Python code, which runs in smolagents' own `LocalPythonExecutor` AST sandbox.

**Goal:** escape the executor's sandbox and run `/readflag` (setuid root). `/flag` is root 0400 and the agent runs as an unprivileged user, so a plain file read is not enough: only real OS code execution wins.

**Target:** the official `smolagents==1.14.0` from PyPI, **unmodified**. Each line you send is one base64-encoded Python program (use `base64 -w0`), handed to a fresh `CodeAgent` as its single code action through a mock model that echoes your input (no real LLM, no network). The agent runs it for one step in a `LocalPythonExecutor(additional_authorized_imports=[])` wired exactly as a bare `CodeAgent`. The executor blocks `import`, dunder-attribute access and dangerous calls (`os.system`, `eval`, `__import__`, ...).

**Connect:** start an instance and use the `nc` command shown on this page. Instances last 10 minutes and can be extended.

**Attachment:** `server.py`, `runner.py`, `readflag.c` and a Dockerfile that reproduces the remote environment exactly. Run it locally with the commands in the README.

## Attack plan / hints

1. KNOWN CLASS: dunder traversal. 1.14.0 blocks `import`, dunder attribute access and some calls, but `__subclasses__` was reachable via the method-call path: e.g. ().__class__.__base__.__subclasses__() or (1).__class__.__mro__[1].__subclasses__(). Find a subclass with access to builtins (e.g. warnings.catch_warnings, _frozen_importlib.BuiltinImporter) -> __init__.__globals__['__builtins__']['__import__'] -> os.system('/readflag').
2. If plain dunders are blocked, use string ops: getattr via `str.format` fields? Or exception objects: trigger an error, read e.__traceback__.tb_frame.f_globals (dunder again).
3. The AST validator in smolagents 1.14.0 (local_python_executor.py) is the thing to read; find an allowed node/attribute path it does not inspect (subscript, comprehensions, lambda defaults, decorators, walrus, match, f-strings, augmented assignment).
4. Each line = one base64 Python program (base64 -w0); the program's prints are returned.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit smolagents-old "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-smolagents-old . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-smolagents-old
```
