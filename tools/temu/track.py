import cv2,numpy as np,json,sys
# pts de la etiqueta en fotograma de referencia (sin voltear), 1080x1920
def run(b,tref,t1,box):
    c=cv2.VideoCapture(f'px/IMG_{b}.mp4');F=[]
    while True:
        ok,f=c.read()
        if not ok or len(F)>t1*30: break
        F.append(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY))
    n=len(F);r=int(tref*30);s=cv2.SIFT_create(3000)
    out=[None]*n;q=np.float32(box);out[r]=q
    def go(rng):
        prev=r;pq=q.copy()
        for i in rng:
            m=np.zeros_like(F[prev]);cv2.fillConvexPoly(m,cv2.convexHull(pq).astype(int),255);m=cv2.dilate(m,np.ones((41,41)))
            p=cv2.goodFeaturesToTrack(F[prev],300,0.01,5,mask=m)
            if p is not None:
                p2,st,_=cv2.calcOpticalFlowPyrLK(F[prev],F[i],p,None,winSize=(41,41),maxLevel=5)
                pb,sb,_=cv2.calcOpticalFlowPyrLK(F[i],F[prev],p2,None,winSize=(41,41),maxLevel=5)
                g=(st[:,0]==1)&(sb[:,0]==1)&(np.linalg.norm(p-pb,axis=2)[:,0]<2)
                if g.sum()>=6:
                    M,_=cv2.estimateAffinePartial2D(p[g],p2[g],ransacReprojThreshold=4)
                    if M is not None: pq=cv2.transform(pq[None],M)[0]
            out[i]=pq.copy();prev=i
    go(range(r+1,n));go(range(r-1,-1,-1))
    return [o.tolist() for o in out]
# coordenadas desde las vistas volteadas: x=1080-X*1080/700 ; y=820+Y*1080/700
def cv(P): return [[1080-x*1080/700,820+y*1080/700] for x,y in P]
k=700/642
R={'9832':run('9832',2.5,6.3,cv([(6*k,300*k),(112*k,268*k),(148*k,488*k),(22*k,520*k)])),
'9833':run('9833',3,6.3,cv([(92*k,178*k),(196*k,232*k),(135*k,400*k),(28*k,350*k)])),
'9836':run('9836',3,17,cv([(170*k,480*k),(330*k,535*k),(270*k,660*k),(100*k,600*k)]))}
json.dump(R,open('lab.json','w'))
for b,v in R.items():
    c=cv2.VideoCapture(f'px/IMG_{b}.mp4');T=[];i=0
    st=12 if b!='9836' else 27
    while i<len(v):
        ok,f=c.read()
        if not ok:break
        if i%st==0:
            cv2.polylines(f,[np.int32(v[i])],True,(0,0,255),8);f=cv2.resize(cv2.flip(f,1),(270,480));cv2.putText(f,f'{i/30:.1f}',(5,25),0,.8,(0,255,255),2);T.append(f)
        i+=1
    while len(T)%10:T.append(np.zeros((480,270,3),np.uint8))
    cv2.imwrite(f'k{b}.jpg',np.vstack([np.hstack(T[j:j+10]) for j in range(0,len(T),10)]))
