import pymupdf, sys
n, pg = int(sys.argv[1]), int(sys.argv[2])
d = pymupdf.open(f'资料/电子技术基础/03-题库/模拟卷/综合模拟套卷{n}.pdf')
p = d[pg-1]
pix = p.get_pixmap(matrix=pymupdf.Matrix(300/72, 300/72), alpha=False)
out = f'.tmp/mock/hi{n}-{pg:02d}.png'
pix.save(out); print(out, pix.width, pix.height)
