import pymupdf, os
os.makedirs('.tmp/mock', exist_ok=True)
for n in [2,3,4,5]:
    p = f'资料/电子技术基础/03-题库/模拟卷/综合模拟套卷{n}.pdf'
    d = pymupdf.open(p)
    for i, pg in enumerate(d):
        pix = pg.get_pixmap(matrix=pymupdf.Matrix(150/72, 150/72), alpha=False)
        out = f'.tmp/mock/mock{n}-{i+1:02d}.png'
        pix.save(out)
        print(out, pix.width, pix.height)
    d.close()
