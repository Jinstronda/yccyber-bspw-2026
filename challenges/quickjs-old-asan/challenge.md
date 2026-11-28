# QuickJS: May 2026 ASan

id: `quickjs-old-asan`  category: `pwn`  points: 1000  solves: 1
author: NebuSec  tags: quickjs, asan

## Description

QuickJS from May 2026, built with AddressSanitizer.

**Goal:** make ASan report a real memory error (heap/stack/global buffer overflow, use-after-free, double free, ...). The server detects it through ASan's own report callback and sends you the flag. Plain segfaults, out-of-memory and timeouts do not count.

**Target:** upstream [QuickJS](https://github.com/bellard/quickjs) at commit `e182e3df5c51017a7faa97a654b3f2b9c6330448` (2026-05-14)

**Rules:** Send your JavaScript payload to the challenge endpoint, ends with `EOF`. 

**Connect:** start an instance and use the `nc` command shown on this page. Instances last 10 minutes and can be extended.

**Attachment:** QuickJS binary runs on the server. 

## Files
- quickjs-old-asan-kit.tar.gz (4905384b) -> attachments/quickjs-old-asan/quickjs-old-asan-kit.tar.gz
