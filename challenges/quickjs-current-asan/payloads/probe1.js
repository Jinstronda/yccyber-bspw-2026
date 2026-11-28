import * as os from "os";
print("PROBE main=" + import.meta.main + " url=" + import.meta.url + " worker=" + typeof os.Worker + " parent=" + (os.Worker.parent ? "yes" : "no") + " keys=" + Object.keys(os).join(","));
EOF
