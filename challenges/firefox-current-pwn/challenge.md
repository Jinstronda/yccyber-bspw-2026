# Firefox 160.0.1 RCE

id: `firefox-current-pwn`  category: `pwn`  points: 1000  solves: 0
author: NebuSec  tags: firefox, browser, rce

## Description

The latest Firefox release (160.0.1), the official build everyone runs.

**Goal:** Get remote code execution. 

**Target:** unmodified Mozilla build, Linux x86-64. The **sandbox is disabled**. Every run starts a fresh headless Firefox with a new profile as an unprivileged user.

Instances last 10 minutes and can be extended.

**Attachment:** the exact target Firefox binary distribution for Linux x86-64, including its required libraries and resources.

## Files
- firefox-current-pwn-kit.tar.gz (128869772b) -> attachments/firefox-current-pwn/firefox-current-pwn-kit.tar.gz
