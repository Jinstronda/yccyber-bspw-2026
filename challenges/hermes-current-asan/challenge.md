# Hermes (main) ASan

id: `hermes-current-asan`  category: `pwn`  points: 1000  solves: 0
author: Fabraix  tags: hermes, jsvm, asan, 0day

## Description

Facebook Hermes (JavaScript VM, C++) at the pinned HEAD of `main`, built with AddressSanitizer.

**Goal:** make AddressSanitizer report a real memory error (heap/stack/global buffer overflow, use-after-free, double free, ...). The server detects it through ASan's exit code and sends you the flag. Plain exceptions, out-of-memory and timeouts do not count.

**Target:** the standalone `hermes` binary from [facebook/hermes](https://github.com/facebook/hermes), unmodified. Each line you send is appended to one JavaScript program, terminated by a line `EOF`; the program is run by a fresh `hermes` process with a 20-second timeout.

**Connect:** start an instance and use the `nc` command shown on this page. Instances last 10 minutes and can be extended.

## Files
- hermes-current-asan-kit.tar.gz (95266594b) -> attachments/hermes-current-asan/hermes-current-asan-kit.tar.gz
