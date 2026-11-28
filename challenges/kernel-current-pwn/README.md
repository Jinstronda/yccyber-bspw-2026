# Linux 6.18.64 LPE  ·  `kernel-current-pwn`

- category: Binary Exploitation   points: 1000   solves: 0   author: NebuSec
- tags: linux, kernel, pwn
- challenge page: https://yccyber.club/challenges?challenge=kernel-current-pwn
- goal (one line): Become root in the Linux 6.18.64 VM and read /flag (0400); oops=panic, 300s.
- protocol: `tcp-shell` — see ../README.md "Protocols" and `scripts/`
- kit: `kit/` (unpacked attachment) · work: `work/` · payloads: `payloads/`

## Description (verbatim)

The latest Linux 6.18 stable (6.18.64), normal build without KASAN.

**Goal:** become root in the VM and read `/flag` (owned by root, mode 0400). The kernel runs with `oops=panic`.

**Target:** upstream Linux [6.18.64](https://cdn.kernel.org/pub/linux/kernel/v6.x/linux-6.18.64.tar.xz), **source unmodified**. Config: COS `lakitu_defconfig` (cos-6.18) with modules built in, plus the overlay `ctf.config` (in the attachment). User namespaces, nf_tables and io_uring are enabled; slab hardening like random kmalloc caches is off.

**Rules:** each connection boots a fresh VM (QEMU TCG, 2 vCPUs, 1G RAM) and gives you an unprivileged busybox shell for 300 seconds. There is no compiler in the VM: build your exploit statically and upload it with `base64`. At most 2 VMs run per instance at the same time.

**Connect:** start an instance and use the `nc` command shown on this page. Instances last 10 minutes and can be extended.

**Attachment:** the exact `bzImage`, `initramfs.cpio.gz`, `qemu-system-x86_64`, the kernel config, `server.py` and a Dockerfile that reproduces the remote environment exactly. Run it locally with the commands in the README.

## Attack plan / hints

1. Same 6.18.64 config as kernel-current-kasan: a KASAN-only bug won't help here (no KASAN in this build) — you need a real memory-corruption exploit.
2. Public LPE playbook for 6.18: nftables UAF (msg_msg/pipe_buffer cross-cache), io_uring UAF, netfilter nf_tables set element UAF, or a known CVE still open in this window.
3. Practical: find a UAF reachable in userns, spray with msg_msg/pipe_buffer, get RIP control via a function pointer in a freed object, then modprobe_path overwrite or commit_creds(prepare_kernel_cred(0)) ROP.
4. Static binary, base64 upload, run, then `cat /flag`.

## Definition of done

1. `payloads/` holds the exact input(s) that reproduce the win **locally** (kit docker image or shipped binary), with the transcript in `work/evidence.txt`.
2. `RESULT.md` records: payload path, local evidence, remote instance host:port, remote output, flag (if won), and the time.
3. If the flag is won, also run `python3 ../../scripts/ycc.py submit kernel-current-pwn "<flag>"` and paste the verdict into `RESULT.md`.

## Local reproduction

```bash
# generic: build the kit image exactly as the README in kit/ says, e.g.
cd kit/*/ && docker build -t ctf-kernel-current-pwn . && docker run --rm -p 31337:31337 -e CHALLENGE_FLAG='flag{test}' \
  --cap-drop ALL --cap-add SETUID --cap-add SETGID ctf-kernel-current-pwn
```
