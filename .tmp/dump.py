import json, io, sys
sys.stdout = io.TextIOWrapper(open('.tmp/dump_out.txt','wb'), encoding='utf-8')
d = {q['id']: q for q in json.load(open('assets/data/bank/eda-mock.json', encoding='utf-8'))}
for k in ['mk2-01','mk2-02','mk2-03','mk2-04']:
    q = d[k]
    print('='*20, k, q['no'], q['type'])
    for a in q['answer']:
        print(' -', a)
    print(' [analysis]', q['analysis'][:200])
    for s in q['steps']:
        print('   step:', s['title'], '|', s['m'])
