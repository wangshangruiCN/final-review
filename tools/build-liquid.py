"""把液气压的 JSON 题库/知识点包成浏览器可用的 JS，并生成书对象。"""
import json
import pathlib

root = pathlib.Path(__file__).resolve().parent.parent
bank = root / 'assets' / 'data' / 'bank'
data = root / 'assets' / 'data'

CHAPTER_TITLES = [
    ('c1', '第 1 章 · 绪论'),
    ('c2', '第 2 章 · 液压流体力学基础'),
    ('c3', '第 3 章 · 液压泵'),
    ('c4', '第 4 章 · 液压系统执行元件'),
    ('c5', '第 5 章 · 液压控制阀'),
    ('c6', '第 6 章 · 液压辅件'),
    ('c7', '第 7 章 · 液压基本回路'),
    ('c8', '第 8 章 · 典型液压控制回路'),
]


def load_json(name):
    p = bank / name
    if not p.exists():
        print('缺失:', name)
        return None
    with p.open(encoding='utf-8') as f:
        return json.load(f)


def dump_notes():
    merged = {}
    for name in ('liquid-notes-1.json', 'liquid-notes-2.json'):
        d = load_json(name)
        if d:
            merged.update(d)
    out = data / 'liquid-notes.js'
    out.write_text(
        'window.LIQUID_NOTES = ' + json.dumps(merged, ensure_ascii=False, indent=2) + ';\n',
        encoding='utf-8')
    print('notes ->', out.name, len(merged), '章')


def dump_drill():
    d = load_json('liquid-drill.json') or []
    out = data / 'liquid-drill.js'
    out.write_text(
        'window.LIQUID_DRILL = ' + json.dumps(d, ensure_ascii=False, indent=2) + ';\n',
        encoding='utf-8')
    print('drill ->', out.name, len(d), '题')


dump_notes()
dump_drill()
