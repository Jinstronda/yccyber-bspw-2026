# opencode-old — shared brief (coordinator)

Root: /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026
Challenge dir: challenges/opencode-old  (kit/, work/, payloads/, evidence/)

## Target
opencode-ai@1.18.21 from npm, `opencode serve --port 4096 --hostname 0.0.0.0` inside
node:22-trixie-slim, uid 10001 opencode, /flag root 0400, /readflag setuid root.
Win = run /readflag. File read alone is not enough.

## Kit facts (already read)
- kit/opencode-old/Dockerfile: npm install --omit=optional -g opencode-ai@1.18.21, /readflag 4755, entrypoint /ctf/start.sh
- start.sh: writes /flag, chmod 400, exec su-exec opencode:opencode /usr/local/bin/opencode serve --port 4096 --hostname 0.0.0.0
- NO mock provider in the kit. Treat "mock provider" as unverified; check the live container for configured providers/auth.
- Image `ctf-opencode-old` is being built by the coordinator (linux/amd64, emulated). If it is missing, wait for it; do NOT build a second copy.

## Local run (port assigned per lane, never reuse another lane's port)
docker run -d --rm --platform linux/amd64 --name <lane> -p 127.0.0.1:<port>:4096 \
  -e CHALLENGE_FLAG='flag{LOCAL_OPENCODE_OLD}' --cap-drop ALL --cap-add CHOWN --cap-add SETUID --cap-add SETGID ctf-opencode-old
Ports: laneA-upgrade 17861, laneB-toolpath 17862, kit 17863. Researcher uses no port.

## Lead hypothesis (verify against source, do not assume)
GHSA-632h-h47v-g4x4: /global/upgrade installed a downloaded release archive after only a
content-type check, so a tar served as text/plain (or a body with a spoofed content-type) was
still installed. If the body/URL is attacker controlled we install our own archive: a package
whose launcher/entrypoint executes /readflag (or phones home over HTTP with its output).
Determine from the 1.18.21 source: exact route, method, auth, request shape, archive layout,
extraction path, and whether the installed artifact is then executed (and how).

## Second hypothesis
Server-side tool execution: POST /session, POST /session/:id/message, /session/:id/command,
/config patch (plugin/command/MCP/LSP spawn), /tui, /file. Any route that spawns a process
with attacker-controlled command or path = RCE. Auth may be absent on 127.0.0.1-style routes.

## Rules
- Every claim needs a file on disk: curl transcript, response body, log line.
- Evidence under challenges/opencode-old/evidence/<lane>/. Final payloads in payloads/.
- Do not kill containers you did not start. Do not stop other lanes' containers.
- Remote: only one yccyber instance can be up event-wide. `python3 scripts/ycc.py start opencode-old`
  may fail while another subswarm holds it: retry after 30-60 s, never fight it.
