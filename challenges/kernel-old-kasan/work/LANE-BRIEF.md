# LANE-BRIEF — kernel-old-kasan (read this first, do not re-derive)

CHALLENGE ROOT (all paths relative to it):
`/Users/joaopanizzutti/Documents/homodeus/ctf/yccyber-bspw-2026/challenges/kernel-old-kasan`

## The win condition (exact, from kit/kernel-old-kasan/server.py)
Flag iff **qemu exit code == 1** AND the host-only serial log (ttyS1) contains the literal
string `BUG: KASAN: `. Nothing else counts. We need **any real KASAN report** reachable from an
unprivileged (uid 1000) busybox shell: UAF, slab OOB, stack OOB (KASAN_STACK=y), vmalloc OOB.
No exploit, no KASLR leak, no root needed.

## Verified kernel facts (do not re-check)
- Target: upstream **Linux 6.18.30**, unmodified source, COS lakitu_defconfig + ctf.config +
  kasan.config. KASAN generic + INLINE + STACK + VMALLOC. `kasan.fault=panic` on cmdline.
- Enabled and reachable unprivileged: `CONFIG_UNIX=y`, `CONFIG_USER_NS=y`, `CONFIG_NF_TABLES=y`,
  `CONFIG_IO_URING=y`, `CONFIG_KEYS=y`, `CONFIG_VSOCKETS=y`, `CONFIG_TUN=y`, `CONFIG_FUSE_FS=y`,
  `CONFIG_USERFAULTFD=y`, `CONFIG_SCHED_CLASS_EXT=y`. `CONFIG_BPF_UNPRIV_DEFAULT_OFF=y`.
  `RANDOM_KMALLOC_CACHES` and `SLAB_BUCKETS` are off (deterministic kmalloc caches).
- Guest: busybox only, no compiler, no libc, no python. uid 1000 `ctf`, 300 s, 2 vCPU, 1G, TCG.
  Upload payload as: `base64 -d > /tmp/p <<'EOF' ... EOF; chmod +x /tmp/p; /tmp/p`.

## ALREADY PROVEN CANDIDATE WINDOWS (from work/lanes/L2-commits.json, stable 6.18.31..64)
- **CVE-2026-53361** af_unix `gc_in_progress` GC race (UAF, `MSG_PEEK`+close). Fix
  `0cfa78c05066` "af_unix: Set gc_in_progress to true in unix_gc()" landed in **6.18.38**.
  => 6.18.30 IS vulnerable. No userns, no caps, only CONFIG_UNIX.
- **CVE-2026-80521** af_unix SCC `scc_entry` stale-ring vertex UAF. Fix `fe198b077864`
  "af_unix: Unlink scc_entry in unix_del_edge()" landed in **6.18.53**.
  => 6.18.30 IS vulnerable. No userns, no caps, only CONFIG_UNIX.
- Pre-fetched material in `work/repros/prior/`:
  - `CVE-2026-80521_..._vuln_trigger.c` + `.h` : **standalone trigger, no external deps**
    (`#include "vuln_trigger.h"`, `int vuln_trigger(void)`). This is the top candidate.
  - `CVE-2026-80521_..._exploit.c` : full exploit (1731 lines), needs more, read for ideas.
  - `CVE-2026-53361_..._exploit.cc` : needs libkernelXDK + kernelctf.kxdb (heavy, avoid).
    Its docs (`CVE-2026-53361_lts_docs_vulnerability.md`) describe the race precisely; write a
    standalone trigger from that instead of building the XDK.

## Harness (already built by the coordinator, use it, do not modify it)
- `KBUILD_IMG=gcc:14 work/build.sh <src.c> <out>` -> static x86-64 ELF. `work/build.sh` defaults
  to image `ctf-kbuild`; **use `KBUILD_IMG=gcc:14`** (the kit image build is not needed, the
  shipped qemu is static-pie). Verify with `file <out>`: must say `ELF 64-bit ... statically
  linked, x86-64`. For plain C++ name the file `.cc` and pass
  `CFLAGS="-O2 -static -std=c++17 -pthread"` (build.sh already adds -static -pthread).
- `work/mkpayload.sh <elf> <out.sh> [argv...]` -> ttyS0 script that base64-uploads and runs it,
  and ends with `echo __DONE__` so the watchdog can end a negative run early.
- **`work/runvm-fast.sh <script.sh>`** is the runner to use (no image build; mounts the kit into
  debian:trixie). `work/runvm.sh` needs a built image and will not work right now.
  It prints `KASAN-FIRED | PANIC-NO-KASAN | NO-PANIC`, qemu rc, boot time and the first KASAN
  line. **ALWAYS set a private output dir**: `OUT=work/out/<lane>` (it wipes kmsg.log there).
  Env: `SESSION=300` (default), `BOOT_TIMEOUT=240`, `PACE=echo`.
- **VM slot lock** (2 concurrent boots max on this box, other CTF agents share the host):
  `OUT=$PWD/work/out/<lane> work/lib/vmlock.sh work/runvm-fast.sh <script>`.
- Host is heavily loaded (load avg 30+, other challenges run VMs). Boot to shell takes 60 to 120 s
  and a 300 s session can take 6 min wall. **Run every VM call with nohup in the background and
  poll the log**, never inside a blocking foreground bash call.
- If `docker` says the socket is missing, wait 30 s and retry (OrbStack restarts itself). Do not
  start or kill containers that are not yours.
- Compile images: `gcc:14` (static gcc, amd64) is pulled/pulling now; `docker image inspect
  gcc:14` to confirm.

## Rules
- **Never call `scripts/ycc.py` at all** (start/stop/submit/http/send). Only the coordinator
  touches the remote instance; the event allows one instance globally.
- Do not modify `kit/`. Do not spawn subagents. Keep every artifact on disk.
- Write your findings file as you go: `work/lanes/<your-lane>.md` (append, never lose evidence).
  Put sources under `work/candidates/<your-lane>/`, logs under `work/out/<your-lane>/`.
- A KASAN-FIRED run: immediately copy `work/out/<lane>/kmsg.log` to
  `work/out/<lane>/KASAN-kmsg.log`, note the first `BUG: KASAN: ` line, the payload ELF path and
  the payload script path in your findings file, and put the winning script in
  `payloads/<lane>-<slug>.sh`. Then report it as the headline of your result.
- Negative results are valuable: record what you tried and the exact verdict.
- Time budget: stop your lane at ~55 minutes of work and report.
- Long runs: `nohup ... > log 2>&1 &` and poll. Never block a bash call >10 min.
- No em dashes in prose.

## Reporting back (under 200 words)
STATUS (KASAN-FIRED with path / NO-KASAN / BLOCKED), the exact repro command, artifact paths,
the first KASAN line if any, and the next best idea.
