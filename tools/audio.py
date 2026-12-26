import json,re,os,numpy as np,soundfile as sf
S='tts/';O=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))+'/'
L=json.load(open(O+'guion-pulpo.json',encoding='utf8'));TT=json.load(open(O+'voz/pulpo/tiempos.json'))
sr=24000;FPS=30;rng=np.random.default_rng(4);out=[];sc=[];f=0;k=None
for i,t in enumerate(L):
    p=f'{O}voz/pulpo/voz{i}.wav'
    a,_=sf.read(p);nz=np.where(abs(a)>.01)[0];z0=nz[0]/sr;a=a[nz[0]:nz[-1]+1];a=a/np.sqrt(np.mean(a**2))*.13
    n=int(np.ceil((len(a)/sr+[.45,.45,1.1,.6,1.3][i])*FPS));w=t.split()
    q=np.maximum(np.array(TT[i])-z0,0)*FPS;s=q;e=np.r_[q[1:],len(a)/sr*FPS]
    sc.append(dict(from_=f,dur=n,words=[dict(t=x,s=round(float(q),1),e=round(float(r),1)) for x,q,r in zip(w,s,e)]))
    b=np.zeros(int(n*sr/FPS));b[:len(a)]=a;out.append(b);f+=n
v=np.concatenate(out);N=len(v);x=np.arange(N)/sr;m=np.zeros(N)
def lp(y,a):
    F=np.fft.rfft(y);q=np.fft.rfftfreq(len(y),1/sr);return np.fft.irfft(F/(1+(q/a)**4),len(y))
def add(at,y):
    i=max(0,int(at*sr));y=y[:max(0,N-i)];m[i:i+len(y)]+=y
# --- musica original: marimba, bajo y percusion suave
bt=60/104;hz=lambda n:440*2**((n-69)/12)
def pl(at,n,g,d=.5,k=7):
    q=np.arange(int(d*sr))/sr;h=hz(n);add(at,g*(np.sin(2*np.pi*h*q)+.35*np.sin(8*np.pi*h*q)*np.exp(-q*22))*np.exp(-q*k)*np.minimum(q/.004,1))
CH=[[57,60,64,67],[53,57,60,64],[48,52,55,59],[55,59,62,64]]
PT=[0,2,3,1,2,3,1,2];RH=[1,0,1,1,0,1,1,0]
nz1=rng.normal(size=sr);hp=nz1-lp(nz1,5000)
for j in range(int(N/sr/(bt/2))):
    at=j*bt/2;c=CH[(j//8)%4];e=j%8
    if RH[e]: pl(at,c[PT[e]]+12,.085)
    if e in(0,3,6): pl(at,c[0]-12,.16,.45,5)
    if e%4==0:
        q=np.arange(int(.16*sr))/sr;add(at,.2*np.sin(2*np.pi*(52*q+4*(1-np.exp(-q*35))))*np.exp(-q*20))
    if e%2==1:
        n=int(.05*sr);add(at,.05*hp[j*37:j*37+n]*np.exp(-np.arange(n)/sr*70))
    if e==4:
        n=int(.12*sr);add(at,.05*hp[j*53:j*53+n]*np.exp(-np.arange(n)/sr*30))
for i in range(int(N/sr/(bt*4))+1):
    q=np.arange(int(bt*4*sr))/sr;w=np.sin(np.pi*q/q[-1])**.5
    for n in CH[i%4]: add(i*bt*4,.016*w*np.sin(2*np.pi*hz(n)*q+.6*np.sin(q*4)))
# --- sonidos de transicion, todos distintos
T=[x['from_']/FPS for x in sc]
for j in range(16):  # 1: burbujas al entrar al cuerpo
    q=np.arange(int(.09*sr))/sr;f0=rng.uniform(300,900);add(T[1]-.5+j*.055+rng.uniform(0,.03),.13*np.sin(2*np.pi*(f0*q+f0*5*q*q))*np.exp(-q*35))
q=np.arange(int(.9*sr))/sr;add(T[2]-.1,.12*np.sin(2*np.pi*(520*q-190*q*q)+3*np.sin(2*np.pi*6*q))*np.exp(-q*4.5))  # 2: gota liquida
for j,n in enumerate([76,79,83,86,88,91]): pl(T[3]+.05+j*.07,n,.06,.9,4)  # 3: brillo ascendente
# 4: sin efecto, solo sigue la musica
def thump(at,g):
    q=np.arange(int(.22*sr))/sr;add(at,g*np.sin(2*np.pi*(48*q+3*(1-np.exp(-q*30))))*np.exp(-q*17))
a,b=sc[1]['from_']/FPS,sc[2]['from_']/FPS
for z in np.arange(a+.2,b-.2,.8): thump(z,.2);thump(z+.2,.12)
for j in range(10):
    q=np.arange(int(.09*sr))/sr;add(sc[3]['from_']/FPS+1.2+j*.23,.035*np.sin(2*np.pi*rng.choice([1319,1568,1976,2637])*q)*np.exp(-q*45))
F=int(.5*sr);m[:F//4]*=np.linspace(0,1,F//4);m[-F:]*=np.linspace(1,0,F)
env=np.clip(lp(abs(v),4)*7,0,1)
mix=v*.85+m*(1.0-.5*env);mix=np.tanh(mix*1.05);mix=mix/abs(mix).max()*.93
sf.write(O+'public/pulpo.wav',mix,sr)
json.dump(dict(total=f,scenes=sc),open(O+'src/pulpo.json','w'),ensure_ascii=False);print(f/FPS,[s['dur']/FPS for s in sc])
