# -*- coding: utf-8 -*-
"""把桌面「资源」里的 docx/pptx/pdf 统一抽成文本，便于后续检索。"""
import pathlib
import re
import sys

SRC = pathlib.Path(r"C:\Users\G15\Desktop\资源")
OUT = pathlib.Path(r"F:\ChatGPT\期末复习网站\资料\电子技术基础\04-其他\提取文本")


def safe(name):
    return re.sub(r'[\\/:*?"<>|]', '_', name)


def docx_text(path):
    from docx import Document
    doc = Document(str(path))
    parts = []
    for p in doc.paragraphs:
        t = p.text.strip()
        if t:
            parts.append(t)
    for tb in doc.tables:
        for row in tb.rows:
            cells = [c.text.strip().replace("\n", " ") for c in row.cells]
            if any(cells):
                parts.append(" | ".join(cells))
    return "\n".join(parts)


def pptx_text(path):
    from pptx import Presentation
    prs = Presentation(str(path))
    parts = []
    for i, slide in enumerate(prs.slides, 1):
        texts = []
        for shape in slide.shapes:
            if shape.has_text_frame:
                for p in shape.text_frame.paragraphs:
                    t = "".join(r.text for r in p.runs).strip()
                    if t:
                        texts.append(t)
            if getattr(shape, "has_table", False) and shape.has_table:
                for row in shape.table.rows:
                    cells = [c.text.strip().replace("\n", " ") for c in row.cells]
                    if any(cells):
                        texts.append(" | ".join(cells))
        if texts:
            parts.append("[slide %d] %s" % (i, " / ".join(texts)))
    return "\n".join(parts)


def pdf_text(path):
    import pymupdf
    doc = pymupdf.open(str(path))
    parts = []
    for i, page in enumerate(doc, 1):
        t = page.get_text("text").strip()
        if t:
            parts.append("[p%d]\n%s" % (i, t))
    return "\n".join(parts)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    jobs = []
    for p in SRC.rglob("*"):
        if not p.is_file():
            continue
        ext = p.suffix.lower()
        if ext == ".docx":
            jobs.append((p, docx_text))
        elif ext == ".pptx":
            jobs.append((p, pptx_text))
        elif ext == ".pdf":
            jobs.append((p, pdf_text))

    for path, fn in jobs:
        rel = path.relative_to(SRC)
        target = OUT / (safe(str(rel).replace("\\", "__")) + ".txt")
        if target.exists() and target.stat().st_size > 0:
            print("skip", target.name)
            continue
        try:
            text = fn(path)
        except Exception as exc:  # noqa: BLE001
            print("FAIL", rel, exc)
            continue
        target.write_text(text, encoding="utf-8")
        print("ok  %-70s %6d chars" % (target.name, len(text)))


if __name__ == "__main__":
    main()
