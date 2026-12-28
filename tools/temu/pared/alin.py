# alineacion por toma: mediana de cada corte -> homografia con la referencia
import cv2,numpy as np,json,sys
from multiprocessing import Pool
W,H=1440,2560
def ref():
    r=cv2.imread('w/wall.png');return r
def masc(sh):
    m=np.zeros((H,W),np.uint8);m[40:480]=255;cv2.fillPoly(m,[np.int32([(0,480),(1440,480),(795,655),(700,760),(240,740),(0,700)])],255);m[480:1100,1300:]=255;return cv2.resize(m,(1080,1920))
def uno(a):
    cv2.setNumThreads(1);p,k,b=a;R=cv2.cvtColor(cv2.resize(ref(),(1080,1920)),6);f0=k['f'];F=[];c=cv2.VideoCapture(p+'-base.mp4')
    for t in np.linspace(f0+1,max(f0+2,b-3),7).astype(int):
        c.set(1,int(t));ok,q=c.read()
        if ok:F.append(cv2.resize(q,(1080,1920)))
    P=np.median(np.stack(F),0).astype(np.uint8);cv2.imwrite(f'w/cp_{p}_{f0}.png',P)
    s=cv2.SIFT_create(4000,contrastThreshold=.01);cl=cv2.createCLAHE(3,(8,8));m0=masc(0)
    kr,dr=s.detectAndCompute(cl.apply(R),m0);kp,d=s.detectAndCompute(cl.apply(cv2.cvtColor(P,6)),cv2.dilate(m0,np.ones((41,41))))
    # solo se comparan puntos cercanos: el techo es repetitivo
    A=np.float32([x.pt for x in kr]);B=np.float32([x.pt for x in kp]);X=[]
    for i in range(len(A)):
        z=np.where(np.abs(B-A[i]).max(1)<28)[0]
        if len(z)<1: continue
        e=np.linalg.norm(d[z]-dr[i],axis=1);o=np.argsort(e)
        if e[o[0]]<260 and (len(o)<2 or e[o[0]]<.8*e[o[1]]): X.append((i,z[o[0]]))
    X=np.array(X).reshape(-1,2);M,z=cv2.findHomography(A[X[:,0]],B[X[:,1]],cv2.RANSAC,2.) if len(X)>12 else (None,None)
    if M is None: return dict(p=p,f=f0,b=k['b'],M=None,n=0,ac=0,tot=len(X))
    z=z[:,0]>0;Q=A[X[:,0]][z];ac=int(((Q[:,1]>410)&(Q[:,1]<560)&(Q[:,0]<480)).sum())
    S=np.diag([W/1080,W/1080,1.]);M=S@M@np.linalg.inv(S);e=lambda x,y:(lambda v:(round(v[0]/v[2]-x,1),round(v[1]/v[2]-y,1)))(M@np.array([x,y,1.]))
    return dict(p=p,f=f0,b=k['b'],M=M.tolist(),n=int(z.sum()),tot=len(X),ac=ac,aire=e(440,640),der=e(1400,960),abajo=e(60,1350))
if __name__=='__main__':
    T=[]
    for p,f in(('P1',4697),('P2',4282)):
        J=json.load(open(p+'.json'))['clips'];T+=[(p,k,J[i+1]['f'] if i+1<len(J) else f) for i,k in enumerate(J)]
    with Pool(4) as P: O=P.map(uno,T,1)
    json.dump(O,open('w/al.json','w'))
    for x in O: print(x['p'],x['f'],x['b'],x['n'],x['tot'],x['ac'],x.get('aire'),x.get('der'),x.get('abajo'))
