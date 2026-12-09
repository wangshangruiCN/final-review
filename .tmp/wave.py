from PIL import Image
import numpy as np
im = Image.open('.tmp/mock/p4-wave.png').convert('L')
a = np.array(im)
H,W = a.shape
print('size', W, H)
# find dark pixel bbox in region x>560
reg = a[:, 560:]
ys,xs = np.where(reg < 120)
print('bbox y', ys.min(), ys.max(), 'x', xs.min()+560, xs.max()+560)
# column profile: for each x, list dark y runs
def runs(col, lo, hi):
    idx = np.where(a[lo:hi, col] < 120)[0] + lo
    out=[]
    if len(idx)==0: return out
    s=idx[0]; p=idx[0]
    for i in idx[1:]:
        if i-p>2:
            out.append((s,p)); s=i
        p=i
    out.append((s,p))
    return out
for x in range(600, 1340, 20):
    print(x, runs(x, 240, 858))
