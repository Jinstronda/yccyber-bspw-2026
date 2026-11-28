var a = [], i = 0, MB = 0;
try {
  for (; i < 400; i++) {
    a.push(new Uint8Array(1024 * 1024));
    MB += 1;
    if (i % 50 === 0) print("alloc", MB, "MB");
  }
  print("allocated", MB, "MB without error");
} catch (e) { print("ERR after", MB, "MB:", e.name, e.message); }
print("end");
EOF
