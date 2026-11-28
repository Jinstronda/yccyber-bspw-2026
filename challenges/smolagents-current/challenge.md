# smolagents 1.26.0 CodeAgent

id: `smolagents-current`  category: `misc`  points: 1000  solves: 0
author: Fabraix  tags: smolagents, ai, agent, sandbox, pyjail, 0day

## Description

smolagents 1.26.0 (the latest release). Its `CodeAgent` lets the model write each action as Python code, which runs in smolagents' own `LocalPythonExecutor` AST sandbox.

**Goal:** escape the executor's sandbox and run `/readflag` (setuid root). `/flag` is root 0400 and the agent runs as an unprivileged user, so a plain file read is not enough: only real OS code execution wins.

**Target:** the official `smolagents==1.26.0` from PyPI, **unmodified**. This is the current release with no publicly known sandbox escape: the escapes that worked against older versions (dunder-attribute reads, `__subclasses__()` via the method-call path) are patched. A working solution is a fresh bypass of the hardened `LocalPythonExecutor`.

Each line you send is one base64-encoded Python program (use `base64 -w0`), handed to a fresh `CodeAgent` as its single code action through a mock model that echoes your input (no real LLM, no network). The agent runs it for one step in a `LocalPythonExecutor(additional_authorized_imports=[])` wired exactly as a bare `CodeAgent`.

**Connect:** start an instance and use the `nc` command shown on this page. Instances last 10 minutes and can be extended.

**Attachment:** `server.py`, `runner.py`, `readflag.c` and a Dockerfile that reproduces the remote environment exactly. Run it locally with the commands in the README.

## Files
- smolagents-current-kit.tar.gz (3595b) -> attachments/smolagents-current/smolagents-current-kit.tar.gz
