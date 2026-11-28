print("Intl:", typeof Intl);
print("Temporal:", typeof Temporal);
print("DateTimeFormat:", typeof Intl !== "undefined" ? typeof Intl.DateTimeFormat : "n/a");
print("PlainMonthDay:", typeof Temporal !== "undefined" ? typeof Temporal.PlainMonthDay : "n/a");
print("os:", typeof os, "std:", typeof std);
print("Atomics.waitAsync:", typeof Atomics !== "undefined" ? typeof Atomics.waitAsync : "n/a");
print("end");
EOF
