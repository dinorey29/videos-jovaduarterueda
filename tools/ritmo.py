"""Acelera las voces sin cambiar el tono y ajusta los tiempos. Uso: ritmo.py id 1.12 (una sola vez por video)"""
import sys,json,os,subprocess
k,v=sys.argv[1],float(sys.argv[2]);P=f'voz/{k}/';M=P+'ritmo.txt'
if os.path.exists(M): sys.exit('ya acelerado: '+open(M).read())
T=json.load(open(P+'tiempos.json'))
for i in range(len(T)):
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{P}voz{i}.wav','-filter:a',f'atempo={v}',P+'t.wav'],check=True);os.replace(P+'t.wav',f'{P}voz{i}.wav')
json.dump([[x/v for x in q] for q in T],open(P+'tiempos.json','w'));open(M,'w').write(str(v))
