# BRIEF — flowise-old (shared context for all lanes)

Root: /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/flowise-old
Read first: `README.md`, `challenge.md`, `kit/flowise-old/Dockerfile`, `kit/flowise-old/start.sh`,
`work/evidence.txt` (prior verified repro), `payloads/flowise-old-rce.py`.

## Target
Flowise 3.0.5 (official image pinned by digest), API auth middleware replaced with pass-through.
`/flag` is root:0400. `/readflag` is setuid root and prints it. Goal: run `/readflag` via
unauthenticated RCE and get the bytes out. Port 3000 inside the container.

## Sink (verified already)
`POST /api/v1/node-load-method/customMCP` with
`{"loadMethod":"listActions","inputs":{"mcpServerConfig":"<JS expression>"}}`.
The server evaluates the string with `Function('return '+s)()` in the main realm (CVE-2025-59528
class). The HTTP response is always
`[{"label":"No Available Actions","name":"error","description":"No available actions, ..."}]`
regardless of execution, so output must be exfiltrated, not read from the response.

## Exfil (verified already)
The expression writes `execSync('/readflag')` output into the statically served UI build dir:
`/usr/local/lib/node_modules/flowise/node_modules/flowise-ui/build/<name>.txt`,
then `GET /<name>.txt` returns it. Use a random `<name>` so a stale file cannot fake a pass.
Unknown paths return the SPA `index.html` (200), so a real pass must NOT contain `<!DOCTYPE html>`.

## Hard rules for lanes
- Docker: ALWAYS `--platform linux/amd64`. Image `ctf-flowise-old:latest` is already built; do not
  rebuild it (4.7GB) unless a lane is explicitly told to.
- Never touch containers you did not create (`flowise-local`, `brave_lichterman`, `luaold`, ...).
- Each lane uses its OWN container name and its OWN host port (assigned in your task). Remove your
  container when done: `docker rm -f <name>`.
- Boot takes ~90s. Poll `curl -s localhost:PORT/api/v1/ping` until it answers `pong`.
- Do not start a remote ycc instance (`ycc.py start`): the event allows ONE instance at a time and
  the coordinator owns that slot.
- Read-only outside your own container/work files. No edits to `payloads/` or `README.md` except
  where your task says so.

## Output contract (every lane)
Write your findings to the exact file named in your task, as markdown, with: exact commands run,
raw output blocks (not paraphrase), pass/fail per check, and a one-line VERDICT. Then reply with
<=60 words: verdict, file path, and the single most important raw evidence line.
