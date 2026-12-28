import json,wave,numpy as np
from faster_whisper.vad import get_speech_timestamps,VadOptions
T=json.load(open('tr.json'));V=1.12;FPS=30
W={b:[w for s in ss for w in s] for b,ss in T.items()}
A={b:np.frombuffer(wave.open(f'px/IMG_{b}.wav').readframes(10**9),np.int16).astype(np.float32)/32768 for b in W}
SP={b:[(x['start']/16000,x['end']/16000) for x in get_speech_timestamps(A[b],VadOptions(threshold=0.35,min_silence_duration_ms=180,speech_pad_ms=70,min_speech_duration_ms=80))] for b in W}
P1=[('9832',1.3,5.4,1),('9836',2.3,11.65,0),('9836',12.55,14.35,0),('9836',16.85,19.1,0),('9836',26.6,30,0),('9836',44.7,54.9,0),('9836',56.3,59,0),('9836',65.85,68.6,0),('9836',71.35,71.85,0),
('9836',77.4,86.5,0),('9836',88.9,101,0),('9836',185.2,187.6,0),
('9837',.8,7.9,0),('9837',21.3,39.0,0),('9838',1.0,5.7,0),('9838',6.9,9.0,0),('9838',13.0,16.6,0),('9838',28.3,37.0,0),('9838',39.1,40.7,0),
('9839',.5,9.1,0),('9839',25.3,32.2,0),('9839',39.5,63.5,0),('9839',81.6,107.5,0),('9839',111.8,130.95,0)]
P2=[('9833',1.3,5.2,1),('9840',.4,3.1,0),('9840',7,20.2,0),('9840',20.7,23.1,0),('9840',28.8,33.2,0),('9841',.5,4.95,0),('9841',8.8,18.95,0),('9841',21,23.55,0),('9841',31.6,38.2,0),('9841',48.1,64,0),('9841',65.6,66.55,0),('9842',.4,6.5,0),
('9843',.4,33.25,0),('9843',41.2,43.8,0),('9843',48.5,53,0),('9843',54.6,55.7,0),('9843',64.4,81.85,0),('9843',84.2,94.6,0),('9843',101.5,109.9,0),('9843',112,113.45,0),
('9845',.4,5.4,0),('9845',11.4,34.9,0)]
CIE=[('9846',.4,2.5,0),('9846',13.35,15.4,0)]
CTA=[('9846',2.1,12.85,0)]
def pieces(R):
    o=[]
    for b,a,e,full in R:
        if full: o.append([b,a,e]);continue
        p=[[max(a,x),min(e,y)] for x,y in SP[b] if y>a and x<e]
        m=[]
        for x,y in p:
            if y-x<.1: continue
            if m and x-m[-1][1]<.28: m[-1][1]=y
            else: m.append([x,y])
        o+=[[b,x,y] for x,y in m]
    return o
if __name__=='__main__':
    for n,R in (('P1',P1),('P2',P2),('CIE',CIE),('CTA',CTA)):
        c=pieces(R);print('==',n,len(c),'clips',round(sum(y-x for _,x,y in c)/V,1),'s')
        for b,x,y in c:
            print(b,f'{x:.2f}-{y:.2f}',''.join(w[0] for w in W[b] if min(w[2],y)-max(w[1],x)>.0 and (w[2]-w[1]<.9 or min(w[2],y)-max(w[1],x)>.15)))
