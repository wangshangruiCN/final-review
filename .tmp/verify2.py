import json, io, sys
sys.stdout = io.TextIOWrapper(open('.tmp/verify_out.txt','wb'), encoding='utf-8')
d = json.load(open('assets/data/bank/eda-mock.json', encoding='utf-8'))
print('type', type(d).__name__, 'len', len(d))
print('nos', ''.join(q['no'] for q in d))
print('ids unique', len({q['id'] for q in d}) == len(d))
for q in d:
    if '⚠' in q['analysis']:
        print(q['id'], '| tail:', q['analysis'][-60:].replace('\n',' '))
for i in (0, 8, 17, 25):
    print(d[i]['id'], '::', d[i]['stem'][:50].replace('\n', ' / '))
print('ans/steps:', [(q['id'], len(q['answer']), len(q['steps'])) for q in d])
sys.stdout.flush()
