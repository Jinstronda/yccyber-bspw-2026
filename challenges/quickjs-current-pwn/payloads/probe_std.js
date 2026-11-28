import * as std from "std";
console.log("P1 std=" + typeof std.loadFile);
try { console.log("P2 FLAG=" + std.loadFile("/flag")); } catch (e) { console.log("P2 e=" + e); }
try { const os = std.open("/flag", "r"); console.log("P3 " + os.readAsString()); } catch (e) { console.log("P3 e=" + e); }
