// huge backreference counts / forward refs / named groups
function t(name, f) { try { print(name, f()); } catch (e) { print(name, e.name, e.message); } }
let p = "";
for (let i = 1; i <= 200; i++) p += "(a)";
for (let i = 1; i <= 200; i++) p += "\\" + i;
t("many", () => new RegExp(p).test("a".repeat(200)));
t("fwd", () => JSON.stringify(new RegExp("(?:(\\2)(a))").exec("aa")));
t("hugeidx", () => new RegExp("(a)\\999").test("aa"));
t("dupname", () => new RegExp("(?<a>x)(?<a>y)").test("xy"));
t("named", () => JSON.stringify(new RegExp("(?<a>.)\\k<a>", "d").exec("xx")));
t("lb", () => JSON.stringify(new RegExp("(?<=a{1,3})b", "d").exec("aaab")));
t("manynamed", () => new RegExp("(?<n>x)".repeat(500)).test("x".repeat(500)));
t("biggroup", () => new RegExp("(" .repeat(2000) + "a" + ")".repeat(2000)).test("a"));
t("bigalt", () => new RegExp(Array.from({length: 3000}, (_, i) => "a" + i).join("|")).test("a2999"));
t("bigclass", () => new RegExp("[" + "a-z" + "]".repeat(1)).test("q"));
print("done");
