// Float16Array: overlapping set, subarray, slice, fill, sort
const a = new Float16Array(16);
for (let i = 0; i < 16; i++) a[i] = i;
a.set(a.subarray(1), 0);
a.set(a.subarray(0, 8), 1);
const b = a.slice(1, 9);
b.fill(NaN);
b.sort();
const c = a.subarray(2, 14).subarray(1, 3);
print("ok", a[0], b[0], c.length, c.buffer.byteLength);
