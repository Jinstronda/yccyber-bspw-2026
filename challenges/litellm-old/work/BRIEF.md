# BRIEF — litellm-old (LiteLLM 1.85.1 RCE) · shared context for all leaves

Root: /Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/litellm-old
Challenge dir holds: kit/ (exact remote build), work/ (scratch, evidence), payloads/ (final inputs).

## Target
LiteLLM proxy **1.85.1**, official image `ghcr.io/berriai/litellm-database:v1.85.1` + PostgreSQL
inside the container. Player credential: **`sk-nebusec-player`**, user `player`, role **internal_user**
(NOT admin, NOT proxy_admin). Master key is random and never given.
Win = run `/readflag` (setuid root) as uid 10001 and read its output. `/flag` is root:0400, so an
arbitrary file read alone does NOT win. Every request: `-H "Authorization: Bearer sk-nebusec-player"`.

## Local kit
- Pulled image: `ghcr.io/berriai/litellm-database:v1.85.1` (docker pull may still be finishing; poll).
- Build: `cd kit/litellm-old && docker build --platform linux/amd64 -t ctf-litellm-old .` (adds
  postgres-17, uid 10001/10002, /readflag, start.py entrypoint). Then run:
  `docker run -d --rm --name <name> --platform linux/amd64 -p 127.0.0.1:<port>:4000 -e CHALLENGE_FLAG='flag{LOCAL_TEST}' --cap-drop ALL --cap-add SETUID --cap-add SETGID --tmpfs /tmp:size=512m,mode=1777 ctf-litellm-old`
- Ready line in `docker logs <name>`: `ready: player key sk-nebusec-player` (boot ~40-120 s under
  amd64 emulation; postgres migrations). Health: `GET /health/liveliness`.
- Shared container, owned by the kit lane: name `ll-old`, port **17853**. Other lanes: if 17853 is
  dead, start your OWN container on your own port (17862 / 17863) and stop it when done. Never kill a
  container you did not start; never run more than one extra per lane.

## Route/source access
- Source of the exact installed package: inside the image at `/app/.venv/lib/python*/site-packages/litellm`
  (`docker run --rm --entrypoint sh ctf-litellm-old -c 'ls /app/.venv/lib'`) or `work/src/v1851.tar.gz`
  (sdist, if present) or `uv pip download`. Prefer the in-image copy: it is byte-identical to remote.
- Research tool that works here: OSV (`curl -s https://api.osv.dev/v1/query -d '{"package":{"name":"litellm","ecosystem":"PyPI"},"version":"1.85.1"}'`),
  GitHub advisories `https://github.com/BerriAI/litellm/security/advisories/GHSA-...`,
  `https://api.github.com/repos/BerriAI/litellm/...` (patch PRs/diffs), raw.githubusercontent for tags
  `v1.85.1` and `v1.110.2`. `work/osv-table.txt` = all 85 litellm advisories (date, id, aliases, fixed versions, summary).

## Seed candidates (1.85.1 is AFFECTED, advisory fixed later)
1. **GHSA-7hp6-4w63-5g45** (2026-10-27) Privilege escalation to proxy admin via cross-domain reuse of
   the salt key; fixed 1.100.4/1.101.3/1.102.2/1.103.1/1.104.0rc2 -> internal_user -> admin. Prime.
2. **GHSA-3cv6-jpf6-8222** (CVE-2026-84377) authenticated SSRF + provider-credential exfil via
   unvalidated body routing params; fixed 1.88.6..1.96.2.
3. No-fixed-version batch of 2026-06-21 (admin key handler improper authz, M2M JWT handler, MCP proxy
   auth, SSRF spec_path, UI enumeration): verify each against 1.85.1 source, some may be live.
4. Admin-only surfaces that become RCE once admin is reached: `/config/update`, `/reload`,
   `litellm_settings.callbacks`, guardrail custom code, MCP stdio servers, custom provider module path.
5. Pair-challenge hint: `litellm-current` = 1.110.2 (same author, same goal). The intended bug most
   likely exists in 1.85.1 and is fixed by 1.110.2 -> diff the two sources for security fixes.

## Lanes (write ONLY your own files, never overwrite another lane's)
| lane | role | writes |
|---|---|---|
| R1 | advisories: full text + patch commits/PRs + exploit mechanics | work/research-advisories.md |
| R2 | 1.85.1 source audit: eval/exec/import/subprocess/jinja/pickle sinks reachable from HTTP + which auth decorator guards each route | work/research-source.md |
| R3 | 1.85.1 vs 1.110.2 diff: security-relevant changes, patched sinks, new auth checks | work/research-diff.md |
| W1 | kit build/boot, baseline truth: key role, route reachability matrix (anon / player / admin-only), container ops | work/baseline.md, work/routes.txt, work/boot.log |
| W2 | exploit path A: internal_user -> proxy_admin -> admin config RCE -> /readflag | work/evidence-A.txt, payloads/A-* |
| W3 | exploit path B: direct non-admin RCE surfaces (MCP stdio, tokenizer, rerank, files, guardrails, jinja, custom api_base) | work/evidence-B.txt, payloads/B-* |

Rules: keep every intermediate artifact on disk (a lane that dies must not take evidence with it);
never idle, if blocked pivot to the next surface and record the block in your file; reproduce locally
before claiming a win; the flag string only comes from the remote instance (a local run prints
`flag{LOCAL_TEST}`), so local success = the payload prints the contents of /flag.
Report back: what you proved (file:line / request / response bytes), what failed, exact next step.
