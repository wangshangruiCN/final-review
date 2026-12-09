import json
d = json.load(open('assets/data/bank/eda-mock.json', encoding='utf-8'))
print('type', type(d).__name__, 'len', len(d))
print('nos', [q['no'] for q in d])
print('ids unique', len({q['id'] for q in d}) == len(d))
for q in d:
    if '⚠' in q['analysis']:
        print(q['id'], '| tail:', q['analysis'][-70:])
print('---- sample stems ----')
for i in (0, 8, 17, 25):
    print(d[i]['id'], '::', d[i]['stem'][:60].replace('\n', ' / '))
print('---- answers count / steps ----')
print([(q['id'], len(q['answer']), len(q['steps'])) for q in d])
