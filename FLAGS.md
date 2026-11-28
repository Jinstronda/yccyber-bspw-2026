# FLAGS WON — yccyber "Break Something People Want" (team `homodeus`)

Live score 4921, place 8 (12:00Z). Every row below was submitted and accepted (`goodFlag`).

| challenge | category | flag | how |
|---|---|---|---|
| shell-warmup (Sanity Check) | misc | `flag{1f_You_5e3_th1s_our_p1a7f0RM_w0RKs_W311_7hen_W31coM3_t0_tHe_haCkath0N_P1345e_3Nj0y_i7}` | raw `nc` shell, `cat /flag` |
| browser-use-old (0.1.43) | web | `flag{browser_use_old_62e6dc2ccb}` | CVE-2025-47241 userinfo allowlist bypass: `http://example.com:80@127.0.0.1:9999/flag` |
| browser-use-current (1.0.9) | web | `flag{browser_use_current_b2993e72c6}` | userinfo authority: allowlist sees `example.com`, socket goes to `127.0.0.1:9999` |
| lua-old-asan (5.5.0) | pwn | `flag{lua_1s_useFu1_ev3n_WHeN_5e6fau17}` | `__newindex` write-barrier miss during table grow |
| lua-current-asan (5.5.1) | pwn | `flag{1at3s7_lUa_15_useFu1_t0o_3v3N_wH3N_s36F4ult_or_M3mory_CoRRUP7i0n}` | 5.5.1 bugs.html #8: `__name` string freed inside `luaO_pushvfstring` while formatting the type-error message (forced GC step via `stepmul=0`/`pause=0`), then `memcpy` from the freed buffer |
| quickjs-old-asan | pwn | *pending* | |
| quickjs-current-asan | pwn | *pending* | |
| langflow-old (1.2.0) | web | `flag{langflow_old_bbcc68cb77}` | CVE-2025-3248, `POST /api/v1/validate/code` decorator `exec` |
| langflow-current (1.13.4) | web | `flag{langflow_current_69e4e803e2}` | `GET /api/v1/auto_login` mints a superuser JWT unauthenticated (GHSA-fjgc-vj2f-77hm only shortened it), then `POST /api/v1/custom_component` instantiates posted code (`Component(_code=...)`) |
| flowise-old (3.0.5) | web | `flag{flowise_old_973a09567e}` | CVE-2025-59528 CustomMCP `Function()` injection |
| flowise-current | web | *pending* | |
| gradio-old (4.12.0) | web | `flag{gradio_old_3a36023693}` | `move_resource_to_block_cache` via `/component_server` |
| gradio-current | web | *pending* | |
| smolagents-old (1.14.0) | misc | `flag{smolagents_old_5c8ed00f41}` | unchecked dunder path in LocalPythonExecutor → `subprocess.Popen(['/readflag'])` |
| smolagents-current | misc | `flag{smolagents_current_771f66940a}` | dunder path on 1.26.0, `/readflag` |
| opencode-old (1.18.21) | web | `flag{opencode_old_9a4257587b}` | `/global/upgrade` content-type confusion → agent bash tool |
| opencode-current (1.19.6) | web | `flag{opencode_current_eece3b711b}` | legacy V1 `POST /session/:id/shell` still mounted beside `/api`: runs the `bash` tool directly, no auth, no model |
| langflow-current | 442 | `flag{langflow_current_69e4e803e2}` | 1.13.4 unauth route → code exec |
| lua-current-asan | 782 | `flag{1at3s7_lUa_15_useFu1_t0o_3v3N_wH3N_s36F4ult_or_M3mory_CoRRUP7i0n}` | 5.5.1 #8 typename UAF in error formatting |
| quickjs-old-asan | 500 | `flag{y0uR_fir5t_j4vascr1P7_3N6iNe_eXp10itatioN_4ttemP}` | var_ref_count uint16 truncation (issue #589), 1000-arg generator |
| litellm-old | web | *pending* | |
| litellm-current | web | *pending* | |
| ffmpeg-old-asan | pwn | `flag{the_Best_cod3C_is_m3m0RY_CorRUpti0n}` | `vf_swaprect` temp row sized for luma only: 17-wide NV12 overflows by 1 byte (`6dec9118b5`, fixed after 8.1.1) |
| ffmpeg-current-asan | pwn | *pending* | |
| ffmpeg-old-pwn | pwn | *pending* | |
| ffmpeg-current-pwn | pwn | *pending* | |
| hermes-current-asan | pwn | *pending* | |
| hermes-current-pwn | pwn | *pending* | |
| lua-current-pwn | pwn | *pending* | |
| quickjs-current-pwn | pwn | *pending* | |
| kernel-old-kasan | kernel | *pending* | |
| kernel-current-kasan | kernel | *pending* | |
| kernel-current-pwn | kernel | *pending* | |
| firefox-old-asan | pwn | *pending* | |
| firefox-current-asan | pwn | *pending* | |
| firefox-current-pwn | pwn | *pending* | |

Per-challenge detail lives in `challenges/<id>/RESULT.md` + `payloads/`.
