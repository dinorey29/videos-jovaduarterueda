import sys;sys.path.insert(0,'w');from alin import *
R=cv2.cvtColor(cv2.resize(ref(),(1080,1920)),6);m0=masc(0)
def uno(a):
    cv2.setNumThreads(1);p,k=a;P=cv2.imread(f"w/cp_{p}_{k['f']}.png");s=cv2.SIFT_create(3000,contrastThreshold=.01);cl=cv2.createCLAHE(3,(8,8))
    kr,dr=s.detectAndCompute(cl.apply(R),m0);kp,d=s.detectAndCompute(cl.apply(cv2.cvtColor(P,6)),cv2.dilate(m0,np.ones((41,41))));r=dict(p=p,f=k['f'],b=k['b'],br=float(P.mean()),kp=len(kp),M=None,n=0,ac=0)
    if len(kp)<30:return r
    A=np.float32([x.pt for x in kr]);B=np.float32([x.pt for x in kp]);D=np.sqrt(np.maximum((dr**2).sum(1)[:,None]+(d**2).sum(1)[None]-2*dr@d.T,0))
    sh=np.float32([-4,30]) if k['b']<'9839' else np.float32([0,0]);D[np.abs(A[:,None]+sh-B[None]).max(2)>(14 if k['b']<'9839' else 28)]=1e4;o=np.argpartition(D,1,1)[:,:2];v=np.take_along_axis(D,o,1);i=np.where((v[:,0]<260)&(v[:,0]<.8*v[:,1]))[0]
    if len(i)<15:return r
    A,B=A[i],B[o[i,0]];M,z=cv2.findHomography(A,B,cv2.RANSAC,2.)
    if M is None:return r
    z=z[:,0]>0;Q=A[z];S=np.diag([W/1080,W/1080,1.]);M=S@M@np.linalg.inv(S);e=lambda x,y:(lambda v:(round(float(v[0]/v[2]-x),1),round(float(v[1]/v[2]-y),1)))(M@np.array([x,y,1.]))
    r.update(M=M.tolist(),n=int(z.sum()),ac=int(((Q[:,1]>410)&(Q[:,1]<560)&(Q[:,0]<480)).sum()),e=[e(440,640),e(520,780),e(1400,960),e(60,1350)]);return r
if __name__=='__main__':
    with Pool(4) as P:O=P.map(uno,[(p,k) for p in('P1','P2') for k in json.load(open(p+'.json'))['clips']],2)
    json.dump(O,open('w/al.json','w'))
    for x in O:print(x['p'],x['f'],x['b'],round(x['br']),x['n'],x['ac'],*x.get('e',['NO']))
