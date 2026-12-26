"""Tiempos reales por palabra. Uso: tiempos.py guion.json carpeta_voces"""
import sys,json,re,difflib,unicodedata,librosa
from transformers import pipeline
N=lambda s:re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()))
if __name__=='__main__':
    p=pipeline('automatic-speech-recognition','openai/whisper-small',device='cpu');R=[]
    for i,t in enumerate(json.load(open(sys.argv[1],encoding='utf8'))):
        y,_=librosa.load(f'{sys.argv[2]}/voz{i}.wav',sr=16000);D=len(y)/16000
        o=p(y,return_timestamps='word',generate_kwargs={'language':'spanish'});h=[(N(c['text']),c['timestamp'][0]) for c in o['chunks'] if N(c['text'])]
        w=t.split();s=[None]*len(w)
        for a,b,n in difflib.SequenceMatcher(None,[N(x) for x in w],[x[0] for x in h],autojunk=False).get_matching_blocks():
            for k in range(n): s[a+k]=h[b+k][1]
        ok=sum(x is not None for x in s)
        if s[0] is None: s[0]=0
        s.append(D)
        for k in range(len(w)):   # interpola las que no coinciden (p. ej. cifras)
            if s[k] is None:
                j=next(q for q in range(k,len(s)) if s[q] is not None);s[k]=s[k-1]+(s[j]-s[k-1])/(j-k+1)
        R.append(s[:-1]);print(i,f'{ok}/{len(w)}',round(D,1),'s |',o['text'],flush=True)
    json.dump(R,open(f'{sys.argv[2]}/tiempos.json','w'))
