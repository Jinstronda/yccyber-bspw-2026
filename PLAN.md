# PLAN — win on points (written 2026-11-28T13:1xZ)

We hold 15/32, 5,870 pts, place 10. 17 open. Scoreboard API is closed
(`/api/v1|v2/scoreboard*` all 404), so the gap to 1st is unknown; we plan on
points-per-hour, not on chasing a number we cannot see.

## Decision rule
ROI = points x P(win) / (RAM-hours + wall-clock). Everything below is ranked by
that, using what we already proved this session, not by category prestige.

## Tier S — PARKED 13:5xZ: vm2 3.11.2 on Node 20 is a dead end (see challenges/flowise-current/work/HANDOFF-2.md; every builtin, sandbox object and error path tested on the exact config)
| # | challenge | pts | sol | what we hold | what is missing |
|---|---|---|---|---|---|
| 1 | flowise-current | 799 | 5 | vm2 3.11.2 async-generator breakout **reproduced** against the exact 3.1.4 NodeVM config (`challenges/flowise-current/work/vm2test/`) | one authenticated flow carrying a Custom Function node + `POST /api/v1/prediction/:id` |

## Tier S+ — 0 solves, live primitive already in hand
| # | challenge | pts | sol | what we hold | what is missing |
|---|---|---|---|---|---|
| 2 | litellm-current | 1000 | 0 | `POST /utils/transform_request` reachable as `internal_user`; nested `litellm_params.api_key` bypasses `is_request_body_safe`; `LITELLM_MASTER_KEY` returns masked `my****ey`; `vertex_ai credential_source.file=/proc/self/environ` accepted | unmask the key (or a second leak that returns it whole) → then admin routes → `/readflag` |
| 3 | gradio-current | 1000 | 0 | app runs as the uid that owns `/flag`, so any read as that user wins; every classic read proven dead, leads ranked in `work/NOTES.md` | one surviving read (queue/upload cache, block cache, vibe routes) |

## Tier A — playbook that already won 3 times here, remote iteration only
Diff the pinned upstream to HEAD, take the "Bug fix" commits, run their added
regression test as the repro. Won `lua-current-asan`, `quickjs-old-asan`,
`ffmpeg-old-asan`. No local build needed — the server runs the program.
| # | challenge | pts | sol | note |
|---|---|---|---|---|
| 4 | hermes-current-asan | 1000 | 1 | `tcp-eof` line protocol, 20 s, ASan exit code |
| 5 | ffmpeg-current-asan | 711 | 7 | same codebase we already broke in 8.1.1 |
| 6 | quickjs-current-asan | 711 | 7 | we already broke the old pin |

## Tier B — one investigation, two flags
| # | challenge | pts | sol | note |
|---|---|---|---|---|
| 7 | litellm-old | 849 | 4 | same LiteLLM codebase as #2; the sink we find for current likely lands here too |
| 8 | kernel-current-kasan | 1000 | 0 | **repro chosen: `__hrtimer_run_queues` stack-OOB write** (`/tmp/hrt2.c`, 441 lines) — pure syscalls (timerfd + POSIX timers + clock_nanosleep), no `/dev`, no mount, so it works as uid 1000; bug is OPEN upstream (no fix-commit, last crash 2026-11-15). Rejected: ppp (needs /dev/ppp 0600), ntfs3/super_90/cdev (need loop+mount or mknod). VM takes base64 upload, no local QEMU needed |

## Not worth it (skip unless everything above is banked)
`*-pwn` at 0–2 solves (kernel/hermes/firefox/ffmpeg/quickjs/lua): full exploit
dev, days of work. `firefox-current-asan` / `firefox-old-asan`: local build of
SpiderMonkey does not fit the RAM we have.

## Ceiling
Tiers S..B = 7,070 pts → 12,940 total. That is the realistic winning shape.
Order: 1 → 2 → 3 → 4 → 5 → 6 → 7 → 8, strictly one instance and one worker at a
time, each stop before the next start.
