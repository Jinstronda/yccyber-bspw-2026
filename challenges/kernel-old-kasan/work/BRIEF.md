# BRIEF — kernel-old-kasan (shared context for all lanes)

Read this before doing anything. Do not re-derive these facts.

## Win condition (exact, from kit server.py)
The remote runs `qemu-system-x86_64` with `-device pvpanic -action panic=exit-failure` and
kernel cmdline `... kasan.fault=panic`. server.py gives the flag iff **qemu exit code == 1**
AND the host-only serial log (ttyS1, written to a file we cannot touch) contains the literal
string **`BUG: KASAN: `**. Nothing else counts: no plain oops, no timeout, no OOM, no
"kernel panic" without a KASAN report.

**Therefore: we do NOT need an exploit, a KASLR leak, a privesc or root. We need ANY real
KASAN report (UAF / OOB / double free / stack OOB) reachable from an unprivileged shell.
That is the whole game.**

## Guest environment (verified by unpacking initramfs.cpio.gz)
- init mounts proc/sys/devtmpfs/devpts, sets `dmesg_restrict=1`, `kptr_restrict=1`, then
  `setsid -c su -l ctf <> /dev/ttyS0` -> we get **uid 1000 (`ctf`)** on ttyS0 for **300 s**.
- busybox only, **no compiler, no libc, no python**. Upload a static x86-64 ELF with
  `base64 -d > /tmp/x <<'EOF' ... EOF; chmod +x /tmp/x`.
- Available applets include: `unshare nsenter setpriv ip tc nc base64 xxd hexdump timeout
  setsid su sysctl mount dmesg`. There is no `gcc`.
- QEMU TCG, 2 vCPU, 1G RAM. Boot is slow (measure it). Each connection = fresh VM.

## Kernel config that matters (kernel.config, already grepped)
- `CONFIG_USER_NS=y`, `CONFIG_NF_TABLES=y` (+INET/IPV4/IPV6, NETDEV/BRIDGE/ARP off),
  `CONFIG_IO_URING=y`, `CONFIG_KEYS=y`, `CONFIG_UNIX=y`, `CONFIG_VSOCKETS=y` (+LOOPBACK),
  `CONFIG_TUN=y`, `CONFIG_FUSE_FS=y` (+PASSTHROUGH, FUSE_IO_URING), `CONFIG_SCHED_CLASS_EXT=y`,
  `CONFIG_USERFAULTFD=y`, `CONFIG_KALLSYMS_ALL=y`.
- `# CONFIG_RANDOM_KMALLOC_CACHES is not set`, `# CONFIG_SLAB_BUCKETS is not set`
  (deterministic kmalloc caches: grooming is possible).
- `CONFIG_KASAN=y` generic + **INLINE** + `KASAN_STACK=y` + `KASAN_VMALLOC=y`
  (so stack OOB and vmalloc OOB also count).
- `CONFIG_BPF_UNPRIV_DEFAULT_OFF=y` -> treat BPF as out of reach from userns.
- Target is **upstream 6.18.30, unmodified source**. Every bug fixed in stable
  6.18.31..6.18.64 is therefore present and reachable.

## Strategy (golden path, from the challenge brief)
1. Enumerate commits in stable **v6.18.30..v6.18.64** that fix KASAN-detectable memory
   safety bugs (UAF, slab-out-of-bounds, double free, stack OOB, vmalloc OOB) and that have a
   syzbot `Reported-by:` / repro. Prefer ones reachable from a **user namespace** (netfilter,
   nf_tables, io_uring, af_unix, keyrings, net/sched, vsock, tty, fuse).
2. Get or reconstruct the C reproducer (syzbot C repro, or hand-written syscall sequence).
3. Build it `gcc -static -pthread` (x86-64, inside docker).
4. Run it inside the kit VM locally; confirm `BUG: KASAN: ` in the captured host serial log
   and a panic exit. Then it wins remotely, byte for byte.
5. Only the coordinator touches the remote instance (`scripts/ycc.py`). **Leaves must never
   call `ycc.py start/stop/submit`** — the event allows one instance at a time globally.

## Box / toolchain rules
- Host is macOS **arm64**. Every container and every compile is
  `docker ... --platform linux/amd64`. Never build x86-64 payloads natively on the host.
- Long jobs: `nohup ... > log 2>&1 &`, poll. Never let a bash call block >10 min.
- Keep every artifact on disk under `work/`. A dead lane must not take evidence with it.
- Do not spawn subagents. Do not modify `kit/`.

## Paths
- Challenge root: `/Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/kernel-old-kasan`
- `kit/kernel-old-kasan/` : bzImage, initramfs.cpio.gz, qemu-system-x86_64 (linux amd64),
  share/ (bios), server.py, Dockerfile, kernel.config, ctf.config, kasan.config
- `work/initramfs/` : already unpacked initramfs
- `work/src/stable/` : blobless clone of gregkh/linux stable (shared; read-only for lanes)
- `work/repros/` : fetched syzbot C repros
- `work/candidates/<lane>/` : your C sources
- `work/lanes/L<N>-<slug>.md` : your findings file
- `payloads/` : only verified, statically built winners
- `work/runvm.sh` + `work/build.sh` : harness, produced by lane L1

## Local reproduction recipe (what the harness must do)
The kit ships its own x86-64 qemu, so the faithful local loop is the shipped qemu with the
server.py argv:
```
qemu-system-x86_64 -L share -M pc -accel tcg,thread=multi -cpu max,-la57 -smp 2 -m 1G \
  -nodefaults -no-user-config -display none -nic none -monitor none -no-reboot \
  -chardev stdio,id=con,signal=off -serial chardev:con \
  -chardev file,id=log,path=kmsg.log -serial chardev:log \
  -device pvpanic -action panic=exit-failure \
  -kernel bzImage -initrd initramfs.cpio.gz \
  -append "console=ttyS1 loglevel=7 panic=-1 loadpin.enable=0 loadpin.enforce=0 init=/init kasan.fault=panic"
```
Feeding a shell script on stdin to ttyS0 is the scripted equivalent of typing it. Success =
qemu exit code 1 AND `grep -q "BUG: KASAN: " kmsg.log`.

## House rules
- No em dashes anywhere. Write short, factual prose.
- Record negative results. A lane that proves a candidate does NOT fire KASAN is useful.
- Report back: status, exact artifact paths, the one-line command, what remains.
