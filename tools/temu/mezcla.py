"""Mezcla: voz de las tomas + frase de like + musica propia + sonidos en cada grafico"""
import sys,json,subprocess as sp,numpy as np,glob,os
import soundfile as sf
from scipy.signal import butter,sosfilt
P=sys.argv[1];R='/home/user/videos-jovaduarterueda/';SR=48000
d=json.load(open(f'{R}src/temu/{P}.json'));N=int(d['total']/30*SR);rng=np.random.default_rng(3)
def load(f,peak=None):
    o=sp.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
    x=np.frombuffer(o,np.float32).copy()
    if peak: x*=peak/max(1e-6,abs(x).max())
    return x
def quita(x):   # quita silencio inicial
    i=np.argmax(abs(x)>.04*abs(x).max());return x[max(0,i-100):]
voz=np.zeros(N,np.float32)
for i,c in enumerate(d['clips']):
    if c['mute']: continue
    x=load(f'b{P}/{i:03d}.wav');k=min(len(x),240);r=np.linspace(0,1,k);x[:k]*=r;x[-k:]*=r[::-1]
    a=int(c['f']/30*SR);x=x[:N-a];voz[a:a+len(x)]+=x
sf.write(f'{P}-v.wav',voz,SR)
sp.run(f"ffmpeg -v error -y -i {P}-v.wav -af 'highpass=f=85,afftdn=nr=9:nf=-45,equalizer=f=3200:t=q:w=1:g=2.5,acompressor=threshold=-22dB:ratio=3.5:attack=6:release=120:makeup=3,loudnorm=I=-15.5:TP=-2:LRA=6' -ar {SR} -ac 1 {P}-v2.wav",shell=True,check=True)
voz=load(f'{P}-v2.wav')[:N];voz=np.pad(voz,(0,N-len(voz)))
# frase de cierre
L=[e for e in d['ev'] if e['t'] in('like','sigue')][0]
t=quita(load(f"tts/voz{0 if P=='P1' else 1}.wav"));t*=.16/np.sqrt((t[abs(t)>.02]**2).mean());a=int((L['f']/30+.12)*SR)
mx=int((L['d']/30-.15)*SR);print('frase',round(len(t)/SR,2),'hueco',round(mx/SR,2))
if len(t)>mx: sf.write('t.wav',t,SR);sp.run(f"ffmpeg -v error -y -i t.wav -af atempo={len(t)/mx:.4f} t2.wav",shell=True,check=True);t=load('t2.wav')[:mx]
voz[a:a+len(t)]+=t
# musica propia, 112 pulsos
b=60/112;m=np.zeros(N+SR*2,np.float32);tt=lambda s:np.arange(int(s*SR))/SR
def put(x,at,g):
    i=int(at*SR)
    if i<N: m[i:i+len(x)]+=g*x[:len(m)-i]
