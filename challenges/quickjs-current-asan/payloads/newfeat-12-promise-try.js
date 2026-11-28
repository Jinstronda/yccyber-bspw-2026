// Promise.try / Array.fromAsync / Symbol.dispose / DisposableStack
function t(n, f) { try { print(n, String(f())); } catch (e) { print(n, e.name, e.message); } }
t("try", () => typeof Promise.try(() => 1).then);
t("fromAsync", () => typeof Array.fromAsync([1,2,3]));
const ds = new DisposableStack();
ds.defer(() => print("deferred1"));
ds.defer(() => print("deferred2"));
ds.dispose();
print("disposed", ds.disposed);
const ds2 = new DisposableStack();
try { ds2.use({[Symbol.dispose]() { print("used"); }}); } catch (e) { print("use", e.name); }
print("done");
