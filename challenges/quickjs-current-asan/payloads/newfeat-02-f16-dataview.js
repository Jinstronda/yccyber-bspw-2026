// DataView getFloat16/setFloat16 at every boundary
const ab = new ArrayBuffer(8);
const dv = new DataView(ab);
dv.setFloat16(0, 1.5); dv.setFloat16(6, -2);
print("v", dv.getFloat16(0), dv.getFloat16(6, true), dv.getFloat16(7, true));
for (let i = 0; i < 12; i++) { try { dv.setFloat16(i, i); } catch (e) { print("set", i, e.name); } }
for (let i = 0; i < 12; i++) { try { print("get", i, dv.getFloat16(i)); } catch (e) { print("get", i, e.name); } }
// detached
const ab2 = new ArrayBuffer(4); const dv2 = new DataView(ab2);
ab2.transfer();
try { dv2.getFloat16(0); } catch (e) { print("detached", e.name); }
print("done");
