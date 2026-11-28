// d28175a: JS_IteratorNext fast path has no stack check -> unbounded C recursion
function chain(n) { var it = [1].values(); for (var i = 0; i < n; i++) it = it.map(function (x) { return x; }); return it; }
var depths = [5000, 50000, 200000];
for (var d = 0; d < depths.length; d++) {
    var it = chain(depths[d]);
    try { print("depth", depths[d], "->", it.next().value); }
    catch (e) { print("depth", depths[d], "threw", e.name, e.message); }
}
print("done");
EOF
