import json,numpy as np
N=sum([json.load(open(f'w/al_{i}.json')) for i in range(4)],[]);O=[x for x in json.load(open('w/al.json')) if x['b']>='9839'];S={}
for x in N+O:
    if x['M'] and x['ac']>=3 and x['n']>S.get(x['b'],{'n':0})['n']:S[x['b']]=x
for b,x in sorted(S.items()):print(b,x['p'],x['f'],x['n'],x['ac'],*x['e'])
print('sin:',{x['b'] for x in N+O}-set(S))
json.dump([dict(p=x['p'],f=x['f'],M=S[x['b']]['M'],pl=f"w/cp_{S[x['b']]['p']}_{S[x['b']]['f']}.png") for x in N+O if x['b'] in S],open('w/al2.json','w'))
