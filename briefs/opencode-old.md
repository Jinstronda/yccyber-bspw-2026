# opencode-old — opencode 1.18.21, upgrade content-type confusion (GHSA-632h-h47v-g4x4)
Win: RCE → `/readflag`. Local: `./scripts/runlocal.sh opencode-old 17854`.
The advisory: upgrade tar archive only content-type-checked, so `curl -O` (tar served as text/plain) yields
wrong archive type but is installed anyway → we can serve a chosen archive. Read the kit start.sh + README,
learn the upgrade endpoint and rebuild steps, then serve a malicious release artifact (a package with a
`postinstall` or an executable that runs `/readflag`). Simplest: publish a fake version tar containing a
`postinstall` script? opencode upgrade only extracts binaries — check start.sh; maybe the app installs npm
deps. Make the binary/launcher print /readflag or phone home over HTTP.
Submit: `python3 scripts/ycc.py submit opencode-old 'flag{...}'`