kick=np.sin(2*np.pi*(48*tt(.3)+22*(1-np.exp(-tt(.3)*28))/2.8))*np.exp(-tt(.3)*11)
clap=sosfilt(butter(2,[900,6000],'band',fs=SR,output='sos'),rng.normal(size=int(.16*SR)))*np.exp(-tt(.16)*26)
hat=sosfilt(butter(2,7500,'high',fs=SR,output='sos'),rng.normal(size=int(.05*SR)))*np.exp(-tt(.05)*85)
pl=lambda f,s=.42:(np.sin(2*np.pi*f*tt(s))+.35*np.sin(4*np.pi*f*tt(s))+.12*np.sin(6*np.pi*f*tt(s)))*np.exp(-tt(s)*8)
hz=lambda n:440*2**((n-69)/12)
AC=[[57,60,64,67],[53,57,60,64],[48,55,60,64],[55,59,62,67]];MEL=[0,2,3,1,2,3,1,2]
bars=int(N/SR/(4*b))+1
for k in range(bars):
    T=k*4*b;ch=AC[k%4];sec=(k//8)%3;ruptura=k%8==7
    for q in range(4):
        if not(ruptura and q>1): put(kick,T+q*b,.55)
        if q%2: put(clap,T+q*b,.32)
    for q in range(8):
        put(hat,T+(q+.5)*b/1-(q//1)*b/2,.13)
        if sec!=1 or q%2==0: put(pl(hz(ch[MEL[(q+k)%8]]+12)),T+q*b/2,.13 if sec<2 else .17)
        if q in(0,3,6): put(pl(hz(ch[0]-12),.5),T+q*b/2,.34)
m=m[:N];m/=abs(m).max()
env=np.sqrt(np.convolve(voz**2,np.ones(4800)/4800,'same'));duck=np.where(env>.015,1.,0.);duck=np.convolve(duck,np.ones(9600)/9600,'same')
mus=m*(.20-.115*duck)
# sonidos
s={k:quita(load('sfx/'+v,1)) for k,v in dict(click='Mouse_Click.WAV',foto='Camera_Shutter.WAV',tec='Iphone_Typing.WAV',chime='Notification.WAV',idea='Idea.WAV',hit='Hit_Bass.WAV',pop='Pop_1.wav',pop2='Pop_10.mp3',wh='Low_Whoosh.WAV',wh2='Fly_by_Whoosh.WAV',clk2='click1.mp3',rec='COUNTER_BEEP.wav',bell='Bell_1.wav',papel='Paper_1.mp3').items()}
fx=np.zeros(N,np.float32);log=[]
def F(k,f,g,dur=None):
    x=s[k][:int(dur*SR)].copy() if dur else s[k].copy();q=min(len(x),1500);x[-q:]*=np.linspace(1,0,q);i=int(max(0,f)/30*SR);x=x[:N-i];fx[i:i+len(x)]+=g*x;log.append(k)
np_=0
for e in d['ev']:
    f,t=e['f'],e['t']
    if t in('search','cta'):
        dd=e['d']+(20 if t=='cta' else 0);F('wh',f-4,.3)
        for g in(0,round(dd/2)): F('tec',f+g+8,.3,.95);F('click',f+g+48,.85);F('chime',f+g+54,.32)
    elif t=='title': F('wh' if np_%2 else 'wh2',f-3,.28,1.);F('pop',f+5,.45);np_+=1
    elif t=='img': F('foto',f,.5);F('clk2',f+31,.35,.3)
    elif t=='emoji': F({'💡':'idea'}.get(e['v'],'pop2' if np_%2 else 'pop'),f,.33,1.2);np_+=1
    elif t=='stamp': F('hit',f+3,.5);F('bell',f+6,.25)
    elif t=='aviso': F('bell',f,.3)
    elif t=='rec': F('rec',f,.2,.5)
    elif t=='badge': F('hit',f+2,.35);F('papel',f+34,.4)
    elif t=='like': F('wh2',f,.35);F('click',f+24,.95);F('pop',f+27,.5);F('chime',f+30,.35);F('pop2',f+62,.3)
    elif t=='sigue': F('wh',f,.3);F('click',f+20,.8)
for c in d['clips'][1:]:
    if not any(abs(c['f']-e['f'])<20 for e in d['ev']) and c['n']>45: F('clk2',c['f'],.12,.15)
x=voz+mus+fx;fo=int(.35*SR);x[-fo:]*=np.linspace(1,0,fo)
sf.write(f'{P}-m.wav',x,SR,subtype='FLOAT')
q=sp.run(f"ffmpeg -i {P}-m.wav -af ebur128 -f null -",shell=True,capture_output=True,text=True).stderr
g=round(-14+.4-float([l for l in q.splitlines() if 'I:' in l][-1].split()[1]),1)
sp.run(f"ffmpeg -v error -y -i {P}-m.wav -af 'volume={g}dB,alimiter=limit=0.8:attack=3:release=60:level=false' -ar 48000 -ac 2 {P}.wav",shell=True,check=True)
r=sp.run(f"ffmpeg -i {P}.wav -af ebur128=peak=true -f null -",shell=True,capture_output=True,text=True).stderr
print(P,len(log),'sonidos',[l.strip() for l in r.splitlines()[-14:] if 'I:' in l or 'Peak:' in l])
