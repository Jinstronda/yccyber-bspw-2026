# Firefox 160.0.1 ASan

id: `firefox-current-asan`  category: `pwn`  points: 1000  solves: 0
author: NebuSec  tags: firefox, browser, asan

## Description

The latest Firefox release (160.0.1), Mozilla's official ASan build of that release.

**Goal:** make AddressSanitizer report a real memory error in any Firefox process. The server only accepts reports that ASan itself writes to a log directory your page cannot reach. Plain crashes (MOZ_CRASH, null dereferences, OOM) and timeouts do not count.

**Target:** unmodified Mozilla build, Linux x86-64. The **sandbox is disabled**. Every run starts a fresh headless Firefox with a new profile as an unprivileged user.

Instances last 10 minutes and can be extended.

**Attachment:** the exact target Firefox binary distribution for Linux x86-64, including its required libraries and resources.

## Files
- firefox-current-asan-kit.tar.gz (638355302b) -> attachments/firefox-current-asan/firefox-current-asan-kit.tar.gz
