// Float16Array on resizable ArrayBuffer, resize under live views
const rab = new ArrayBuffer(16, { maxByteLength: 64 });
const a = new Float16Array(rab);            // track_rab
const b = new Float16Array(rab, 0, 4);      // explicit len, track_rab=FALSE
const dv = new DataView(rab);
print("lens", a.length, b.length, dv.byteLength);
rab.resize(4);
print("after shrink", a.length, b.length, dv.byteLength);
try { a[0] = 1; } catch (e) { print("a write", e.name); }
try { b[0] = 1; } catch (e) { print("b write", e.name); }
try { dv.setFloat16(0, 1); } catch (e) { print("dv write", e.name); }
rab.resize(64);
print("after grow", a.length, b.length, dv.byteLength);
for (let i = 0; i < a.length; i++) a[i] = i;
print("sum", a[63], b[3], dv.getFloat16(0));
rab.resize(0); rab.resize(64);
print("done", a.length, b.length);
