// v flag set notation: nested classes, \q{}, set subtraction, intersection
const cases = [
  "[[a-z]--[aeiou]]", "[[a-z]&&[^aeiou]]", "[\\q{abc|def}]", "[[\\q{ab}]--[b]]",
  "[[a-z]--[a-z]]", "[\\p{L}--\\p{Lu}]", "[[^a]--[b]]", "[[[[a]]]]",
  "[[a-z]--[b]--[c]]", "[\\q{}]", "[\\q{|}]", "[[a]--[a]--[a]]",
];
for (const c of cases) {
  try { const r = new RegExp(c, "v"); print(c, "=>", r.test("a"), r.test("b")); }
  catch (e) { print(c, e.name, e.message); }
}
// exec with indices into set-notation match
const r = /[[a-z]--[q]]+/dv;
print(JSON.stringify(r.exec("hello world")));
print("done");
