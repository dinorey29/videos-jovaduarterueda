import sys;sys.path.insert(0,'w');from alin2 import *
i=int(sys.argv[1]);T=[(p,k) for p in('P1','P2') for k in json.load(open(p+'.json'))['clips'] if k['b']<'9839'];json.dump([uno(t) for t in T[i::4]],open(f'w/al_{i}.json','w'))
