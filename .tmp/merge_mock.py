import json, re, collections
files = ['.tmp/p2.json', '.tmp/p3.json', '.tmp/p4.json', '.tmp/p5.json']
out = []
for f in files:
    with open(f, encoding='utf-8') as fh:
        data = json.load(fh)
    assert isinstance(data, list), f
    out.extend(data)

REQ = ['id', 'paper', 'no', 'type', 'stem', 'options', 'answer', 'analysis', 'steps', 'figureNote']
errs = []
ids = [q['id'] for q in out]
dup = [k for k, v in collections.Counter(ids).items() if v > 1]
if dup:
    errs.append('duplicate ids: %s' % dup)
for q in out:
    for k in REQ:
        if k not in q:
            errs.append('%s missing field %s' % (q.get('id'), k))
    if q['type'] not in ('single', 'fill', 'judge', 'short', 'calc'):
        errs.append('%s bad type %s' % (q['id'], q['type']))
    if not str(q['stem']).strip():
        errs.append('%s empty stem' % q['id'])
    if not isinstance(q['answer'], list) or not q['answer']:
        errs.append('%s bad answer' % q['id'])
    if not str(q['figureNote']).strip():
        errs.append('%s empty figureNote' % q['id'])
    if not str(q['analysis']).startswith('答案由我按教材推导'):
        errs.append('%s analysis prefix missing' % q['id'])
    if not re.fullmatch(r'mk\d-\d\d', q['id']):
        errs.append('%s bad id format' % q['id'])
    # id must match paper
    m = re.fullmatch(r'mk(\d)-(\d\d)', q['id'])
    if m and int(m.group(1)) != q['paper']:
        errs.append('%s paper mismatch' % q['id'])
    if not isinstance(q['steps'], list):
        errs.append('%s steps not list' % q['id'])

per = collections.Counter(q['paper'] for q in out)
seq = [(q['id'], q['paper'], q['no'], q['type']) for q in out]
print('total', len(out))
print('per paper', dict(sorted(per.items())))
for s in seq:
    print(s)
warn = [q['id'] for q in out if '⚠' in q['analysis']]
print('WARN ids:', warn)
print('ERRORS:', errs if errs else 'none')
if not errs:
    with open('assets/data/bank/eda-mock.json', 'w', encoding='utf-8') as fh:
        json.dump(out, fh, ensure_ascii=False, indent=2)
    print('written assets/data/bank/eda-mock.json bytes=', len(json.dumps(out, ensure_ascii=False)))
