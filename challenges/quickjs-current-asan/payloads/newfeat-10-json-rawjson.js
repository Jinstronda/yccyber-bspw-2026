// JSON.rawJSON / isRawJSON / stringify / parse with reviver + source text
function t(n, f) { try { print(n, JSON.stringify(f())); } catch (e) { print(n, e.name, e.message); } }
t("raw", () => JSON.rawJSON("1e999"));
t("rawbad", () => JSON.rawJSON("not json"));
t("rawempty", () => JSON.rawJSON(""));
t("rawws", () => JSON.rawJSON(" 1 "));
t("rawobj", () => JSON.rawJSON("[1,2]"));
t("rawdup", () => JSON.rawJSON("1 2"));
t("israw", () => JSON.isRawJSON(JSON.rawJSON("1")));
t("str", () => JSON.stringify({a: JSON.rawJSON("12345678901234567890")}));
t("nested", () => JSON.stringify([JSON.rawJSON("1"), {b: JSON.rawJSON("-0")}]));
t("rawplus", () => JSON.stringify(JSON.rawJSON('"x"')));
t("parse", () => JSON.parse('{"a":1,"b":2}', (k, v, ctx) => ctx && ctx.source !== undefined ? ctx.source : v));
t("parse2", () => JSON.parse('[1,2,3]', function (k, v, ctx) { return typeof v === "number" ? v * 2 : v; }));
t("reviverdel", () => JSON.parse('{"a":1,"b":2}', (k, v) => k === "a" ? undefined : v));
t("bigraw", () => JSON.stringify(JSON.rawJSON("1".repeat(100000))).length);
print("done");
