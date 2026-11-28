# kernel-current-kasan — Linux 6.18.64 KASAN VM, win = ANY KASAN report in console before 300s
Harness: each TCP connection boots fresh qemu (initramfs, uid 1000 shell, 300s). Build kit image, run
`-p 17957:31337`, `nc localhost 17957`. Upload a static binary via base64 heredoc, run it.
Best source: syzbot C repros for netfilter/io_uring/af_packet/vsock/userns paths from the 6.16–6.18 window.
Fetch from syzkaller.appspot.com bug pages (they embed C repro). Compile static with `zig cc -target
x86_64-linux-musl` (or musl-gcc in docker alpine) and run in the guest. The sibling old-kasan is solved.
Submit: `python3 scripts/ycc.py submit kernel-current-kasan 'flag{...}'`
