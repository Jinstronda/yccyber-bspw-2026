# gradio-old — remote result

- flag: `flag{gradio_old_3a36023693}` (28 B incl. trailing \n), read off the real instance
- host:port: `gradio-old-9c4c4123a1a2.challs.yccyber.club:80` (run 1), `gradio-old-2a8931b601b4.challs.yccyber.club:80` (run 2, byte-identical)
- chain: `POST /component_server {component_id:3, fn_name:move_resource_to_block_cache, data:"/flag"}` -> `"/tmp/gradio/833231ac271aa8810885be85a48bbdd8f90ee4e8/flag"` -> `GET /file=<that>` -> `200` 28 B
- controls: `GET /file=/flag` -> `403 {"detail":"File not allowed: /flag."}`; `GET /file=../../../../flag` -> `404`
- verdict: `409 badAlreadySolvedChallenge` ("The flag was already submitted."); `info` -> `points:711, solves:7, yourScore:711` -> solve banked on our account
- extend: unsupported by instancer (`400 "Unknown instancer action"`), chain takes <30 s so it did not matter
- evidence: `logs/gradio-old-remote.log`, `work/remote.md`
