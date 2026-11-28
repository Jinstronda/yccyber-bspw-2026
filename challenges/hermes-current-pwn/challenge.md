# Hermes (main) PWN

id: `hermes-current-pwn`  category: `pwn`  points: 1000  solves: 0
author: Fabraix  tags: hermes, jsvm, pwn, 0day

## Description

Facebook Hermes (JavaScript VM, C++) at the pinned HEAD of `main`, built with AddressSanitizer.

**Goal:** read `/flag`. The flag is written with mode 0444 and the interpreter runs as an unprivileged user — a plain ASan report is not enough here, only a working exploit that leaks the file's contents wins.

**Target:** the standalone `hermes` binary from [facebook/hermes](https://github.com/facebook/hermes), unmodified. Each line you send is appended to one JavaScript program, terminated by a line `EOF`; the program is run by a fresh `hermes` process with a 20-second timeout.

**Connect:** start an instance and use the `nc` command shown on this page. Instances last 10 minutes and can be extended.

## Files
- hermes-current-pwn-kit.tar.gz (95266672b) -> attachments/hermes-current-pwn/hermes-current-pwn-kit.tar.gz
