// bellard/quickjs issue #589 - var_ref_count (uint16_t) truncation.
// Same program as the published PoC, but the huge source is generated at runtime.
var n = 32768, m = 32767, i;
var args = [], vars = [], refs = [];
for (i = 0; i < n; i++) { args.push("a" + i); refs.push("a" + i); }
for (i = 0; i < m; i++) { vars.push("v" + i); refs.push("v" + i); }
var src = "return function* g(" + args.join(",") + "){\n"
        + "  { let x=1; if (Math.random()<0) (()=>x); }\n"
        + "  var " + vars.join(",") + ";\n"
        + "  if (Math.random()<0) (()=>{" + refs.join(";") + "});\n"
        + "  yield 1;\n}";
var g = new Function(src)();
var it = g();
it.next();
EOF
