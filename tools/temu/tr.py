import glob,json,os,sys,wave,numpy as np
os.environ["HF_HUB_OFFLINE"]="1"
from faster_whisper import WhisperModel
m=WhisperModel('large-v3-turbo',device='cpu',compute_type='int8',cpu_threads=2)
o={}
for f in ['px/IMG_%s.wav'%q for q in sys.argv[2:]]:
    b=f[7:-4].replace('_','');s,_=m.transcribe(np.frombuffer(wave.open(f).readframes(10**9),np.int16).astype(np.float32)/32768,language='es',word_timestamps=True,condition_on_previous_text=False,vad_filter=True,initial_prompt="Unboxing de Temu: micrófono, estuche, filtros para Osmo Nano, carcasa, camisa, código.")
    o[b]=[]
    print('##',b,flush=True)
    for x in s:
        o[b].append([[w.word,round(w.start,2),round(w.end,2)] for w in x.words]); print(f"{x.start:.1f}-{x.end:.1f}{x.text}",flush=True)
json.dump(o,open('tr%s.json'%sys.argv[1],'w'),ensure_ascii=False)
