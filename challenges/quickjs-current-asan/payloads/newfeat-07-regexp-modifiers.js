// RegExp modifiers (?i:...) nested, with flags, with backrefs and lookbehind
const cases = [
  ["(?i:abc)", "ABC"], ["(?-i:a(?i:b)c)", "AbC"], ["(?i:(?-i:a)b)", "aB"],
  ["(?im-s:^a.b$)", "A\nB"], ["(?i:\\p{Lu})", "a"], ["(?i:(?i:(?i:a)))", "A"],
  ["(?i)(?<x>a)\\k<x>", "aA"], ["(?<=a(?i:b))c", "aBc"], ["(?i:(?:(?i:a)|b)+)", "aB"],
];
for (const [p, s] of cases) {
  try { const r = new RegExp(p, ""); const m = r.exec(s); print(p, "=>", m ? m[0] : null); }
  catch (e) { print(p, e.name, e.message); }
}
// deeply nested modifiers
let d = "a";
for (let i = 0; i < 500; i++) d = "(?i:" + d + ")";
try { print("deep", new RegExp(d).test("A")); } catch (e) { print("deep", e.name, e.message); }
print("done");
