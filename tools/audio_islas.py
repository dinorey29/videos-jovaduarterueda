import json,os,numpy as np,soundfile as sf
O=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))+'/';sr=24000;FPS=30;rng=np.random.default_rng(33)
L=json.load(open(O+'guion-islas.json',encoding='utf8'));P=O+'voz/islas/';out=[];sc=[];f=0
TT=json.load(open(P+'tiempos.json')) if os.path.exists(P+'tiempos.json') else None
G=[.4,.35,.4,.35,.4,.4,.4,.5,1.5]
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
hz=lambda n:440*2**((n-69)/12);bt=60/116
def pl(at,n,g,d=.7,k=5):
    q=np.arange(int(d*sr))/sr;h=hz(n);add(at,g*(np.sin(2*np.pi*h*q)+.4*np.sin(4*np.pi*h*q)*np.exp(-q*9)+.15*np.sin(6*np.pi*h*q)*np.exp(-q*16))*np.exp(-q*k)*np.minimum(q/.004,1))
CH=[[60,64,67,71],[57,60,64,69],[65,69,72,76],[55,59,62,67]];nz1=rng.normal(size=sr);hp=nz1-lp(nz1,5500)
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
# un sonido distinto por momento
def tn(at,f0,f1,d,g,k=6):
    q=np.arange(int(d*sr))/sr;add(at,g*np.sin(2*np.pi*(f0*q+(f1-f0)*q*q/(2*d)))*np.exp(-q*k)*np.minimum(q/.004,1))
add(wt(0,'australia')-.3,noise(1.5,1300,lambda x:np.sin(np.pi*x),.1))              # avion
add(wt(1,'bajo')-.2,noise(1.4,800,lambda x:np.sin(np.pi*x)**2,.2))                 # agua que sube
for k in range(4): tn(wt(2,'cerdos')+k*.16,330+40*k,260,.12,.1,18)                 # chapoteo
for k in range(8): tn(wt(2,'ochenta')+k*.1,900+60*k,900+60*k,.06,.05,40)            # contador
for j,n in enumerate([84,88]): pl(wt(3,'compraron')+j*.1,n,.07,.7,6)               # caja
for k in range(5): add(wt(4,'mapas')+k*.1,noise(.07,3000,lambda x:np.exp(-7*x),.13)) # palitos
add(wt(4,'hoy'),noise(2.2,420,lambda x:x**1.5*(1-x)*5,.26))                         # ola
for k in range(12): tn(wt(5,'bajo')+k*.12+rng.uniform(0,.06),rng.uniform(380,700),1300,.09,.06,30) # burbujas
for k in range(5): tn(wt(5,'construyó')+k*.13,180+k*40,240+k*60,.14,.1,14)
tn(T[6],70,32,1.5,.32,2.6)                                                       # numero uno
for k in range(3): tn(wt(6,'nasa')+k*.22,1250,1250,.09,.04,16)                      # satelite
tn(wt(7,'escaneó')-.1,260,2100,1.3,.06,1.6)                                         # escaner
F=int(.6*sr);m[-F:]*=np.linspace(1,0,F)
env=np.clip(lp(abs(v),4)*7,0,1);mx=v*.85+m*(1-.5*env);mx=np.tanh(mx*1.05);mx=mx/abs(mx).max()*.93
a=abs(v)>.02
if a.any(): print('voz-musica dB',round(20*np.log10(np.std((v*.85)[a])/np.std((m*(1-.5*env))[a])),1))
sf.write(O+'public/islas.wav',mx,sr);json.dump(dict(total=f,scenes=sc),open(O+'src/islas.json','w'),ensure_ascii=False);print(round(f/FPS,1),[round(s['dur']/FPS,1) for s in sc])
