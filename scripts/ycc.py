#!/usr/bin/env python3
"""ycc — tiny CLI for the yccyber.club "Break Something People Want" CTF.

Commands:
  list                        show all challenges (id, cat, pts, solves, files)
  info <id>                   full json for one challenge
  start <id>                  start/refresh an instance, print endpoints
  status <id>                 show instance state
  stop <id>                   delete the instance
  send <id> <payload-file>    connect to the challenge TCP endpoint, send payload, EOF, print reply
  http <id> <path>            HTTP GET against a web challenge endpoint (prints status + body)
  post <id> <path> <body|file>  HTTP POST raw body (file if the arg is an existing file)
  extend <id>                 extend the instance lifetime
  submit <id> <flag>          submit a flag, print verdict

Auth token: scripts/.token (written by register) or $YCC_TOKEN.
"""
import json
import os
import socket
import sys
import time
import urllib.request
import urllib.error

BASE = "https://yccyber.club/api"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOKEN_FILE = os.path.join(ROOT, "scripts", ".token")


def token():
    t = os.environ.get("YCC_TOKEN")
    if t:
        return t.strip()
    if os.path.exists(TOKEN_FILE):
        return open(TOKEN_FILE).read().strip()
    raise SystemExit("no token")


def api(path, method="GET", body=None, auth=True):
    url = BASE + path
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("content-type", "application/json")
    if auth:
        req.add_header("authorization", "Bearer " + token())
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, json.loads(r.read() or b"{}")
    except urllib.error.HTTPError as e:
        raw = e.read()
        try:
            return e.code, json.loads(raw)
        except Exception:
            return e.code, {"raw": raw.decode("utf8", "replace")}


def challs():
    _, d = api("/v2/challs", auth=True)
    return d["data"]


def find(cid):
    for c in challs():
        if c["id"] == cid:
            return c
    raise SystemExit(f"unknown challenge {cid}")


def inst(cid, method="GET", body=None, action=None):
    p = f"/v2/integrations/challs/{cid}/instance"
    if action:
        p += "/actions/" + action
    return api(p, method, body)


def cmd_list():
    for c in challs():
        print(f"{c['id']:<22} {c['category']:<8} {c['points']:>5}pts {c['solves']:>3} sol  {len(c.get('files') or [])}f  {c['name']}")


def cmd_info(cid):
    print(json.dumps(find(cid), indent=2))


def cmd_start(cid):
    inst(cid, "DELETE", {})  # a stale record makes the provider answer badEndpoint
    # the team route takes only {captchaCode}; {"action": ...} is rejected by the instancer
    st, d = inst(cid, "PUT", {})
    if st != 200:
        print(json.dumps(d, indent=2), file=sys.stderr)
        raise SystemExit(1)
    print(json.dumps(d, indent=2))


def cmd_status(cid):
    st, d = inst(cid)
    print(json.dumps(d, indent=2))


def cmd_stop(cid):
    st, d = inst(cid, "DELETE")
    print(st, json.dumps(d, indent=2))


def endpoint(cid):
    st, d = inst(cid)
    if st != 200:
        raise SystemExit(f"status {st}: {d}")
    ep = d["data"].get("endpoints") or []
    if not ep:
        raise SystemExit("no endpoints (instance stopped?)")
    return ep[0]


def cmd_send(cid, payload_file):
    ep = endpoint(cid)
    host, port = ep["host"], int(ep["port"])
    data = open(payload_file, "rb").read()
    s = socket.create_connection((host, port), timeout=30)
    s.sendall(data)
    s.shutdown(socket.SHUT_WR)  # EOF
    out = bytearray()
    s.settimeout(60)
    while True:
        try:
            chunk = s.recv(65536)
        except socket.timeout:
            out += b"\n[client-timeout]"
            break
        if not chunk:
            break
        out += chunk
    s.close()
    sys.stdout.buffer.write(bytes(out))
    print()


def cmd_http(cid, path):
    ep = endpoint(cid)
    url = f"http://{ep['host']}:{ep['port']}{path}"
    req = urllib.request.Request(url)
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            body = r.read()
            print(r.status, dict(r.headers))
            sys.stdout.buffer.write(body[:4000])
            print()
    except urllib.error.HTTPError as e:
        print(e.code, dict(e.headers))
        sys.stdout.buffer.write(e.read()[:4000])
        print()


def cmd_post(cid, path, body, ctype="application/json"):
    ep = endpoint(cid)
    url = f"http://{ep['host']}:{ep['port']}{path}"
    data = body.encode() if isinstance(body, str) else body
    req = urllib.request.Request(url, data=data, method="POST")
    req.add_header("content-type", ctype)
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            b = r.read(); print(r.status, dict(r.headers)); sys.stdout.buffer.write(b[:6000]); print()
    except urllib.error.HTTPError as e:
        print(e.code, dict(e.headers)); sys.stdout.buffer.write(e.read()[:6000]); print()


def cmd_extend(cid):
    st, d = inst(cid, "PATCH", {})
    print(st, json.dumps(d))


def cmd_submit(cid, flag):
    st, d = api(f"/v1/challs/{cid}/submit", "POST", {"flag": flag})
    print(st, json.dumps(d, indent=2))
    if d.get("kind") in ("goodFlag", "goodFlagV2", "goodFlagWithPoints"):
        print("SOLVED")
        return 0
    return 1


if __name__ == "__main__":
    a = sys.argv[1:]
    if not a:
        print(__doc__)
        raise SystemExit(1)
    cmd = a[0]
    try:
        if cmd == "list":
            cmd_list()
        elif cmd == "info":
            cmd_info(a[1])
        elif cmd == "start":
            cmd_start(a[1])
        elif cmd == "status":
            cmd_status(a[1])
        elif cmd == "stop":
            cmd_stop(a[1])
        elif cmd == "send":
            cmd_send(a[1], a[2])
        elif cmd == "url":
            ep = endpoint(a[1]); print(f"http://{ep['host']}:{ep['port']}")
        elif cmd == "post":
            cmd_post(a[1], a[2], open(a[3]).read() if a[3].startswith("@") is False and len(a) > 3 and __import__("os").path.exists(a[3]) else (a[3] if len(a) > 3 else ""))
        elif cmd == "extend":
            cmd_extend(a[1])
        elif cmd == "http":
            cmd_http(a[1], a[2] if len(a) > 2 else "/")
        elif cmd == "submit":
            sys.exit(cmd_submit(a[1], a[2]))
        else:
            print(__doc__)
    except IndexError:
        print(__doc__)
        raise SystemExit(1)
