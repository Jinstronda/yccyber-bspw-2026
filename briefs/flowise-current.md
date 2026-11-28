# flowise-current — Flowise 3.0.6?/latest (CVE-2025-59528 patched)
Win: `/readflag`. Local: `./scripts/runlocal.sh flowise-current 17862`.
Replay the customMCP `mcpServerConfig` Function() injection first (see flowise-old brief); if patched,
diff the installed `convertToValidJSONString` (`docker exec ... grep -rn "convertToValidJSONString"
/usr/local/lib/node_modules/flowise/dist`) and find a new expression break-out (template literal, `})`,
backtick, nested JSON). Also test node-load-method on other nodes (customTool, tool, agent) which eval.
Submit: `python3 scripts/ycc.py submit flowise-current 'flag{...}'`
