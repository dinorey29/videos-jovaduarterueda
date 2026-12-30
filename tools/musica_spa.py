"""Musica relajante propia para el spot de hidratacion facial (80 pulsos por minuto, 13 compases). Uso: musica_spa.py salida.wav"""
import numpy as np,sys
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.io import wavfile
R=48000;B=.75;D=39.;N=int(R*(D+4));rng=np.random.default_rng(7);L=np.zeros((N,2));V=np.zeros((N,2))
hz=lambda m:440*2**((m-69)/12)
def pon(x,t,g=1,pan=0,rev=.35):
    i=int(max(0,t)*R);x=x[:max(0,N-i)];s=np.stack([x*np.cos((pan+1)*np.pi/4),x*np.sin((pan+1)*np.pi/4)],1)*g;L[i:i+len(x)]+=s;V[i:i+len(x)]+=s*rev
def lp(x,f,o=2): return sosfilt(butter(o,f,'low',fs=R,output='sos'),x)
def piano(m,v=.5,d=3.2):
    t=np.arange(int(d*R))/R;f=hz(m);y=0
    for k in range(1,8):
        fk=f*k*np.sqrt(1+.00035*k*k)
        if fk<9000: y=y+np.sin(2*np.pi*fk*t+k)*(.9**k/k**1.45)*np.exp(-t*(.9+.55*k)*(f/260)**.35)*(.35+.65*v if k>2 else 1)
    a=np.minimum(1,t/.006);golpe=lp(rng.normal(0,1,len(t)),900)*np.exp(-t*70)*.10
    return lp((y+golpe)*a,2600+2500*v)*np.minimum(1,(d-t)/.3)*v
def pad(ms,d,br):
    t=np.arange(int(d*R))/R;o=[np.zeros(len(t)),np.zeros(len(t))]
    for m in ms:
        for c in(0,1):
            for det in(-.055,.0,.06):
                f=hz(m+det*(1 if c else -1));p=rng.random()*6.28
                o[c]+=sum(np.sin(2*np.pi*f*k*t+p*k)/k**1.7 for k in range(1,7))
    e=np.minimum(1,t/1.3)*np.minimum(1,(d-t)/1.5);e=e**1.5;return [lp(x,br)*e for x in o]
def campana(m,v):
    t=np.arange(int(2.5*R))/R;f=hz(m);return (np.sin(2*np.pi*f*t+.9*np.sin(2*np.pi*f*2.0*t)*np.exp(-t*5))*np.exp(-t*2.3)*np.minimum(1,t/.004))*v
def gota(v):
    t=np.arange(int(.35*R))/R;f=620+900*np.minimum(1,t/.05)**2;return np.sin(2*np.pi*np.cumsum(f)/R)*np.exp(-t*20)*np.minimum(1,t/.003)*v
# Re mayor: acordes abiertos y calidos
A=dict(D=[38,57,61,64,66],G=[43,55,59,62,66],Bm=[35,54,57,61,66],As=[45,57,59,64,69],Em=[40,55,59,62,66])
P=['D','G','Bm','G','D','As','Bm','G','Em','As','D','G','D']
for i,c in enumerate(P):
    a=A[c];t0=i*4*B;fin=i==12;z=.55 if i<2 else .8 if i<4 else 1 if i<10 else .8
    for k,x in enumerate(pad(a[1:],4*B+1.4+(2.5 if fin else 0),900+110*i if i<10 else 1300)):pon(x,max(0,t0-.35),.021*z,-.7 if k==0 else .7,.6)
    t=np.arange(int((4*B+.5)*R))/R;pon(np.sin(2*np.pi*hz(a[0]+(12 if a[0]<38 else 0))*t)*np.minimum(1,t/.05)*np.exp(-t*.55)*np.minimum(1,(t[-1]-t)/.4),t0,.15*z,0,.05)
    n=[a[1],a[2],a[3],a[4],a[3]+12,a[4],a[3],a[2]]
    if fin:
        for k,m in enumerate([50,57,61,64,66,74]):pon(piano(m,.5,5.5),t0+k*.07,.30,-.3+.12*k,.6)
        continue
    for k,m in enumerate(n):
        if i<2 and k%2: continue
        if i in(10,11) and k in(1,3,5,7): continue
        pon(piano(m+(12 if i%4==3 and k==4 else 0),.42+.16*(k%4==0)+.06*rng.random()),t0+k*B/2+rng.uniform(-.008,.010),.27,-.35+.1*k,.45)
# melodia sencilla
for b,m,v in[(8,78,.5),(10,76,.4),(11,74,.4),(12,73,.45),(14,71,.4),(16,74,.5),(18,76,.42),(19,78,.42),(20,81,.55),(23,78,.4),(24,78,.5),(26,76,.42),(27,74,.42),(28,74,.5),(30,71,.4),(32,71,.45),(33,74,.45),(34,78,.5),(36,76,.55),(38,73,.42),(40,78,.55),(43,81,.42),(44,78,.45),(46,74,.4),(48,78,.42)]:
    pon(piano(m,v,3.4),b*B,.33,.15,.7)
    if b>=16: pon(campana(m+12,.05),b*B+.01,.55,-.4,.9)
# pulso muy suave desde que entra el masaje hasta el modelo
for b in range(12,40):
    t=np.arange(int(.32*R))/R
    if b%2==0:pon(np.sin(2*np.pi*(46*t+9*(1-np.exp(-t*30))/30*6))*np.exp(-t*13)*np.minimum(1,t/.004),b*B,.15*min(1,(b-10)/8),0,.08)
    for q in(0,.5):
        t=np.arange(int(.09*R))/R;x=rng.normal(0,1,len(t));x=x-lp(x,5500);pon(x*np.exp(-t*55)*np.minimum(1,t/.012),(b+q)*B,.014*(1.5 if q else 1)*min(1,(b-10)/8),.35 if q else -.3,.3)
for s,v in(((6*B+.75),.5),(15*B+.35,.4),(15*B+1.15,.3)):pon(gota(v),s,.16,.2,1.)
# reverberacion
t=np.arange(int(3.2*R))/R;ir=np.stack([lp(rng.normal(0,1,len(t)),5200)*np.exp(-t*2.0)*np.minimum(1,t/.02) for _ in(0,1)],1);ir/=np.sqrt((ir**2).sum(0))
W=np.stack([fftconvolve(V[:,c],ir[:,c])[:N] for c in(0,1)],1);y=L+W*.85;y=y[:int(D*R)];n=len(y)
sos=butter(2,32,'high',fs=R,output='sos');y=np.stack([sosfilt(sos,y[:,c]) for c in(0,1)],1)
e=np.ones(n);k=int(2.6*R);e[-k:]=np.cos(np.linspace(0,np.pi/2,k))**1.3;e[:int(.15*R)]*=np.linspace(0,1,int(.15*R));y*=e[:,None]
y=np.tanh(y/np.abs(y).max())/np.tanh(1)*.62;wavfile.write(sys.argv[1],R,(y*32767).astype(np.int16))
