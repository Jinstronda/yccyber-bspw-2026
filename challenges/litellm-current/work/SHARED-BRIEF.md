# SHARED BRIEF — litellm-current (LiteLLM 1.110.2 RCE)

Authorized CTF engagement. Goal: **RCE as uid 10001 inside the instance**, then run
`/readflag` (setuid root, prints `/flag`, root 0400). Arbitrary file read alone is NOT a win.

## Target
- Remote instance (ONE at a time, shared by all lanes, ~10 min life, extend disabled):
  `http://litellm-current-fe78c02e888b.challs.yccyber.club:33220`
  If it dies: `cd /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026 && python3 scripts/ycc.py start litellm-current`
  then `python3 scripts/ycc.py status litellm-current` for the new host:port. Tell nobody, just
  re-read that status. Do NOT call `ycc.py stop` (other lanes share the slot).
- Player key: `sk-nebusec-player`. `Authorization: Bearer sk-nebusec-player`.
  It is a real key for user `player`, role **internal_user** (NOT proxy_admin, no team).
  Many admin endpoints 403. Anything that needs a team-scoped key is out unless we can escalate.
- Local kit image: `ctf-litellm-current` (Lane E owns docker; do not run docker build/pull yourself).

## Source (already unpacked, read this, not the internet)
`challenges/litellm-current/work/litellm-1.110.2/litellm/` — 2944 .py files, exact 1.110.2.
API surface snapshot: `challenges/litellm-current/work/openapi.json` (2.1 MB, all paths+params).
Prior generic sweep results: `challenges/litellm-current/work/sweep_out.txt` (what answers 200/400/403).

## Known leads already checked
- `POST /guardrails/test_custom_code` → `exec(compile_sandboxed(...))` at
  `proxy/guardrails/guardrail_endpoints.py:2249`. Gated by `user_role != PROXY_ADMIN` → 403 for us.
  Same sink in `proxy/guardrails/guardrail_hooks/custom_code/custom_code_guardrail.py:198`.
  Question: is there another route to that sink (guardrail create/update, callback, config update)
  that skips the role check, or a role-confusion (header/spoofed user_id, JWT, `user_role` in body)?
- 1.85.x tricks (config/update arbitrary code, `litellm_settings.callbacks` import) are likely patched.

## Rules
- READ-ONLY against the remote except for the exploit itself. No destructive calls, no
  `/key/delete`, no dropping tables, no `stop`.
- Every lane writes its own artifacts under `challenges/litellm-current/work/lane-<X>/`:
  `notes.md` (findings, ranked), `reqs.sh` (exact curl reproductions), `out.txt` (raw evidence).
- Negative claims need a second, simpler method before you call them negative.
- Rank candidates by: reachable with internal_user key (or unauth) > no preconditions > RCE > file read.
- ZERO em dashes in prose.
- Report in <=120 words: verdict, the single best payload (exact curl), evidence file paths.

## Exit criteria per lane
Either (a) a curl that makes the server execute a command we choose (proof: `/readflag` output or
`id` in the response/log), or (b) a precise, source-cited "not reachable because <check> at
<file:line>" for each candidate in your lane, plus the next-best candidate you would try.
