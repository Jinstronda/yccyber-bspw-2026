# Linux 6.18.64 KASAN  ·  `kernel-current-kasan`

- category: Binary Exploitation   points: 1000   solves: 0   author: NebuSec
- tags: linux, kernel, kasan
- challenge page: https://yccyber.club/challenges?challenge=kernel-current-kasan
- goal (one line): KASAN report in Linux 6.18.64 VM (latest stable).
- protocol: `tcp-shell` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

The latest Linux 6.18 stable (6.18.64), built with KASAN.

**Goal:** make the kernel report a real KASAN error (out-of-bounds, use-after-free, double free, ...). The kernel runs with `kasan.fault=panic` and the server reads the kernel log over a serial port you cannot write to; you get the flag when the VM panics with a KASAN report. Other oopses, panics and timeouts do not count.

**Target:** upstream Linux [6.18.64](https://cdn.kernel.org/pub/linux/kernel/v6.x/linux-6.18.64.tar.xz), **source unmodified**. Config: COS `lakitu_defconfig` (cos-6.18) with modules built in, plus the overlays `ctf.config` and `kasan.config` (in the attachment). User namespaces, nf_tables and io_uring are enabled; slab hardening like random kmalloc caches is off.

**Rules:** each connection boots a fresh VM (QEMU TCG, 2 vCPUs, 1G RAM) and gives you an unprivileged busybox shell for 300 seconds. There is no compiler in the VM: build your exploit statically and upload it with `base64`. At most 2 VMs run per instance at the same time.

**Connect:** start an instance and use the `nc` command shown on this page. Instances last 10 minutes and can be extended.

**Attachment:** the exact `bzImage`, `initramfs.cpio.gz`, `qemu-system-x86_64`, the kernel config, `server.py` and a Dockerfile that reproduces the remote environment exactly. Run it locally with the commands in the README.

## Attack plan / hints

1. No later stable to diff from: hunt a still-unfixed bug. syzkaller's dashboard (syzkaller.appspot.com) lists open bugs per kernel version — filter 'upstream' 6.18 and take an open report with a C repro.
2. Or fuzz locally in the shipped QEMU with syzkaller-style syscall sequences for nftables/io_uring; the CTF config enables userns so all netfilter code is reachable unprivileged.
3. Any KASAN report panics the VM -> flag; you do not need a clean exploit.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit kernel-current-kasan "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-kernel-current-kasan . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-kernel-current-kasan
```
