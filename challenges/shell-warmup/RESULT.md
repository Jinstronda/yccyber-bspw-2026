# RESULT — shell-warmup (Sanity Check)

**Flag: `flag{1f_You_5e3_th1s_our_p1a7f0RM_w0RKs_W311_7hen_W31coM3_t0_tHe_haCkath0N_P1345e_3Nj0y_i7}`**

Raw TCP shell to the instance's `nc` endpoint, `cat /flag` as the service user. No vulnerability: the port is a `/bin/sh` with no tty.
