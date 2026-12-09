import sys, numpy as np
from PIL import Image
p=sys.argv[1]; k=int(sys.argv[2]) if len(sys.argv)>2 else 9
a=np.array(Image.open(p).convert('L'))<128
H,W=a.shape
# integral image for fast all-black window test
ii=np.zeros((H+1,W+1),dtype=np.int32)
ii[1:,1:]=np.cumsum(np.cumsum(a,axis=0),axis=1)
r=k//2
cand=[]
for y in range(r,H-r):
    for x in range(r,W-r):
        s=ii[y+r+1,x+r+1]-ii[y-r,x+r+1]-ii[y+r+1,x-r]+ii[y-r,x-r]
        if s==k*k:
            cand.append((x,y))
# cluster
cand.sort(); clusters=[]
for (x,y) in cand:
    placed=False
    for c in clusters:
        if abs(c[0]/c[2]-x)<12 and abs(c[1]/c[2]-y)<12:
            c[0]+=x;c[1]+=y;c[2]+=1;placed=True;break
    if not placed: clusters.append([x,y,1])
print("dots(k=%d):"%k)
for c in sorted(clusters,key=lambda c:(c[1]/c[2],c[0]/c[2])):
    print(f"  x={int(c[0]/c[2])} y={int(c[1]/c[2])} px={c[2]}")
