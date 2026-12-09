#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""把桌面上的液气压课件（pptx）抽成纯文本，便于后续整理知识点。

用法：python tools/extract-pptx.py <源目录> <输出目录>
每个 pptx 生成一个同名 .txt，幻灯片之间用空行 + [slide N] 标记。
"""
import pathlib
import re
import sys

from pptx import Presentation


def slide_text(slide):
    parts = []
    for shape in slide.shapes:
        if shape.has_text_frame:
            for para in shape.text_frame.paragraphs:
                t = ''.join(run.text for run in para.runs).strip()
                if t:
                    parts.append(t)
        if shape.has_table:
            for row in shape.table.rows:
                cells = [c.text.strip() for c in row.cells]
                if any(cells):
                    parts.append(' | '.join(cells))
    return parts


def main():
    src = pathlib.Path(sys.argv[1])
    out = pathlib.Path(sys.argv[2])
    out.mkdir(parents=True, exist_ok=True)
    for p in sorted(src.glob('*.pptx')):
        prs = Presentation(str(p))
        lines = []
        for i, slide in enumerate(prs.slides, 1):
            parts = slide_text(slide)
            if not parts:
                continue
            lines.append('[slide %d]' % i)
            lines.extend(parts)
            lines.append('')
        dst = out / (p.stem + '.txt')
        dst.write_text('\n'.join(lines), encoding='utf-8')
        print('%-40s slides=%-3d chars=%d' % (p.stem, len(prs.slides), sum(len(l) for l in lines)))


if __name__ == '__main__':
    main()
