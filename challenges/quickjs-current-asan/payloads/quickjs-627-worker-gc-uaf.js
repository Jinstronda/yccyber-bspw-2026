import("std").then(function (std) {
    return import("os").then(function (os) {
        var src = 'import * as os from "os";os.Worker.parent.postMessage({b:new Array(100000).fill("ABCDEFGH")});';
        var paths = ["/tmp/w627.js", "./w627.js", "w627.js", "/dev/shm/w627.js", "/var/tmp/w627.js"];
        var path = null;
        for (var i = 0; i < paths.length; i++) {
            var f = std.open(paths[i], "w");
            if (f) { f.puts(src); f.close(); path = paths[i]; break; }
        }
        if (path === null) { print("NOWRITABLE"); return; }
        (function () {
            var w = new os.Worker(path);
            var o = { w: w };
            w.cyc = o;
            w.onmessage = function (e) { };
        })();
    });
});
EOF
