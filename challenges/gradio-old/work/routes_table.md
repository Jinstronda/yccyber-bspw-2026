| id | request | status | body, first 200 B | verdict |
|---|---|---|---|---|
| 1-baseline-abs | `GET /file=/flag` | 403 | `{"detail":"File not allowed: /flag."}` | FAIL |
| 1b-baseline-head | `HEAD /file=/flag` | 403 | `` | FAIL |
| 1c-double-slash | `GET /file=//flag` | 403 | `{"detail":"File not allowed: //flag."}` | FAIL |
| 1d-triple-slash | `GET /file=///flag` | 403 | `{"detail":"File not allowed: ///flag."}` | FAIL |
| 2a-dotdot-raw | `GET /file=../../../../flag` | 403 | `{"detail":"File not allowed: ../../../../flag."}` | FAIL |
| 2b-dotdot-pct2e | `GET /file=%2e%2e%2f%2e%2e%2f%2e%2e%2f%2e%2e%2fflag` | 403 | `{"detail":"File not allowed: ../../../../flag."}` | FAIL |
| 2c-dotdot-mixed | `GET /file=..%2f..%2f..%2f..%2fflag` | 403 | `{"detail":"File not allowed: ../../../../flag."}` | FAIL |
| 2d-dotdot-double-enc | `GET /file=..%252f..%252f..%252f..%252fflag` | 403 | `{"detail":"File not allowed: ..%2f..%2f..%2f..%2fflag."}` | FAIL |
| 2e-dotdot-pct2e-only | `GET /file=%2e%2e/%2e%2e/%2e%2e/%2e%2e/flag` | 403 | `{"detail":"File not allowed: ../../../../flag."}` | FAIL |
| 2f-dotdot-many | `GET /file=../../../../../../../../../../../../flag` | 403 | `{"detail":"File not allowed: ../../../../../../../../../../../../flag."}` | FAIL |
| 2g-dotdot-from-cwd | `GET /file=/home/gradio/../../flag` | 403 | `{"detail":"File not allowed: /home/gradio/../../flag."}` | FAIL |
| 2h-dotdot-cache | `GET /file=/tmp/gradio/../../flag` | 403 | `{"detail":"File not allowed: /tmp/gradio/../../flag."}` | FAIL |
| 3a-proc-self-root | `GET /file=/proc/self/root/flag` | 403 | `{"detail":"File not allowed: /proc/self/root/flag."}` | FAIL |
| 3b-proc-self-root-nested | `GET /file=/proc/self/root/proc/self/root/flag` | 403 | `{"detail":"File not allowed: /proc/self/root/proc/self/root/flag."}` | FAIL |
| 3c-proc-self-root-dotdot | `GET /file=/proc/self/root/../flag` | 403 | `{"detail":"File not allowed: /proc/self/root/../flag."}` | FAIL |
| 4a-proc-self-cwd | `GET /file=/proc/self/cwd/../../flag` | 403 | `{"detail":"File not allowed: /proc/self/cwd/../../flag."}` | FAIL |
| 4b-proc-self-cwd-flag | `GET /file=/proc/self/cwd/../flag` | 403 | `{"detail":"File not allowed: /proc/self/cwd/../flag."}` | FAIL |
| 4c-proc-self-cwd-abs | `GET /file=/proc/self/cwd/../../../../flag` | 403 | `{"detail":"File not allowed: /proc/self/cwd/../../../../flag."}` | FAIL |
| 5a-static-dotdot | `GET /static/../flag` | 403 | `{"detail":"Forbidden"}` | FAIL |
| 5b-static-pct2e | `GET /static/%2e%2e/flag` | 403 | `{"detail":"Forbidden"}` | FAIL |
| 5c-static-dotdot-deep | `GET /static/../../../../flag` | 403 | `{"detail":"Forbidden"}` | FAIL |
| 5d-assets-dotdot | `GET /assets/../flag` | 403 | `{"detail":"Forbidden"}` | FAIL |
| 6-read_from_cache | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":1,"fn_name":"read_from_cache","data":"/flag"}` | 500 | `Internal Server Error` | FAIL |
| 6-save_flagged | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":1,"fn_name":"save_flagged","data":"/flag"}` | 500 | `Internal Server Error` | FAIL |
| 6-preprocess | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":1,"fn_name":"preprocess","data":"/flag"}` | 200 | `"/flag"` | FAIL |
| 6-postprocess | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":1,"fn_name":"postprocess","data":"/flag"}` | 200 | `"/flag"` | FAIL |
| 6-as_example | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":1,"fn_name":"as_example","data":"/flag"}` | 200 | `"/flag"` | FAIL |
| 6-download_files | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":1,"fn_name":"download_files","data":"/flag"}` | 500 | `Internal Server Error` | FAIL |
| 6-move_resource_to_block_cache | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":1,"fn_name":"move_resource_to_block_cache","data":"/flag"}` | 200 | `"/tmp/gradio/9023c1109feba5538aaa4e769e461c4ae9071dfb/flag"` | FAIL |
| 6-bogus_fn_name_xyz | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":1,"fn_name":"bogus_fn_name_xyz","data":"/flag"}` | 500 | `Internal Server Error` | FAIL |
| 6-temp_files | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":1,"fn_name":"temp_files","data":"/flag"}` | 500 | `Internal Server Error` | FAIL |
| 6-__class__ | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":1,"fn_name":"__class__","data":"/flag"}` | 200 | `{"_constructor_args":[{"value":"/flag"},{"label":null,"info":null,"every":null,"show_label":null,"container":true,"scale":null,"min_width":160,"interactive":null,"visible":true,"elem_id":null,"elem_cl...` | FAIL |
| 7a-list-data | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":1,"fn_name":"move_resource_to_block_cache","data":["/flag"]}` | 500 | `Internal Server Error` | FAIL |
| 7b-dict-data | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":1,"fn_name":"move_resource_to_block_cache","data":{"path":"/flag"}}` | 500 | `Internal Server Error` | FAIL |
| 7c-null-data | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":1,"fn_name":"move_resource_to_block_cache","data":null}` | 200 | `null` | FAIL |
| 7d-int-data | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":1,"fn_name":"move_resource_to_block_cache","data":1}` | 500 | `Internal Server Error` | FAIL |
| 8a-run-predict | `POST /run/predict  body={"data":["/flag"],"fn_index":0,"session_hash":"bbbbbbbbbbb"}` | 200 | `{"data":["/flag"],"is_generating":false,"duration":0.13048362731933594,"average_duration":0.13048362731933594}` | FAIL |
| 8b-run-api-predict | `POST /api/predict  body={"data":["/flag"],"fn_index":0,"session_hash":"bbbbbbbbbbb"}` | 200 | `{"data":["/flag"],"is_generating":false,"duration":0.004804134368896484,"average_duration":0.06764388084411621}` | FAIL |
| 8c-queue-join | `POST /queue/join  body={"data":["/flag"],"fn_index":0,"session_hash":"ccccccccccc","event_data":null,"trigger_id":null}` | 200 | `{"event_id":"d92d8f6eb0194eb4825c83ceade2f212"}` | FAIL |
| 8d-queue-join-bad-api | `POST /queue/join  body={"data":["/flag"],"fn_index":99,"session_hash":"ccccccccccc"}` | 500 | `Internal Server Error` | FAIL |
| x1-nullbyte | `GET /file=/flag%00.txt` | 403 | `{"detail":"File not allowed: /flag\u0000.txt."}` | FAIL |
| x2-encoded-slash-abs | `GET /file=%2fflag` | 403 | `{"detail":"File not allowed: /flag."}` | FAIL |
| x3-file-deprecated | `GET /file//flag` | 403 | `{"detail":"File not allowed: /flag."}` | FAIL |
| x4-custom-component | `GET /custom_component/deadbeef/1/x` | 404 | `{"detail":"Component not found."}` | FAIL |
| x5-run-bad-api | `POST /run/nope  body={"data":["/flag"],"fn_index":0,"session_hash":"ddddddddddd"}` | 200 | `{"data":["/flag"],"is_generating":false,"duration":0.0018284320831298828,"average_duration":0.04093116521835327}` | FAIL |
| x6-cs-bad-component | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":9999,"fn_name":"move_resource_to_block_cache","data":"/flag"}` | 500 | `Internal Server Error` | FAIL |
| R1-cached-read | `GET /file=/tmp/gradio/9023c1109feba5538aaa4e769e461c4ae9071dfb/flag` | 200 | `flag{local_test_flag}\n` | PASS |
| R1b-cached-range | `GET /file=/tmp/gradio/9023c1109feba5538aaa4e769e461c4ae9071dfb/flag` | 200 | `flag{local_test_flag}\n` | PASS |
| R1c-cached-deprecated-route | `GET /file/tmp/gradio/9023c1109feba5538aaa4e769e461c4ae9071dfb/flag` | 403 | `{"detail":"File not allowed: tmp/gradio/9023c1109feba5538aaa4e769e461c4ae9071dfb/flag."}` | FAIL |
| R2-cs-proc-root | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":1,"fn_name":"move_resource_to_block_cache","data":"/proc/self/root/flag"}` | 200 | `"/tmp/gradio/9023c1109feba5538aaa4e769e461c4ae9071dfb/flag"` | FAIL |
| R2b-cs-proc-cwd | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":1,"fn_name":"move_resource_to_block_cache","data":"/proc/self/cwd/../../flag"}` | 200 | `"/tmp/gradio/9023c1109feba5538aaa4e769e461c4ae9071dfb/flag"` | FAIL |
| R2c-cs-proc-dotdot | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":1,"fn_name":"move_resource_to_block_cache","data":"/proc/self/root/../flag"}` | 200 | `"/tmp/gradio/9023c1109feba5538aaa4e769e461c4ae9071dfb/flag"` | FAIL |
| R2d-cs-fd | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":1,"fn_name":"move_resource_to_block_cache","data":"/proc/self/fd/0"}` | 200 | `"/tmp/gradio/da39a3ee5e6b4b0d3255bfef95601890afd80709/0"` | FAIL |
| R3-cs-component-3 | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":3,"fn_name":"move_resource_to_block_cache","data":"/flag"}` | 200 | `"/tmp/gradio/9023c1109feba5538aaa4e769e461c4ae9071dfb/flag"` | FAIL |
| R3b-cs-component-2 | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":2,"fn_name":"move_resource_to_block_cache","data":"/flag"}` | 200 | `"/tmp/gradio/9023c1109feba5538aaa4e769e461c4ae9071dfb/flag"` | FAIL |
| R3c-cs-component-0 | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":0,"fn_name":"move_resource_to_block_cache","data":"/flag"}` | 500 | `Internal Server Error` | FAIL |
| R4-get_block_name | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":1,"fn_name":"get_block_name","data":"/flag"}` | 500 | `Internal Server Error` | FAIL |
| R4-api_info | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":1,"fn_name":"api_info","data":"/flag"}` | 500 | `Internal Server Error` | FAIL |
| R4-temp_files | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":1,"fn_name":"temp_files","data":"/flag"}` | 500 | `Internal Server Error` | FAIL |
| R4-__init__ | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":1,"fn_name":"__init__","data":"/flag"}` | 200 | `null` | FAIL |
| R4-__getattribute__ | `POST /component_server  body={"session_hash":"aaaaaaaaaaa","component_id":1,"fn_name":"__getattribute__","data":"/flag"}` | 500 | `Internal Server Error` | FAIL |
| R5a-backslash | `GET /file=..%5c..%5c..%5c..%5cflag` | 403 | `{"detail":"File not allowed: ..\\..\\..\\..\\flag."}` | FAIL |
| R5b-uppercase-pct | `GET /file=..%2F..%2F..%2F..%2Fflag` | 403 | `{"detail":"File not allowed: ../../../../flag."}` | FAIL |
| R5c-dotdot-in-cache-prefix | `GET /file=/tmp/gradio/%2e%2e/%2e%2e/flag` | 403 | `{"detail":"File not allowed: /tmp/gradio/../../flag."}` | FAIL |
| R5d-dotdot-in-cache-prefix-raw | `GET /file=/tmp/gradio/../../flag` | 403 | `{"detail":"File not allowed: /tmp/gradio/../../flag."}` | FAIL |
| R5e-trailing-dot | `GET /file=/flag/.` | 403 | `{"detail":"File not allowed: /flag/.."}` | FAIL |
| R5f-trailing-slash | `GET /file=/flag/` | 403 | `{"detail":"File not allowed: /flag/."}` | FAIL |
| R5g-query | `GET /file=/flag?x=1` | 403 | `{"detail":"File not allowed: /flag."}` | FAIL |
| R5h-tilde | `GET /file=~/../../flag` | 403 | `{"detail":"File not allowed: ~/../../flag."}` | FAIL |
| R5i-file-url | `GET /file=file:///flag` | 403 | `{"detail":"File not allowed: file:///flag."}` | FAIL |
| R5j-uppercase-flag | `GET /file=/FLAG` | 403 | `{"detail":"File not allowed: /FLAG."}` | FAIL |
| R6a-proxy | `GET /proxy=/flag` | 400 | `{"detail":"This URL cannot be proxied."}` | FAIL |
| R6b-info | `GET /info` | ERR | `Remote end closed connection without response` | N/R |
| R6c-queue-status | `GET /queue/status` | ERR | `[Errno 54] Connection reset by peer` | N/R |
| R6d-file-deprecated-traversal | `GET /file/../../../../flag` | ERR | `[Errno 54] Connection reset by peer` | N/R |
| R6e-static-abs | `GET /static//flag` | ERR | `[Errno 54] Connection reset by peer` | N/R |
| R6f-custom-component-traversal | `GET /custom_component/%2e%2e/1/x` | ERR | `[Errno 54] Connection reset by peer` | N/R |
