# opencode-current (OpenCode 1.19.6, web, 425 pts) - SOLVED

Flag: `flag{opencode_current_eece3b711b}` (accepted, resubmit 409, yourScore 425).

Bug: the 1.19.6 Effect HttpApi rewrite left the legacy V1 `SessionApi` mounted at
`/session` next to `/api`, and `POST /session/:id/shell` runs the `bash` tool with no model
call. Auth middleware is a no-op because `start.sh` never sets `OPENCODE_SERVER_PASSWORD`.

PoC: `challenges/opencode-current/payloads/exploit.py <url> /readflag`. Live proof in
`challenges/opencode-current/evidence/verify-run.log`.
