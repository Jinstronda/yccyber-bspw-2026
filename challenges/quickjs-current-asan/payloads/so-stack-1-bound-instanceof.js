// targets 557d843 (JS_OrdinaryIsInstanceOf bound function recursion, no stack check)
// chain of bound functions -> C recursion through JS_IsInstanceOf -> JS_OrdinaryIsInstanceOf
function F() {}
var f = F;
for (var i = 0; i < 200000; i++) f = f.bind(null);
print("built", i);
try {
    print(new F() instanceof f);
} catch (e) {
    print("caught", e.name, e.message);
}
print("done");
