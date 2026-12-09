import sys, numpy as np
from PIL import Image
p=sys.argv[1]
im=Image.open(p).convert('L')
a=np.array(im)<128
H,W=a.shape
def runs(line, minlen):
    out=[];s=None
    for i,v in enumerate(line):
        if v and s is None: s=i
        if not v and s is not None:
            if i-s>=minlen: out.append((s,i-1))
            s=None
    if s is not None and len(line)-s>=minlen: out.append((s,len(line)-1))
    return out
# horizontal segments: rows where a long run exists; merge adjacent rows with same run
print("W,H",W,H)
hs=[]
for y in range(H):
    for (x0,x1) in runs(a[y],45):
        hs.append((y,x0,x1))
# merge rows
hs.sort()
merged=[]
for (y,x0,x1) in hs:
    placed=False
    for m in merged:
        if abs(m[0][-1]-y)<=2 and abs(m[1]-x0)<6 and abs(m[2]-x1)<6:
            m[0].append(y); m[1]=min(m[1],x0); m[2]=max(m[2],x1); placed=True; break
    if not placed: merged.append([[y],x0,x1])
print("--- HORIZ ---")
for m in merged:
    print(f"y={int(np.mean(m[0]))} x={m[1]}..{m[2]} len={m[2]-m[1]}")
vs=[]
for x in range(W):
    for (y0,y1) in runs(a[:,x],45):
        vs.append((x,y0,y1))
vs.sort()
mv=[]
for (x,y0,y1) in vs:
    placed=False
    for m in mv:
        if abs(m[0][-1]-x)<=2 and abs(m[1]-y0)<6 and abs(m[2]-y1)<6:
            m[0].append(x); m[1]=min(m[1],y0); m[2]=max(m[2],y1); placed=True; break
    if not placed: mv.append([[x],y0,y1])
print("--- VERT ---")
for m in mv:
    print(f"x={int(np.mean(m[0]))} y={m[1]}..{m[2]} len={m[2]-m[1]}")
