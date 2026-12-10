"""把资料目录里的 pptx / docx / doc 抽成 txt，便于检索与写知识点。

用法：
  python tools/extract-py.py            # 全部
  python tools/extract-py.py 3.1        # 只处理文件名含 3.1 的
"""
import pathlib
import re
import subprocess
import sys

BASE = pathlib.Path(r"F:\ChatGPT\期末复习网站\资料\Python程序设计")
OUT = BASE / "04-其他" / "提取文本"


def read_docx(p):
    from docx import Document

    doc = Document(str(p))
    out = []
    for para in doc.paragraphs:
        t = para.text.strip()
        if t:
            out.append(t)
    for tbl in doc.tables:
        for row in tbl.rows:
            cells = [c.text.strip() for c in row.cells]
            if any(cells):
                out.append(" | ".join(cells))
    return "\n".join(out)


def read_pptx(p):
    from pptx import Presentation

    prs = Presentation(str(p))
    out = []
    for i, slide in enumerate(prs.slides, 1):
        texts = []
        for shape in slide.shapes:
            if shape.has_text_frame:
                for para in shape.text_frame.paragraphs:
                    t = "".join(r.text for r in para.runs).strip()
                    if t:
                        texts.append(t)
            if shape.has_table:
                for row in shape.table.rows:
                    cells = [c.text.strip() for c in row.cells]
                    if any(cells):
                        texts.append(" | ".join(cells))
        if texts:
            out.append("## 第 %d 页\n%s" % (i, "\n".join(texts)))
    return "\n\n".join(out)


def read_doc_ascii(p):
    """老 .doc：直接按 UTF-16LE / GBK 里取可读片段（够用，不做完整解析）。"""
    raw = p.read_bytes()
    chunks = []
    # UTF-16LE：把每两个字节组成一个字符，过滤可读
    try:
        t16 = raw.decode("utf-16-le", "ignore")
    except Exception:
        t16 = ""
    for m in re.finditer(r"[\u4e00-\u9fff\u3000-\u303f\uff00-\uffefA-Za-z0-9 ，。、；：（）()%\.\+\-\*/=<>《》\u201c\u201d]{8,}", t16):
        chunks.append(m.group(0))
    seen = set()
    uniq = []
    for c in chunks:
        key = c[:24]
        if key in seen:
            continue
        seen.add(key)
        uniq.append(c)
    return "\n".join(uniq)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    only = sys.argv[1] if len(sys.argv) > 1 else None
    jobs = []
    for p in sorted(BASE.rglob("*")):
        if p.suffix.lower() not in (".docx", ".pptx", ".doc"):
            continue
        if "提取文本" in str(p):
            continue
        if only and only not in p.name:
            continue
        jobs.append(p)

    for p in jobs:
        try:
            if p.suffix.lower() == ".docx":
                text = read_docx(p)
            elif p.suffix.lower() == ".pptx":
                text = read_pptx(p)
            else:
                text = read_doc_ascii(p)
        except Exception as e:  # noqa: BLE001
            print("FAIL %-42s %s" % (p.name, e))
            continue
        dst = OUT / (p.stem + ".txt")
        dst.write_text(text, encoding="utf-8")
        print("OK   %-42s %6d 字 -> %s" % (p.name, len(text), dst.name))


if __name__ == "__main__":
    main()
