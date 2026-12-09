#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""把 assets/data/meta.json + assets/data/bank/*.json 编译成 assets/data/subjects.js。

题库（bank/*.json）是唯一手工维护的源；页面只读编译结果。
用法：python tools/build-data.py
"""
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
DATA = ROOT / "assets" / "data"
BANK = DATA / "bank"

# 卷面顺序：填空、判断、选择、简答、计算
SECTIONS = [
    ("fill", "fill"),
    ("judge", "judge"),
    ("choice", "single"),
    ("short", "short"),
    ("calc", "calc"),
]

KEEP = ("figure", "figureNote", "result", "given", "blanks", "points", "answer", "explanation",
        "steps", "tip", "minutes", "options")


def load(name):
    path = BANK / (name + ".json")
    parts = sorted(BANK.glob(name + "-*.json"))
    if path.exists():
        parts.append(path)
    if not parts:
        return []
    rows = []
    seen = set()
    for part in parts:
        for item in json.loads(part.read_text(encoding="utf-8")):
            if item["id"] in seen:
                continue
            seen.add(item["id"])
            rows.append(item)

    def order(item):
        digits = "".join(ch for ch in item["id"] if ch.isdigit())
        return (int(digits) if digits else 0)

    return sorted(rows, key=order)


JUDGE_OPTS = [{"key": "T", "text": "正确"}, {"key": "F", "text": "错误"}]
TRUE_SET = {"T", "Y", "√", "对", "正确", "TRUE", "是"}
FALSE_SET = {"F", "N", "×", "错", "错误", "FALSE", "否"}


def normalize(default_type, item):
    q = {"id": item["id"], "type": item.get("type") or default_type, "stem": item["stem"]}
    for key in KEEP:
        value = item.get(key)
        if value not in (None, "", []):
            q[key] = value

    # 判断题：题库里只有 answer: "T"/"F"，渲染层按选项题处理，这里补出两个选项
    if q["type"] == "judge":
        ans = q.get("answer")
        if isinstance(ans, str):
            token = ans.strip()
            up = token.upper()
            if token in TRUE_SET or up in TRUE_SET:
                q["answer"] = ["T"]
            elif token in FALSE_SET or up in FALSE_SET:
                q["answer"] = ["F"]
            else:
                q["answer"] = [token[:1].upper()]
        if not q.get("options"):
            q["options"] = JUDGE_OPTS
        if q.get("note") and not q.get("explanation"):
            q["explanation"] = q.pop("note")
    return q


def main():
    meta = json.loads((DATA / "meta.json").read_text(encoding="utf-8"))
    book = dict(meta["book"])

    buckets = {}
    for order, (kind, default_type) in enumerate(SECTIONS):
        for index, item in enumerate(load(kind)):
            q = normalize(default_type, item)
            ch = int(item.get("ch") or 1)
            buckets.setdefault(ch, []).append((order, index, q))

    chapters = []
    for chapter in book["chapters"]:
        items = sorted(buckets.get(chapter["no"], []), key=lambda row: (row[0], row[1]))
        chapters.append({
            "id": "ch%d" % chapter["no"],
            "no": chapter["no"],
            "title": chapter["title"],
            "questions": [q for _o, _i, q in items],
        })
    book["chapters"] = chapters

    # 每章知识点（可选）：assets/data/bank/notes-*.json，内容来自教案与大纲
    notes_path = BANK / "notes-control.json"
    if notes_path.exists():
        book["chapterNotes"] = {
            str(item.get("ch")): item
            for item in json.loads(notes_path.read_text(encoding="utf-8"))
        }

    total = sum(len(c["questions"]) for c in chapters)
    js = ("/* 由 tools/build-data.py 生成，不要手改；" +
          "改 assets/data/bank/*.json 后重新编译 */\n")
    js += "window.SUBJECTS = " + json.dumps([book], ensure_ascii=False, indent=2) + ";\n"
    (DATA / "subjects.js").write_text(js, encoding="utf-8")

    for chapter in chapters:
        print("  %-24s %d 题" % (chapter["title"], len(chapter["questions"])))
    print("total %d 题" % total)
    return 0


if __name__ == "__main__":
    sys.exit(main())
