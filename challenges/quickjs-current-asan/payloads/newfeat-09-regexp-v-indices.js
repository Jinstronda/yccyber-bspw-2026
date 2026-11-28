// d flag indices with v-flag sets, unicode property escapes, case folding in sets
const pats = ["[[a-z]--[q]]", "\\p{Script=Greek}", "[\\p{L}--[a-z]]", "[[^\\p{ASCII}]]", "\\q{é|e}"];
for (const p of pats) {
  try { const r = new RegExp("(" + p + ")+", "dvg"); let m; let n=0;
        while ((m = r.exec("aébc ΑΒΓ hello")) && n++ < 5) print(p, JSON.stringify(m.indices)); }
  catch (e) { print(p, e.name, e.message); }
}
print("done");
