"""解析《电子技术基础（I）资料汇编》里的作业与考试题，并抽出 docx 内嵌电路图。

输出：
  assets/data/bank/eda-exam.json   题目数组
  assets/img/eda/*.png             与题目关联的插图（原题附图）

题源标注：source = "作业1（半导体）· Q3" / "考试一 组合门电路测试 · Q5"
"""
import json
import pathlib
import re
import unicodedata

from docx import Document

SRC = pathlib.Path(r"C:\Users\G15\Desktop\资源")
DOCX = SRC / "电子技术基础（I）资料汇编（大纲+教案+作业+考试）.docx"
OUT_JSON = pathlib.Path(r"F:\ChatGPT\期末复习网站\assets\data\bank\eda-exam.json")
IMG_DIR = pathlib.Path(r"F:\ChatGPT\期末复习网站\assets\img\eda")

Q_RE = re.compile(r"^Q(\d+)（([\d.]+)分）\s*(.*)$")
OPT_RE = re.compile(r"^([A-H])\.\s*(.*)$")
ANS_RE = re.compile(r"^【正确答案：(.*)】$")
SECTION_RE = re.compile(r"^[一二三四五六七八九]、(单选题|多选题|判断题|填空题|计算题|简答题|绘图题)")
BLOCK_RE = re.compile(r"^(作业|考试)\s*([0-9]+|[一二三四五六七八九十])\s*[\u3000\s]*(.*)$")

TYPE_MAP = {
    "单选题": "single",
    "多选题": "multi",
    "判断题": "judge",
    "填空题": "fill",
    "计算题": "calc",
    "简答题": "short",
    "绘图题": "calc",
}


def norm(text):
    text = unicodedata.normalize("NFKC", text or "")
    return re.sub(r"[\s，。、；：（）()【】\[\]？?“”\"'·—\-]+", "", text)


def clean(text):
    return re.sub(r"\s+", " ", (text or "")).strip()


def parse_blocks(lines):
    """把正文按 作业N / 考试一 切块。"""
    blocks = []
    cur = None
    for raw in lines:
        line = raw.rstrip()
        m = BLOCK_RE.match(line)
        if m and len(line.strip()) <= 40 and "成绩" not in line and "设计" not in line:
            kind = "homework" if m.group(1) == "作业" else "exam"
            name = clean(m.group(3)) or (m.group(1) + m.group(2))
            cur = {"kind": kind, "no": m.group(2), "name": name, "lines": []}
            blocks.append(cur)
            continue
        if cur is not None:
            cur["lines"].append(line)
    return blocks


def parse_questions(block):
    qtype = None
    items = []
    cur = None

    def flush():
        nonlocal cur
        if cur and cur["stem"]:
            items.append(cur)
        cur = None

    for line in block["lines"]:
        s = line.strip()
        if not s:
            continue
        m = SECTION_RE.match(s)
        if m:
            flush()
            qtype = TYPE_MAP.get(m.group(1), "single")
            continue

        m = Q_RE.match(s)
        if m:
            flush()
            cur = {
                "num": int(m.group(1)),
                "score": float(m.group(2)),
                "type": qtype or "single",
                "stem": clean(m.group(3)),
                "options": [],
                "answer": None,
                "extra": [],
            }
            continue

        if cur is None:
            continue

        m = ANS_RE.match(s)
        if m:
            cur["answer"] = clean(m.group(1))
            continue

        if s.startswith("【我的答案") or s.startswith("【你的答案"):
            continue

        m = OPT_RE.match(s)
        if m and cur["type"] in ("single", "multi", "judge"):
            cur["options"].append({"key": m.group(1), "text": clean(m.group(2))})
            continue

        # 续行：题干续写或解析
        if cur["options"]:
            cur["extra"].append(clean(s))
        else:
            cur["stem"] = (cur["stem"] + " " + clean(s)).strip()

    flush()
    return items


def collect_images():
    """按文档顺序抽图片，记录每张图前面最近的 Q 编号（用于把图和题对上）。"""
    doc = Document(str(DOCX))
    rels = doc.part.rels
    IMG_DIR.mkdir(parents=True, exist_ok=True)

    marks = []
    last_q = None
    body = doc.element.body
    ns = {"w": "http://schemas.openxmlformats.org/wordprocessingml/2006/main",
          "a": "http://schemas.openxmlformats.org/drawingml/2006/main",
          "r": "http://schemas.openxmlformats.org/officeDocument/2006/relationships"}

    for p in body.iter("{http://schemas.openxmlformats.org/wordprocessingml/2006/main}p"):
        text = "".join(node.text or "" for node in p.iter(
            "{http://schemas.openxmlformats.org/wordprocessingml/2006/main}t"))
        m = re.match(r"^Q(\d+)（", text.strip())
        if m:
            last_q = int(m.group(1))
        for blip in p.iter("{http://schemas.openxmlformats.org/drawingml/2006/main}blip"):
            rid = blip.get("{http://schemas.openxmlformats.org/officeDocument/2006/relationships}embed")
            if not rid or rid not in rels:
                continue
            marks.append((last_q, rid))
    return marks, rels


def main():
    doc = Document(str(DOCX))
    lines = [p.text for p in doc.paragraphs]
    blocks = parse_blocks(lines)

    questions = []
    seen = {}
    dup = 0
    for b in blocks:
        name = b["name"]
        label = (name if b["kind"] == "homework" else "考试一 " + name).strip()
        for q in parse_questions(b):
            key = norm(q["stem"])
            if len(key) < 6:
                continue
            if key in seen:
                dup += 1
                continue
            seen[key] = True
            answer = q["answer"]
            if q["type"] == "judge" and answer:
                answer = "T" if answer.startswith("对") else "F"
            questions.append({
                "id": "e%03d" % (len(questions) + 1),
                "src": "%s · Q%d" % (label, q["num"]),
                "srcKind": b["kind"],
                "type": q["type"],
                "stem": q["stem"],
                "options": q["options"],
                "answer": answer,
                "analysis": " ".join(q["extra"]) if q["extra"] else None,
            })

    print("题块", len(blocks), "题", len(questions), "去重跳过", dup)

    # 图片：按 Q 编号关联到同一块内的题（顺序匹配）
    marks, rels = collect_images()
    print("文档内图片", len(marks))
    by_num = {}
    for idx, (qnum, rid) in enumerate(marks):
        if qnum is None:
            continue
        by_num.setdefault(qnum, []).append(rid)

    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(questions, ensure_ascii=False, indent=2), encoding="utf-8")
    print("写入", OUT_JSON)


if __name__ == "__main__":
    main()
