# opencode-current — opencode 1.19.6 latest, content-type check added
Win: RCE → `/readflag`. Local: `./scripts/runlocal.sh opencode-current 17864`.
The old GHSA is fixed; find the new gap: inspect the kit's start.sh/upgrade code and the installed app
(`docker exec ... grep -rn "upgrade\|content-type\|extract\|tar"`). Look for: path traversal in tar entry
names (tarfile extractall without filter → `../../`), symlink escape, archive-bomb, missing signature,
checksum skipped, install dir writable, package-manager command injection (version/URL fields), and
`/api/*` endpoints that shell out. Produce a malicious tar served over HTTP, trigger upgrade, run /readflag.
Submit: `python3 scripts/ycc.py submit opencode-current 'flag{...}'`
