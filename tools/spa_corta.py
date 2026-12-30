import json,subprocess as sp
# clip, inicio, pulsos, zoom0, zoom1, centro x, centro y, disolver(cuadros de entrada)
T=[('9767',.35,6,1.0,1.05,50,50,0),('9768',2.85,3,1.0,1.06,60,40,8),('9769',5.45,2,1.06,1.0,50,50,0),('9772',9.75,2,1.0,1.05,60,40,0),('9774',25.3,2,1.05,1.0,50,60,0),
('9777',7.0,3,1.02,1.08,50,45,8),('9778',.95,2,1.0,1.05,60,50,0),('9779',8.1,2,1.22,1.16,60,55,0),('9780',9.9,3,1.0,1.06,45,50,8),('9781',1.35,2,1.10,1.16,45,60,0),
('9782',.0,2,1.0,1.05,50,40,0),('9783',5.75,2,1.05,1.0,60,55,0),('9786',3.35,2,1.0,1.05,50,50,0),('9790',3.95,2,1.05,1.0,50,55,0),('9791',2.0,3,1.18,1.12,60,28,8),('9792',5.2,2,1.14,1.2,65,38,0),
('9795',2.6,3,1.0,1.05,50,45,16),('9796',5.1,2,1.28,1.34,45,42,0),('9796',14.22,2,1.04,1.0,50,45,0),('9796',30.1,5,1.0,1.10,50,42,10)]
f=0;o=[];J=[]
for i,(b,x,n,z0,z1,cx,cy,d) in enumerate(T):
    k=round(n*22.5+1e-6) if False else None
    a=round(sum(t[2] for t in T[:i])*22.5);e=round(sum(t[2] for t in T[:i+1])*22.5);sig=T[i+1][7] if i+1<len(T) else 0
    N=e-a+sig;o.append(dict(id=i,f=a,n=N,z0=z0,z1=z1,cx=cx,cy=cy,d=d))
    J.append(f"ffmpeg -v error -y -ss {x} -i u/IMG_{b}.MOV -an -map 0:v:0 -vf 'fps=30,scale=1440:2560:flags=lanczos,tpad=stop_mode=clone:stop_duration=1,eq=saturation=0.96:contrast=1.03:gamma=1.02' -frames:v {N} -c:v libx264 -preset veryfast -crf 13 -g 10 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 s/{i:02d}.mp4")
json.dump(dict(total=e,t=o),open('/home/user/videos-jovaduarterueda/src/spa/tomas.json','w'));open('j.txt','w').write('\n'.join(J)+'\n');print(e,e/30)
