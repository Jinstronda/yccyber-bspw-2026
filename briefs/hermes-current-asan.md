# hermes-current-asan — Hermes JS VM (HEAD), ASan, win = ANY ASan report (exit 197)
Protocol: TCP; banner; send one JS program ending with line `EOF`. Local docker build from kit:
`docker build --platform linux/amd64 -t ctf-hermes-current-asan attachments/hermes-current-asan/kit/hermes-current-asan`
then `docker run --rm -p 17859:31337 -e CHALLENGE_FLAG='flag{LOCAL}' ...`. Hunt Unicode/regexp/Intl,
Array sort, Proxy, TypedArray, JSON, Hermes-specific builtins, generator/frame edge cases; also upstream
facebook/hermes issues with ASan crashes + oss-fuzz. Script a runner that flags rc==197. Fuzz with mutated
JS snippets if needed. Submit: `python3 scripts/ycc.py submit hermes-current-asan 'flag{...}'`
