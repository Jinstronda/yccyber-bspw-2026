# Linux 6.18.64 KASAN

id: `kernel-current-kasan`  category: `pwn`  points: 1000  solves: 0
author: NebuSec  tags: linux, kernel, kasan

## Description

The latest Linux 6.18 stable (6.18.64), built with KASAN.

**Goal:** make the kernel report a real KASAN error (out-of-bounds, use-after-free, double free, ...). The kernel runs with `kasan.fault=panic` and the server reads the kernel log over a serial port you cannot write to; you get the flag when the VM panics with a KASAN report. Other oopses, panics and timeouts do not count.

**Target:** upstream Linux [6.18.64](https://cdn.kernel.org/pub/linux/kernel/v6.x/linux-6.18.64.tar.xz), **source unmodified**. Config: COS `lakitu_defconfig` (cos-6.18) with modules built in, plus the overlays `ctf.config` and `kasan.config` (in the attachment). User namespaces, nf_tables and io_uring are enabled; slab hardening like random kmalloc caches is off.

**Rules:** each connection boots a fresh VM (QEMU TCG, 2 vCPUs, 1G RAM) and gives you an unprivileged busybox shell for 300 seconds. There is no compiler in the VM: build your exploit statically and upload it with `base64`. At most 2 VMs run per instance at the same time.

**Connect:** start an instance and use the `nc` command shown on this page. Instances last 10 minutes and can be extended.

**Attachment:** the exact `bzImage`, `initramfs.cpio.gz`, `qemu-system-x86_64`, the kernel config, `server.py` and a Dockerfile that reproduces the remote environment exactly. Run it locally with the commands in the README.

## Files
- kernel-current-kasan-kit.tar.gz (63181379b) -> attachments/kernel-current-kasan/kernel-current-kasan-kit.tar.gz
