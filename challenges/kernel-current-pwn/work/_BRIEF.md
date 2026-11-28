# SHARED BRIEF — kernel-current-pwn (yccyber CTF, authorized)

Root: `/Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/kernel-current-pwn`
All paths below are relative to that root unless absolute.

## Goal
Root in a Linux **6.18.64** VM (upstream source, unmodified) and read `/flag` (root, 0400).
Kernel cmdline: `console=ttyS1 loglevel=7 panic=-1 loadpin.enable=0 loadpin.enforce=0 init=/init oops=panic`.
Any oops = panic = game over. 300 s per connection. 2 vCPUs, 1G RAM, QEMU **TCG** (slow, ~2-4x).

## Known-good facts (verified this session, do not re-derive)
- `kit/kernel-current-pwn/` holds the exact remote artifacts: `bzImage`, `initramfs.cpio.gz`,
  `qemu-system-x86_64` (x86-64 ELF), `share/`, `server.py`, `kernel.config`, `ctf.config`.
- Unpacked initramfs: `work/initrd/` (init script at `work/initrd/init`). Player gets busybox
  shell as uid 1000 on ttyS0 from `/home/ctf`; ttyS1 is a host-only kernel-log channel.
  `dmesg_restrict=1`, `kptr_restrict=1`, `/dev/kmsg` chmod 600. No compiler, no libc in VM.
- Config highlights (`kit/kernel-current-pwn/kernel.config`): `USER_NS=y`, `NF_TABLES=y` (+ all
  nft modules, nf_tables inet/ipv4/ipv6), `IO_URING=y`, `PACKET=y`, `VSOCKETS=y`, `TLS=y`,
  `KEYS=y`, `USERFAULTFD=y`, `EPOLL/TIMERFD/SIGNALFD=y`, `OVERLAY_FS=y`, `FUSE_FS=y`,
  `NFS/CIFS=y`, `NET_SCHED=y`, legacy iptables + all xt matches.
  Mitigations: `RANDOMIZE_BASE=y` (KASLR), `SLAB_FREELIST_RANDOM=y`, `SLAB_FREELIST_HARDENED=y`,
  `HARDENED_USERCOPY=y`, `FORTIFY_SOURCE=y`. Off: `KASAN`, `KFENCE`, `INIT_ON_ALLOC/FREE_DEFAULT_ON`,
  `RANDOM_KMALLOC_CACHES`, `SLAB_BUCKETS`, **`STATIC_USERMODEHELPER`** (so `modprobe_path`
  overwrite works), `WATCH_QUEUE`, `MPTCP`, `RDS`, `TIPC`.
- The kernel is the *latest stable* at challenge build time. `work/src/patch-6.18.65.diff`
  (12,617 file diffs) and `work/src/ChangeLog-6.18.65` are the **6.18.64 -> 6.18.65** stable
  patch. A bug fixed in 6.18.65 is present and exploitable in our 6.18.64 target. This is the
  primary lead: mine that patch for memory-corruption fixes reachable unprivileged.
- Source tree tarball: `work/src/linux-6.18.64.tar.xz` (extract under `work/src/` if you need
  to read real code; do not modify it).

## Host
macOS arm64, Docker (OrbStack) works. **Every docker build/run must use `--platform linux/amd64`.**
No qemu on host; run the kit's own `qemu-system-x86_64` inside a `linux/amd64` container.
Long jobs: `nohup … > work/logs/<lane>.log 2>&1 &` then poll. Never let a bash call block >10 min.

## Hard rules for leaves
- Do NOT start a remote CTF instance (`ycc.py start`) — the coordinator owns the single slot.
  Local only. Do NOT run `ycc.py` at all.
- Evidence to disk as you go, in your own lane file. A dead worker must not lose findings.
- Every claim needs a file:line or a command+output you actually ran. Mark inference as inference.
- Rank by **exploitability from an unprivileged uid-1000 shell inside a userns** (the shell can
  `unshare -Urn`, so netns + nftables is available; CAP_SYS_ADMIN only inside that userns).
- Kernel oops kills the run: prefer bugs that are silent (UAF on a reclaimable object), not
  "BUG: unable to handle page fault" straight-line crashes.

## Deliverable format (every lane file)
```
# lane: <name>
## Verdict (one line)
## Findings (ranked, each: commit id + subject, file:line, what breaks, trigger, reachability, exploitability, confidence)
## Artifacts produced (paths)
## What I did not verify
```
