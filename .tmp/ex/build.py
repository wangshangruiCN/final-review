# -*- coding: utf-8 -*-
import json, io, sys, collections, importlib.util

def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return getattr(m, name.upper())

d1 = load('d1', r'.tmp/ex/data1.py')
d2 = load('d2', r'.tmp/ex/data2.py')
d3 = load('d3', r'.tmp/ex/data3.py')
data = d1 + d2 + d3

# 规范化：确保字段顺序稳定
order = ["id", "ch", "type", "stem", "options", "answer", "analysis", "steps", "from", "figureNote", "note"]
norm = []
for it in data:
    it.setdefault("options", [])
    it.setdefault("steps", [])
    it.setdefault("analysis", "")
    rec = collections.OrderedDict()
    for k in order:
        if k in it:
            rec[k] = it[k]
    for k in it:
        if k not in rec:
            rec[k] = it[k]
    norm.append(rec)

out = 'assets/data/bank/eda-examples.json'
with io.open(out, 'w', encoding='utf-8') as f:
    json.dump(norm, f, ensure_ascii=False, indent=2)
    f.write('\n')

# ---- 校验 ----
errs = []
assert isinstance(norm, list)
ids = [r["id"] for r in norm]
dup = [i for i, c in collections.Counter(ids).items() if c > 1]
if dup:
    errs.append('重复 id: %s' % dup)
allowed_type = {'single', 'fill', 'judge', 'short', 'calc'}
allowed_ch = {1, 2, 3, 4, 5, 7, 8}
for r in norm:
    for k in ('id', 'ch', 'type', 'stem', 'answer', 'from'):
        if k not in r or r[k] in ('', [], None):
            errs.append('%s 缺字段 %s' % (r.get('id', '?'), k))
    if r['ch'] not in allowed_ch:
        errs.append('%s 章号异常 %s' % (r['id'], r['ch']))
    if r['type'] not in allowed_type:
        errs.append('%s 类型异常 %s' % (r['id'], r['type']))
    if not isinstance(r['answer'], list) or not r['answer']:
        errs.append('%s answer 非数组或空' % r['id'])
    if r['type'] == 'single':
        keys = [o.get('key') for o in r['options']]
        if keys != ['A', 'B', 'C', 'D']:
            errs.append('%s single 选项异常 %s' % (r['id'], keys))
    else:
        if r['options']:
            errs.append('%s 非单选题却带选项' % r['id'])
    if r['type'] == 'calc':
        if not (3 <= len(r['steps']) <= 8):
            errs.append('%s calc 步数 %d' % (r['id'], len(r['steps'])))
    if r['type'] == 'fill' and not r['answer']:
        errs.append('%s fill 无答案' % r['id'])

# 重新读回校验 json.load
with io.open(out, encoding='utf-8') as f:
    back = json.load(f)
assert isinstance(back, list)
assert [r['id'] for r in back] == ids

per = collections.Counter(r['ch'] for r in back)
print('TOTAL', len(back))
print('PER-CH', dict(sorted(per.items())))
print('TYPES', dict(collections.Counter(r['type'] for r in back)))
if errs:
    print('ERRORS:')
    for e in errs:
        print(' -', e)
else:
    print('VALIDATION OK')
