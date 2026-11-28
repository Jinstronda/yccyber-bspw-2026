// Float16Array construction from length / iterable / typed array / array-like
try { new Float16Array(2**31); } catch (e) { print("biglen", e.name); }
try { new Float16Array(2**32); } catch (e) { print("biglen2", e.name); }
try { new Float16Array(2**52); } catch (e) { print("biglen3", e.name); }
const a = new Float16Array([1,2,3]);
const b = new Float16Array(a);
const c = Float16Array.from({length: 5, 0: 1, 1: 2});
const d = Float16Array.of(1,2,3);
const e = new Float16Array(new Float64Array([1.5, 2.5]));
const f = new Float16Array(new Uint8Array(8).buffer, 2, 2);
const g = new Float16Array({[Symbol.iterator]: function*(){ yield 1; yield 2; }});
print("ok", a.length, b.length, c.length, d.length, e[1], f.length, g.length);
