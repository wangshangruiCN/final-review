#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""PDF 页面截图工具：按 y 区间裁一张图，并自动去掉四周白边。

用法：
  python tools/crop-figure.py <pdf> <page> <y0> <y1> <out.png> [x0 x1]

page 从 1 开始；y0/y1 是 PDF 点（1/72 英寸）；不给 x0/x1 就用整页宽。
"""
import sys
import pathlib

import pymupdf
from PIL import Image

WHITE = 246


def trim(path):
    img = Image.open(path).convert("RGB")
    w, h = img.size
    px = img.load()
    left, top, right, bottom = w, h, 0, 0
    for y in range(h):
        for x in range(w):
            r, g, b = px[x, y]
            if r < WHITE or g < WHITE or b < WHITE:
                left = min(left, x); right = max(right, x)
                top = min(top, y); bottom = max(bottom, y)
    if right <= left or bottom <= top:
        return path
    pad = 6
    box = (max(0, left - pad), max(0, top - pad), min(w, right + pad), min(h, bottom + pad))
    img.crop(box).save(path)
    return path


def main(argv):
    pdf, page_no, y0, y1, out = argv[1], int(argv[2]), float(argv[3]), float(argv[4]), argv[5]
    doc = pymupdf.open(pdf)
    page = doc[page_no - 1]
    x0 = float(argv[6]) if len(argv) > 6 else 0
    x1 = float(argv[7]) if len(argv) > 7 else page.rect.width
    pix = page.get_pixmap(dpi=300, clip=pymupdf.Rect(x0, y0, x1, y1))
    path = pathlib.Path(out)
    path.parent.mkdir(parents=True, exist_ok=True)
    pix.save(path)
    trim(path)
    img = Image.open(path)
    print("%s  %dx%d  %.1f KB" % (path.name, img.size[0], img.size[1], path.stat().st_size / 1024))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
