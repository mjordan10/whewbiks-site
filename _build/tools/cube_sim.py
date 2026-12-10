import itertools
def rot(v,axis,q):
    x,y,z=v
    for _ in range(q%4):  # +90 about axis
        if axis==0: x,y,z=x,-z,y
        elif axis==1: x,y,z=z,y,-x
        else: x,y,z=-y,x,z
    return (x,y,z)
FACEN={'U':(0,1,0),'D':(0,-1,0),'R':(1,0,0),'L':(-1,0,0),'F':(0,0,1),'B':(0,0,-1)}
NF={v:k for k,v in FACEN.items()}
COL={'U':'Y','D':'W','F':'G','B':'B','R':'R','L':'O'}  # yellow on top, green front
def solved():
    st=[]
    for f,n in FACEN.items():
        ax=[i for i in range(3) if n[i]][0]
        others=[i for i in range(3) if i!=ax]
        for a in (-1,0,1):
            for b in (-1,0,1):
                p=[0,0,0]; p[ax]=n[ax]; p[others[0]]=a; p[others[1]]=b
                st.append((tuple(p),n,COL[f]))
    return st
# axis, layers, quarter turns (+90 count) for clockwise
SPEC={'R':(0,{1},-1),'L':(0,{-1},1),'U':(1,{1},-1),'D':(1,{-1},1),'F':(2,{1},-1),'B':(2,{-1},1),
 'M':(0,{0},1),'E':(1,{0},1),'S':(2,{0},-1),'r':(0,{0,1},-1),'l':(0,{-1,0},1),'u':(1,{0,1},-1),'f':(2,{0,1},-1),
 'x':(0,{-1,0,1},-1),'y':(1,{-1,0,1},-1),'z':(2,{-1,0,1},-1)}
def move(st,m):
    ax,lay,q=SPEC[m[0]]
    k={'':1,"'":-1,'2':2}[m[1:]]
    out=[]
    for p,n,c in st:
        if p[ax] in lay: p=rot(p,ax,q*k); n=rot(n,ax,q*k)
        out.append((p,n,c))
    return out
def apply(st,alg):
    for m in alg.split(): st=move(st,m)
    return st
def inv(alg):
    r=[]
    for m in reversed(alg.split()):
        if m.endswith('2'): r.append(m)
        elif m.endswith("'"): r.append(m[:-1])
        else: r.append(m+"'")
    return ' '.join(r)
def face(st,f):
    n=FACEN[f]; return {p:c for p,nn,c in st if nn==n}
def center(st,f): return face(st,f)[FACEN[f]]
def is_solved(st):
    return all(len(set(face(st,f).values()))==1 for f in FACEN)
def f2l_ok(st):
    # D face all same; side faces rows y<=0 equal center
    if len(set(face(st,'D').values()))!=1: return False
    for f in 'FRBL':
        fc=face(st,f); c=fc[FACEN[f]]
        if any(col!=c for p,col in fc.items() if p[1]<=0): return False
    return True
def top_oriented(st):
    c=center(st,'U'); return all(v==c for v in face(st,'U').values())
def describe_top(st):
    # where do top-layer U-colored stickers point? returns grid of top + side top rows
    c=center(st,'U'); res={}
    for p,n,col in st:
        if p[1]==1 and col==c: res[p]=NF[n]
    return res
def auf_solved(st):
    for k in ['', 'U','U2',"U'"]:
        s=apply(st,k) if k else st
        if is_solved(s): return k or 'none'
    return None

# Example: check that an algorithm keeps the first two layers and orients the top
#   from cube_sim import *; st = apply(solved(), inv("R U R' U R U2 R'")); print(f2l_ok(st), describe_top(st))
#   apply(st, "R U R' U R U2 R'") -> top_oriented(...) should be True
# Colors: yellow on top (U), white bottom, green front, red right.
