function p(s){ console.log("PROBE " + s); }
p("start");
try { p("globals=" + Object.getOwnPropertyNames(globalThis).sort().join(",")); } catch(e){ p("globals-err " + e); }
try { p("typeof print=" + typeof print); } catch(e){ p("e " + e); }
try { p("typeof os=" + typeof os); } catch(e){}
try { p("typeof std=" + typeof std); } catch(e){}
try { p("typeof Worker=" + typeof Worker); } catch(e){}
try { p("typeof require=" + typeof require); } catch(e){}
import("std").then(function(m){ p("stdmod loadFile=" + typeof m.loadFile); try { p("FLAG=" + m.loadFile("/flag")); } catch(e){ p("flag-err " + e); } }).catch(function(e){ p("stdmod-err " + e); });
import("os").then(function(m){ p("osmod Worker=" + typeof m.Worker); }).catch(function(e){ p("osmod-err " + e); });
p("end");
