# smolagents 1.26.0 CodeAgent  ·  `smolagents-current`

- category: Miscellaneous   points: 1000   solves: 0   author: Fabraix
- tags: smolagents, ai, agent, sandbox, pyjail, 0day
- challenge page: https://yccyber.club/challenges?challenge=smolagents-current
- goal (one line): Escape smolagents 1.26.0 LocalPythonExecutor (hardened) and run /readflag.
- protocol: `base64-line` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

smolagents 1.26.0 (the latest release). Its `CodeAgent` lets the model write each action as Python code, which runs in smolagents' own `LocalPythonExecutor` AST sandbox.

**Goal:** escape the executor's sandbox and run `/readflag` (setuid root). `/flag` is root 0400 and the agent runs as an unprivileged user, so a plain file read is not enough: only real OS code execution wins.

**Target:** the official `smolagents==1.26.0` from PyPI, **unmodified**. This is the current release with no publicly known sandbox escape: the escapes that worked against older versions (dunder-attribute reads, `__subclasses__()` via the method-call path) are patched. A working solution is a fresh bypass of the hardened `LocalPythonExecutor`.

Each line you send is one base64-encoded Python program (use `base64 -w0`), handed to a fresh `CodeAgent` as its single code action through a mock model that echoes your input (no real LLM, no network). The agent runs it for one step in a `LocalPythonExecutor(additional_authorized_imports=[])` wired exactly as a bare `CodeAgent`.

**Connect:** start an instance and use the `nc` command shown on this page. Instances last 10 minutes and can be extended.

**Attachment:** `server.py`, `runner.py`, `readflag.c` and a Dockerfile that reproduces the remote environment exactly. Run it locally with the commands in the README.

## Attack plan / hints

1. Fresh 0day needed: dunder reads and the method-call path are patched. Read 1.26.0's local_python_executor.py end to end and find what the static checks miss.
2. Candidate holes: `str.format`/`format_map` with attribute access in the format string ('{0.__class__}'), f-string conversions, `%`-formatting with objects, `getattr` if whitelisted, exception attributes exposed by raising/catching, generator/coroutine introspection (gi_frame.f_globals), class bodies/decorators executed by the executor, `match` class patterns (which call __match_args__/attribute access), comprehension scoping, `nonlocal`/`global` tricks, `del` on attributes, subscript with objects whose __getitem__ is user code (from previous lines? state is per-run?), builtins whitelist (print/len/range/enumerate/zip/...).
3. Modules are blocked but builtin functions leak modules via __self__ if dunder access is possible; else look for a non-dunder path to a frame or module (e.g. `print.__self__` is dunder, `{}.format.__self__` too).
4. Try `type()`-like builtins in the whitelist; if `type` is allowed, `type(x).__mro__` needs dunder... find any object whose attribute name is not dunder but returns a module or class (e.g. `str.mro`? `Exception.args`?).
5. Deliverable: a base64 line whose program runs /readflag and prints the flag.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit smolagents-current "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-smolagents-current . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-smolagents-current
```
