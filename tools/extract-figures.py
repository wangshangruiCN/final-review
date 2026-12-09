#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""自动找出 PDF 每页上的图（矢量线条 + 位图），裁成 PNG 并打印 y 区间，
方便按题号对应。用法：python tools/extract-figures.py <pdf> <first> <last>

输出：assets/img/control/pNN-k.png，并打印 "pNN  y0-y1  w x h"
"""
import sys
import pathlib

import pymupdf
from PIL import Image

WHITE = 246
MIN_H = 30  # 太扁的簇（下划线、箭头）不算图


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
        return None
    pad = 8
    box = (max(0, left - pad), max(0, top - pad), min(w, right + pad), min(h, bottom + pad))
    img.crop(box).save(path)
    return box


def clusters(rects, gap=14):
    out = []
    for r in sorted(rects, key=lambda r: r.y0):
        placed = False
        for c in out:
            if not (r.y1 < c.y0 - gap or r.y0 > c.y1 + gap):
                c.y0 = min(c.y0, r.y0); c.y1 = max(c.y1, r.y1)
                c.x0 = min(c.x0, r.x0); c.x1 = max(c.x1, r.x1)
                placed = True
                break
        if not placed:
            out.append(pymupdf.Rect(r))
    for c in out:
        c.y0 = min(c.y0, c.y1 - 1)
    return out


def main(argv):
    pdf, first, last = argv[1], int(argv[2]), int(argv[3])
    doc = pymupdf.open(pdf)
    outdir = pathlib.Path("assets/img/control")
    outdir.mkdir(parents=True, exist_ok=True)
    for no in range(first, last + 1):
        page = doc[no - 1]
        rects = [d["rect"] for d in page.get_drawings()]
        for info in page.get_image_info():
            rects.append(pymupdf.Rect(info["bbox"]))
        groups = [c for c in clusters(rects) if c.height >= MIN_H and c.width > 60]
        k = 0
        for c in groups:
            k += 1
            clip = pymupdf.Rect(max(0, c.x0 - 12), max(0, c.y0 - 12), min(page.rect.width, c.x1 + 12), min(page.rect.height, c.y1 + 12))
            name = "p%02d-%d.png" % (no, k)
            pix = page.get_pixmap(dpi=260, clip=clip)
            path = outdir / name
            pix.save(path)
            box = trim(path)
            if box is None:
                path.unlink()
                k -= 1
                continue
            print("p%02d  y %4.0f-%-4.0f  %s" % (no, clip.y0, clip.y1, name))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
