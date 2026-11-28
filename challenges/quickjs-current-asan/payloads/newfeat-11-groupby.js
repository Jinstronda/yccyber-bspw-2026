// Object.groupBy / Map.groupBy, incl. mutation during iteration and throwing callbacks
function t(n, f) { try { print(n, JSON.stringify(f())); } catch (e) { print(n, e.name, e.message); } }
t("og", () => Object.keys(Object.groupBy([1,2,3,4], x => x % 2)));
t("mg", () => Map.groupBy([1,2,3], x => x % 2).size);
t("proto", () => Object.groupBy(["__proto__", "constructor"], x => x));
t("throw", () => Object.groupBy([1,2,3], x => { if (x === 2) throw new Error("boom"); return x; }));
t("iter", () => Object.groupBy({[Symbol.iterator]: function*(){ yield 1; yield 2; }}, x => x));
t("arrlike", () => Object.groupBy({length: 3, 0: 1, 1: 2, 2: 3}, x => x));
t("bigidx", () => Object.keys(Object.groupBy({length: 2**32, 0: 1}, x => x)));
print("done");
