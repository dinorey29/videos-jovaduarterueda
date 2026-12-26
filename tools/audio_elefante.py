import json,os,numpy as np,soundfile as sf
O=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))+'/';sr=24000;FPS=30;rng=np.random.default_rng(21)
L=json.load(open(O+'guion-elefante.json',encoding='utf8'));P=O+'voz/elefante/';out=[];sc=[];f=0
TT=json.load(open(P+'tiempos.json')) if os.path.exists(P+'tiempos.json') else None
G=[.45,.45,.4,.5,1.4]
for i,t in enumerate(L):
    w=t.split()
    if TT:
        a,_=sf.read(P+f'voz{i}.wav');nz=np.where(abs(a)>.01)[0];z=nz[0]/sr;a=a[nz[0]:nz[-1]+1];a=a/np.sqrt(np.mean(a**2))*.13;s=np.maximum(np.array(TT[i])-z,0)*FPS
    else: a=np.zeros(int(sr*.36*len(w)));s=np.arange(len(w))*.36*FPS
    n=int(np.ceil((len(a)/sr+G[i])*FPS));e=np.r_[s[1:],len(a)/sr*FPS]
    sc.append(dict(from_=f,dur=n,words=[dict(t=x,s=round(float(q),1),e=round(float(r),1)) for x,q,r in zip(w,s,e)]))
    b=np.zeros(int(n*sr/FPS));b[:len(a)]=a;out.append(b);f+=n
v=np.concatenate(out);N=len(v);m=np.zeros(N)
def lp(y,a):
    F=np.fft.rfft(y);q=np.fft.rfftfreq(len(y),1/sr);return np.fft.irfft(F/(1+(q/a)**4),len(y))
def add(at,y):
    i=max(0,int(at*sr));y=y[:max(0,N-i)];m[i:i+len(y)]+=y
hz=lambda n:440*2**((n-69)/12);bt=60/108
def pl(at,n,g,d=.7,k=5):
    q=np.arange(int(d*sr))/sr;h=hz(n);add(at,g*(np.sin(2*np.pi*h*q)+.4*np.sin(4*np.pi*h*q)*np.exp(-q*9)+.15*np.sin(6*np.pi*h*q)*np.exp(-q*16))*np.exp(-q*k)*np.minimum(q/.004,1))
CH=[[57,60,64,69],[53,57,60,65],[60,64,67,72],[55,59,62,67]];nz1=rng.normal(size=sr);hp=nz1-lp(nz1,5500)
for j in range(int(N/sr/(bt/2))):
    at=j*bt/2;c=CH[(j//8)%4];e=j%8
    pl(at,c[[0,1,2,3,2,1,2,1][e]]+(12 if e in(3,6) else 0),.06)
    if e in(0,3,5): pl(at,c[0]-24,.17,.5,4.5)
    if e in(0,4) or j%16==14:
        q=np.arange(int(.17*sr))/sr;add(at,.2*np.sin(2*np.pi*(50*q+4*(1-np.exp(-q*35))))*np.exp(-q*19))
    n=int(.04*sr);add(at,(.045 if e%2 else .022)*hp[(j*37)%9000:(j*37)%9000+n]*np.exp(-np.arange(n)/sr*85))
    if e==4: n=int(.13*sr);add(at,.05*hp[(j*53)%9000:(j*53)%9000+n]*np.exp(-np.arange(n)/sr*26))
for i in range(int(N/sr/(bt*4))+1):
    q=np.arange(int(bt*4*sr))/sr;w=np.sin(np.pi*q/q[-1])**.5
    for n in CH[i%4]: add(i*bt*4,.015*w*np.sin(2*np.pi*hz(n)*q+.6*np.sin(q*4)))
T=[x['from_']/FPS for x in sc];wt=lambda i,k:T[i]+next(x['s'] for x in sc[i]['words'] if k in x['t'].lower())/FPS
def noise(d,cut,shape,g):
    q=np.arange(int(d*sr))/sr;y=lp(rng.normal(size=len(q)),cut);return g*y/abs(y).max()*shape(q/d)
# sonidos distintos: golpe grave, latido, chispa, agua, soplo
q=np.arange(int(.9*sr))/sr;add(wt(0,'trescientos'),.3*np.sin(2*np.pi*(38*q+4*(1-np.exp(-q*12))))*np.exp(-q*4))
q=np.arange(int(.25*sr))/sr
for k in range(2): add(T[1]+k*.28,(.26-.08*k)*np.sin(2*np.pi*(46*q+3*(1-np.exp(-q*30))))*np.exp(-q*13))
for j,n in enumerate([88,95]): pl(wt(2,'nacho')+j*.09,n,.06,.5,8)
for k in range(9):
    q=np.arange(int(.1*sr))/sr;h=rng.uniform(350,800);add(wt(3,'aspira')+k*.13+rng.uniform(0,.05),.07*np.sin(2*np.pi*(h*q+h*3*q*q))*np.exp(-q*32))
add(wt(4,'manguera'),noise(1.5,3800,lambda x:np.minimum(x*9,1)*(1-x)**1.4,.11))
F=int(.6*sr);m[-F:]*=np.linspace(1,0,F)
env=np.clip(lp(abs(v),4)*7,0,1);mx=v*.85+m*(1-.5*env);mx=np.tanh(mx*1.05);mx=mx/abs(mx).max()*.93
a=abs(v)>.02
if a.any(): print('voz-musica dB',round(20*np.log10(np.std((v*.85)[a])/np.std((m*(1-.5*env))[a])),1))
sf.write(O+'public/elefante.wav',mx,sr);json.dump(dict(total=f,scenes=sc),open(O+'src/elefante.json','w'),ensure_ascii=False);print(round(f/FPS,1),[round(s['dur']/FPS,1) for s in sc])
