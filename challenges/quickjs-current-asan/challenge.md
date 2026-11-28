# QuickJS: November 2026 ASan

id: `quickjs-current-asan`  category: `pwn`  points: 1000  solves: 0
author: NebuSec  tags: quickjs, asan

## Description

The latest QuickJS (November 2026), built with AddressSanitizer.

**Goal:** make ASan report a real memory error (heap/stack/global buffer overflow, use-after-free, double free, ...). The server detects it through ASan's own report callback and sends you the flag. Plain segfaults, out-of-memory and timeouts do not count.

**Target:** upstream [QuickJS](https://github.com/bellard/quickjs) at commit `e585640ffa2cf88ce7c2d587583c6fe15928ec2f` (2026-11-10).

**Rules:** Send your JavaScript payload to the challenge endpoint, ends with `EOF`. 

**Connect:** start an instance and use the `nc` command shown on this page. Instances last 10 minutes and can be extended.

**Attachment:** QuickJS binary runs on the server. 

## Files
- quickjs-current-asan-kit.tar.gz (7325028b) -> attachments/quickjs-current-asan/quickjs-current-asan-kit.tar.gz
