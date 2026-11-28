# Linux 6.18.64 LPE

id: `kernel-current-pwn`  category: `pwn`  points: 1000  solves: 0
author: NebuSec  tags: linux, kernel, pwn

## Description

The latest Linux 6.18 stable (6.18.64), normal build without KASAN.

**Goal:** become root in the VM and read `/flag` (owned by root, mode 0400). The kernel runs with `oops=panic`.

**Target:** upstream Linux [6.18.64](https://cdn.kernel.org/pub/linux/kernel/v6.x/linux-6.18.64.tar.xz), **source unmodified**. Config: COS `lakitu_defconfig` (cos-6.18) with modules built in, plus the overlay `ctf.config` (in the attachment). User namespaces, nf_tables and io_uring are enabled; slab hardening like random kmalloc caches is off.

**Rules:** each connection boots a fresh VM (QEMU TCG, 2 vCPUs, 1G RAM) and gives you an unprivileged busybox shell for 300 seconds. There is no compiler in the VM: build your exploit statically and upload it with `base64`. At most 2 VMs run per instance at the same time.

**Connect:** start an instance and use the `nc` command shown on this page. Instances last 10 minutes and can be extended.

**Attachment:** the exact `bzImage`, `initramfs.cpio.gz`, `qemu-system-x86_64`, the kernel config, `server.py` and a Dockerfile that reproduces the remote environment exactly. Run it locally with the commands in the README.

## Files
- kernel-current-pwn-kit.tar.gz (38062022b) -> attachments/kernel-current-pwn/kernel-current-pwn-kit.tar.gz
