// transfer / transferToFixedLength under live Float16 views
const ab = new ArrayBuffer(16);
const a = new Float16Array(ab);
const dv = new DataView(ab);
for (let i = 0; i < 8; i++) a[i] = i;
const t = ab.transfer(32);
print("t", t.byteLength, ab.detached, a.length, a.byteOffset, dv.byteLength);
try { a[0] = 9; } catch (e) { print("a", e.name); }
try { dv.getFloat16(0); } catch (e) { print("dv", e.name); }
const t2 = t.transferToFixedLength(4);
print("t2", t2.byteLength, new Float16Array(t2)[0]);
print("done");
