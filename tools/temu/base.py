import sys,os,json,subprocess as sp
from cortes import *
part=sys.argv[1]
TT={'P1':[('9840',9.0,1.6),('9843',99.5,1.5),('9845',18.6,1.6)],'P2':[('9841',50.0,1.3),('9843',108,1.3)]}[part]
C=[(b,x,y,0) for b,x,y in pieces(P1 if part=='P1' else P2)]
if part=='P2': C+=[(b,x,y,0) for b,x,y in pieces(CIE)]
C+=[(b,x,x+d*V,1) for b,x,d in TT]
C+=[(b,x,y,0) for b,x,y in pieces([('9846',2.55,12.85,0)])]
os.makedirs(f'b{part}',exist_ok=True);tl=[];t=0;used=set();words=[]
jobs=[]
for i,(b,x,y,mute) in enumerate(C):
    n=round((y-x)/V*30);src=f'bl_{b}.mp4' if b in('9832','9833') or (b=='9836' and y<14.6) else f'u/IMG_{b}.MOV'
    tl.append(dict(b=b,x=round(x,3),y=round(x+n/30*V,3),f=t,n=n,mute=mute))
    jobs.append(f"ffmpeg -v error -y -ss {x:.3f} -i {src} -map 0:v:0 -vf 'setpts=(PTS-STARTPTS)/{V},fps=30,scale=1440:2560,hflip,eq=saturation=1.06:contrast=1.03' -frames:v {n} -an -c:v libx264 -threads 2 -preset veryfast -crf 14 -g 15 -pix_fmt yuv420p b{part}/{i:03d}.mp4 && ffmpeg -v error -y -ss {x:.3f} -t {(y-x)+.2:.3f} -i u/IMG_{b}.MOV -map 0:a:0 -af 'atempo={V},apad' -ac 1 -ar 48000 -t {n/30:.5f} b{part}/{i:03d}.wav")
    t+=n
B={}
for b in W:
    for k,w in enumerate(W[b]):
        best=max(((min(w[2],c['y'])-max(w[1],c['x']),i) for i,c in enumerate(tl) if c['b']==b and not c['mute']),default=(0,0))
        if best[0]<=0.02: continue
        if w[2]-w[1]>=.9 and best[0]<.12: continue
        c=tl[best[1]];a=max(w[1],c['x']);e=min(w[2],c['y'])
        if e-a>.75: a=e-.6 if w[1]>c['x']-.05 else a
        words.append([w[0].strip(),round(c['f']+(a-c['x'])/V*30),round(c['f']+(e-c['x'])/V*30),b,w[1]])
words.sort(key=lambda w:w[1])
json.dump(dict(total=t,clips=tl,words=words),open(f'{part}.json','w'),ensure_ascii=False)
open(f'b{part}/l.txt','w').write(''.join(f"file '{i:03d}.mp4'\n" for i in range(len(C))))
open(f'b{part}/jobs','w').write('\n'.join(jobs))
print(part,t/30,'s');print(' '.join(w[0] for w in words))
