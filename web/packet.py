"""FDR1 is numeric data, never code. Parse strictly before inlining in the local demo."""
import re
def decode(data):
    if len(data)>64000 or not data.startswith(b"FDR1 41 1200 64 "):
        raise ValueError("unknown header")
    words=iter(data.decode("ascii").split(" ")[4:])
    def number(lo,hi):
        field=next(words,"")
        if not re.fullmatch(r"-?(0|[1-9][0-9]{0,5})",field) or not lo<=int(field)<=hi:
            raise ValueError("invalid field "+field[:18])
        return int(field)
    mark=next(words,"")
    if not re.fullmatch("[0123]{1024}",mark):raise ValueError("tile")
    field=[number(0,11000) for _ in range(41**2)]
    step=[[number(-1080,1080),number(0,670),number(0,140),number(-110,110)] for _ in range(64)]
    pieces=[]
    for i in range(number(1,128)):
        n,m=number(0,2),number(0,5)
        pos=[number(-600,600) for _ in range(3)]
        dims=[number(1,800) for _ in range(3)]
        pieces.append([n,m,*pos,*dims,number(0,min(dims)//2)])
    if next(words,None)!=None:raise ValueError("packet tail")
    return dict(mark=mark,height=field,step=step,parts=pieces)
