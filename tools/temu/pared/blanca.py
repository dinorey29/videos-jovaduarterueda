"""Pared blanca: fuera = cuadro + pared*(blanco - pared real). Uso: blanca.py entrada json salida ini fin | prueba"""
import cv2,numpy as np,onnxruntime as ort,json,sys,subprocess as sp
W,H=1440,2560;Y0,Y1=440,1640;OY=380
cv2.setNumThreads(1)
def poly(L,soft=1.2,shape=(H,W)):
    m=np.zeros(shape,np.uint8);cv2.fillPoly(m,[np.int32([(x*16,(y+OY)*16) for x,y in L])],255,cv2.LINE_AA,4);return cv2.GaussianBlur(m,(0,0),soft).astype(np.float32)/255
def ss(x,a,b): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def prep():
    p=sp.run("ffmpeg -v error -i w/wall.png -vf eq=saturation=1.06:contrast=1.03 -f rawvideo -pix_fmt bgr24 -",shell=True,capture_output=True).stdout
    w=np.frombuffer(p,np.uint8).reshape(H,W,3).astype(np.float32)
    izq=[(-40,100),(0,107),(100,125),(205,147),(290,166),(400,190),(500,212),(600,232),(700,251),(795,270),(795,1010),(420,1000),(98,1030),(60,1075),(24,1130),(24,1190),(45,1212),(-40,1232)]
    der=[(795,270),(900,241),(1000,217),(1100,193),(1200,170),(1300,148),(1480,108),(1480,905),(1400,905),(1290,905),(1300,800),(940,790),(940,1000),(795,1010)]
    ac=[(260,190),(300,179),(400,204),(600,248),(630,262),(628,342),(604,340),(590,352),(560,359),(500,351),(400,335),(262,314)]
    sw=[(1380,552),(1420,552),(1420,617),(1380,617)]
    L,R=poly(izq,.8),poly(der,.8);A=poly(ac,1.);S=poly(sw,1.)
    pared=np.clip(np.maximum(poly(izq+[]) ,0)+0,0,1);pared=np.clip(L+R,0,1)
    # silla fuera: zona tapada se rellena con la pared vecina
    lum=w.mean(2);hsv=cv2.cvtColor(w.astype(np.uint8),cv2.COLOR_BGR2HSV)
    buena=((pared>.98)&(A<.01)&(lum>105)&(hsv[...,1]<75)).astype(np.uint8);buena=cv2.erode(buena,np.ones((9,9)))
    silla=np.zeros((H,W),np.uint8);cv2.fillPoly(silla,[np.int32([(x,y+OY) for x,y in [(390,1020),(560,870),(585,640),(660,625),(900,625),(960,800),(960,1020)]])],1);buena[silla>0]=0
    def suave(m,s):
        g=(buena*(m>.5)).astype(np.float32);q=cv2.resize(w*g[...,None],(W//8,H//8),interpolation=cv2.INTER_AREA);d=cv2.resize(g,(W//8,H//8),interpolation=cv2.INTER_AREA);o=np.zeros_like(q);k=np.zeros_like(d)
        for z in(s,s*2.5,s*7):
            a=cv2.GaussianBlur(q,(0,0),z);b=cv2.GaussianBlur(d,(0,0),z);u=np.clip(b/.15,0,1)*(1-k);o+=(a/np.maximum(b,1e-4)[...,None])*u[...,None];k+=u
        return cv2.resize(o/np.maximum(k,1e-3)[...,None],(W,H),interpolation=cv2.INTER_CUBIC)
    lado=(np.arange(W)<795)[None,:,None]
    ws=np.where(lado,suave(L,8),suave(R,8))
    wp=np.where((buena>0)[...,None]|((pared>.02)&(silla==0)&(lum>95))[...,None],w,ws)
    big=np.where(lado,suave(L,22),suave(R,22)).mean(2)
    n=246*np.clip(big/206,.4,1.02)**.18
    N=np.stack([n*.998,n*.999,n],-1)
    # zonas con manchas conocidas: borde del aire, clavos y rayones
    man=((np.abs(cv2.GaussianBlur(w,(0,0),1)-ws).max(2)>17)&(cv2.erode((pared>.98).astype(np.uint8),np.ones((5,5)))>0)&(cv2.dilate(silla,np.ones((25,25)))==0)).astype(np.uint8);man[OY+560:]=0
    man=cv2.dilate(man,np.ones((21,21)));aro=cv2.dilate((A>.5).astype(np.uint8),cv2.getStructuringElement(2,(41,41)));fz=cv2.GaussianBlur(np.maximum(man,aro).astype(np.float32),(0,0),1.5)
    cv2.imwrite('w/fz.jpg',cv2.resize(fz*255,(720,1280)))
    return dict(fz=fz,w=wp.astype(np.float32),ws=ws.astype(np.float32),N=np.clip(N,0,250).astype(np.float32),pared=pared*(1-A)*(1-S),casa=np.clip(A+S,0,1),ref=cv2.resize(cv2.cvtColor(w.astype(np.uint8),6),(540,960),interpolation=cv2.INTER_AREA))
class B:
    def __init__(s,hilos=1):
        s.p=prep();o=ort.SessionOptions();o.intra_op_num_threads=hilos;s.o=ort.InferenceSession('w/rvm.onnx',o,providers=['CPUExecutionProvider'])
        r=s.p['ref'];m=np.zeros_like(r);m[20:200]=255;m[180:285,80:250]=255;ma=np.zeros_like(r);ma[205:285,90:245]=255
        s.k=np.concatenate([cv2.goodFeaturesToTrack(r,200,.01,7,mask=m),cv2.goodFeaturesToTrack(r,60,.01,5,mask=ma)]);s.reset()
    def reset(s): s.r=[np.zeros((1,1,1,1),np.float32)]*4;s.M=None;s.gan=None
    def mat(s,f):
        q=cv2.resize(f,(720,1280),interpolation=cv2.INTER_AREA)[...,::-1].astype(np.float32).transpose(2,0,1)[None]/255
        n=[i.name for i in s.o.get_inputs()];d=dict(zip(n[1:5],s.r));d[n[0]]=q;d[n[5]]=np.array([.4],np.float32)
        x=s.o.run(None,d);s.r=x[2:6];return x[1][0,0]
    def reg(s,f):
        g=cv2.resize(cv2.cvtColor(f,6),(540,960),interpolation=cv2.INTER_AREA);q,st,_=cv2.calcOpticalFlowPyrLK(s.p['ref'],g,s.k,None,winSize=(31,31),maxLevel=3)
        ok=st[:,0]==1;M=None
        if ok.sum()>25: M,inl=cv2.estimateAffine2D(s.k[ok],q[ok],ransacReprojThreshold=.8);s.inl=(int(inl.sum()),int(ok.sum()))
        if M is None or abs(M[0,0]-1)>.06 or abs(M[1,1]-1)>.06 or abs(M[0,1])>.05 or abs(M[1,0])>.05 or inl.sum()<30: M=s.M if s.M is not None else np.float64([[1,0,0],[0,1,0]])
        s.M=M if s.M is None else (.6*s.M+.4*M);X=s.M.copy();X[:,2]*=W/540;return X
    def __call__(s,f,ver=False):
        a=cv2.resize(s.mat(f),(W,H),interpolation=cv2.INTER_LINEAR)[Y0:Y1];M=s.reg(f);M[1,2]+=M[1,1]*0
        T=lambda x:cv2.warpAffine(x,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)[Y0:Y1]
        wp,ws,N,P,C,Z=(T(s.p[k]) for k in('w','ws','N','pared','casa','fz'));x=f[Y0:Y1].astype(np.float32)
        # luz de este cuadro: proporcion local entre la pared real y la referencia
        q8=(W//8,(Y1-Y0)//8);rs=lambda m:cv2.resize(m,q8,interpolation=cv2.INTER_AREA)
        xs,wq,as_,Ps=rs(x),rs(wp),rs(a),rs(P);z=(cv2.dilate(as_,np.ones((5,5)))<.05)&(Ps>.97)
        rt=xs/np.maximum(wq,20);rm=rt.mean(2)
        if z.sum()>250:
            # pared = la proporcion mas comun entre zonas claras y poco saturadas
            c0=xs.max(2)-xs.min(2);cand=z&(rm>.45)&(rm<1.5)&(c0<75)
            if cand.sum()>250:
                g0=np.median(rt[cand],0);ok=cand&(np.abs(rt/g0-1).max(2)<.18)
                if s.gan is not None: ok&=(np.abs(rt/np.maximum(s.gan,.05)-1).max(2)<.16)
                if ok.sum()>150:
                    k0=ok.astype(np.float32);num=rt*k0[...,None];mp=np.zeros_like(rt);ac=np.zeros_like(k0)
                    for z0 in(12,30,90):
                        A_=cv2.GaussianBlur(num,(0,0),z0);B_=cv2.GaussianBlur(k0,(0,0),z0);u=np.clip(B_/.3,0,1)*(1-ac);mp+=A_/np.maximum(B_,1e-4)[...,None]*u[...,None];ac+=u
                    mp=(mp+1e-3*g0)/(ac[...,None]+1e-3)
                    s.gan=mp if s.gan is None else .75*s.gan+.25*mp
        if s.gan is None: s.gan=np.ones((q8[1],q8[0],3),np.float32)
        gg=cv2.resize(s.gan.astype(np.float32),(W,Y1-Y0),interpolation=cv2.INTER_LINEAR);wg=wp*gg
        d=cv2.GaussianBlur(x-wg,(0,0),1.6);l=np.abs(d.mean(2));cr=np.abs(d-d.mean(2,keepdims=True)).max(2);D=np.maximum(ss(l,13,30),ss(cr,9,22))
        am=cv2.dilate(a,np.ones((7,7)));v=(1-a)*(1-D*(1-Z*(1-ss(am,.05,.4))))
        # huecos falsos dentro del cuerpo u objetos: solo queda pared conectada y grande
        t=cv2.resize(((v*P)>.5).astype(np.uint8),(W//4,(Y1-Y0)//4),interpolation=cv2.INTER_NEAREST);ds=cv2.resize(l+cr,(W//4,(Y1-Y0)//4),interpolation=cv2.INTER_AREA);nc,lb,stt,_=cv2.connectedComponentsWithStats(t,connectivity=4)
        mal=np.isin(lb,[i for i in range(1,nc) if stt[i,4]<500 or (stt[i,4]<7000 and ds[lb==i].mean()>7)]);
        if mal.any(): v*=1-cv2.GaussianBlur(cv2.resize(cv2.dilate(mal.astype(np.uint8),np.ones((3,3))).astype(np.float32),(W,Y1-Y0)),(0,0),2)
        k=(v*P)[...,None];o=x+k*(N-wg);q=ss(k,.88,.985);o=o*(1-q)+N*q
        # aire y tomacorriente: mismas formas, blancos sin amarillo
        gy=x.mean(2);led=ss(x[...,2]-x[...,0],35,60);t=ss(gy/np.maximum(gg.mean(2),.3),35,115)
        g2=gy*(1+t*(np.clip(N.mean(2)/np.maximum((ws*gg).mean(2),1),1,2.2)*.97-1));y=np.repeat(np.minimum(g2,240)[...,None],3,2);c=(C*(1-a)*(1-led))[...,None];o=o*(1-c)+y*c
        r=f.copy();r[Y0:Y1]=np.clip(o,0,255).astype(np.uint8)
        return (r,a,v*P) if ver else r
if __name__=='__main__':
    e,j,sal,i0,i1=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5])
    cl={c['f'] for c in json.load(open(j))['clips']};b=B()
    p=sp.Popen(f"ffmpeg -v error -ss {i0/30:.5f} -i {e} -frames:v {i1-i0} -f rawvideo -pix_fmt bgr24 -",shell=True,stdout=sp.PIPE)
    q=sp.Popen(f"ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 30 -i - -c:v libx264 -threads 1 -preset veryfast -crf 14 -g 15 -pix_fmt yuv420p {sal}",shell=True,stdin=sp.PIPE)
    for i in range(i0,i1):
        f=np.frombuffer(p.stdout.read(W*H*3),np.uint8).reshape(H,W,3)
        if i in cl:
            b.reset()
            for _ in range(3): b.mat(f)
        q.stdin.write(b(f).tobytes())
        if i%100==0: print(i,flush=True)
    q.stdin.close();q.wait();print('fin',flush=True)
