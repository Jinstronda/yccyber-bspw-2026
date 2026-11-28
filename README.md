# yccyber "Break Something People Want" — 2026-11-28

Live CTF, 10:00–18:00 UTC. Account and team are the HomoDeus org.

| field | value |
|---|---|
| site | https://yccyber.club |
| registered user / team | `homodeus` |
| email on account | joao@homodeus.co |
| token | `scripts/.token` (Bearer, `authorization` header) |
| auth form | `authorization: Bearer $(cat scripts/.token)` |

**Read `SUBMIT_HERE.md` first — it holds the single team token every agent must submit with.**

`scripts/ycc.py` wraps everything: `list`, `info`, `status`, `start`, `stop`, `extend`,
`http`, `post`, `send`, `submit`. Tokens never leave this folder except in requests.

## Live state
Score and place are in `LEDGER.md`; flags are banked in `FLAGS.md`.

## Repo layout
- `challenges/<id>/` — kit, README (author notes), `payloads/`, `work/`, `RESULT.md`
- `briefs/` — one attack brief per challenge
- `data/` — challenge scrape, index, endpoints
- `logs/` — build logs

## Rules of the event
No cross-team collaboration; disclose novel bugs to the vendor (open-source projects) to stay
eligible for the best-vulnerability prize. Instances last 10 minutes, extendable.
