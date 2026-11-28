# Linux 6.18.30 KASAN  ·  `kernel-old-kasan`

- category: Binary Exploitation   points: 1000   solves: 0   author: NebuSec
- tags: linux, kernel, kasan
- challenge page: https://yccyber.club/challenges?challenge=kernel-old-kasan
- goal (one line): KASAN report (panic) inside Linux 6.18.30 VM; unprivileged shell, 300s, no compiler (upload static binary via base64).
- protocol: `tcp-shell` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

An older Linux 6.18 stable release (6.18.30), built with KASAN.

**Goal:** make the kernel report a real KASAN error (out-of-bounds, use-after-free, double free, ...). The kernel runs with `kasan.fault=panic` and the server reads the kernel log over a serial port you cannot write to; you get the flag when the VM panics with a KASAN report. Other oopses, panics and timeouts do not count.

**Target:** upstream Linux [6.18.30](https://cdn.kernel.org/pub/linux/kernel/v6.x/linux-6.18.30.tar.xz), **source unmodified**. Config: COS `lakitu_defconfig` (cos-6.18) with modules built in, plus the overlays `ctf.config` and `kasan.config` (in the attachment). User namespaces, nf_tables and io_uring are enabled; slab hardening like random kmalloc caches is off.

**Rules:** each connection boots a fresh VM (QEMU TCG, 2 vCPUs, 1G RAM) and gives you an unprivileged busybox shell for 300 seconds. There is no compiler in the VM: build your exploit statically and upload it with `base64`. At most 2 VMs run per instance at the same time.

**Connect:** start an instance and use the `nc` command shown on this page. Instances last 10 minutes and can be extended.

**Attachment:** the exact `bzImage`, `initramfs.cpio.gz`, `qemu-system-x86_64`, the kernel config, `server.py` and a Dockerfile that reproduces the remote environment exactly. Run it locally with the commands in the README.

## Attack plan / hints

1. GOLDEN PATH: stable 6.18.31..6.18.64 commits with 'KASAN'/'use-after-free' fixes and syzbot repros. Userns + nf_tables + io_uring are enabled: the richest sources of reachable UAF/OOB.
2. Take a syzkaller C repro, build it statically (gcc -static -pthread), base64 it into the VM, run it, watch the serial log panic.
3. Prime candidates: nftables set/pipapo GC races, netfilter conntrack, io_uring (provided buffers, timeout, ring teardown), keyrings, net/sched, vsock, af_unix GC, BPF verifier OOB, TUN/TAP, io_uring x nft UAF.
4. The kit ships the exact bzImage/initramfs/qemu — boot locally (see README) for fast iteration; the remote VM is identical.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit kernel-old-kasan "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-kernel-old-kasan . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-kernel-old-kasan
```
