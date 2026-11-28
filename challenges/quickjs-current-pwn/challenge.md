# QuickJS: November 2026 Pwn

id: `quickjs-current-pwn`  category: `pwn`  points: 1000  solves: 0
author: NebuSec  tags: quickjs, pwn

## Description

The latest QuickJS (November 2026), normal build without ASan.

**Goal:** read `/flag` (owned by root, mode 0400; `qjs` runs as root with no capabilities). There are no file APIs in JavaScript, so you need a full exploit.

**Target:** upstream [QuickJS](https://github.com/bellard/quickjs) at commit `e585640ffa2cf88ce7c2d587583c6fe15928ec2f` (2026-11-10).

**Rules:** Send your JavaScript payload to the challenge endpoint, ends with `EOF`. 

**Connect:** start an instance and use the `nc` command shown on this page. Instances last 10 minutes and can be extended.

**Attachment:** QuickJS binary runs on the server. 

## Files
- quickjs-current-pwn-kit.tar.gz (3970003b) -> attachments/quickjs-current-pwn/quickjs-current-pwn-kit.tar.gz
