"""Quita solo las manchas de la pared; conserva su color y su luz. Uso: limpia.py P1|P2 salida ini fin"""
import sys;sys.path.insert(0,'w');import blanca as bl;from blanca import *
def refs():
    p=sp.run("ffmpeg -v error -i w/wall.png -vf eq=saturation=1.06:contrast=1.03 -f rawvideo -pix_fmt bgr24 -",shell=True,capture_output=True).stdout
    w=np.frombuffer(p,np.uint8).reshape(H,W,3).astype(np.float32)
    izq=[(-40,112),(100,137),(205,160),(290,180),(400,204),(500,226),(600,246),(700,263),(795,281),(795,1010),(420,985),(98,1015),(60,1062),(24,1110),(-40,1110)]
    der=[(795,281),(900,254),(1000,230),(1100,206),(1200,183),(1300,161),(1480,121),(1480,905),(1310,905),(1306,762),(940,748),(940,1000),(795,1010)]
    ac=[(254,176),(300,172),(400,196),(600,240),(636,254),(634,348),(604,348),(596,358),(562,357),(500,350),(400,339),(256,320)]
    P=np.clip(poly(izq,.8)+poly(der,.8),0,1);A=np.clip(poly(ac,.5)+poly([(1374,546),(1426,546),(1426,623),(1374,623)],.5),0,1)
    silla=np.zeros((H,W),np.uint8);cv2.fillPoly(silla,[np.int32([(x,y+OY) for x,y in [(380,1020),(550,870),(575,640),(650,615),(910,615),(970,800),(970,1020)]])],1)
    man=np.zeros((H,W),np.uint8)
    for q in ([(455,335),(620,350),(640,470),(560,480),(455,430)],[(235,175),(258,175),(258,325),(500,365),(640,350),(640,372),(500,385),(235,340)],[(0,340),(50,340),(50,380),(0,380)],[(1125,325),(1170,325),(1170,365),(1125,365)],[(200,820),(380,820),(380,900),(200,900)]):
        cv2.fillPoly(man,[np.int32([(x,y+OY) for x,y in q])],1)
    base=((P>.98)&(A<.02)&(silla==0)).astype(np.uint8);lado=(np.arange(W)<795)[None,:]
    def fondo(b,s):
        r=np.zeros_like(w)
        for L in(lado,~lado):
            g=(b*L).astype(np.float32);q=cv2.resize(w*g[...,None],(W//4,H//4),interpolation=cv2.INTER_AREA);d=cv2.resize(g,(W//4,H//4),interpolation=cv2.INTER_AREA);o=np.zeros_like(q);k=np.zeros_like(d)
            for z in(s,s*2.2,s*6):
                a=cv2.GaussianBlur(q,(0,0),z);e=cv2.GaussianBlur(d,(0,0),z);u=np.clip(e/.25,0,1)*(1-k);o+=a/np.maximum(e,1e-4)[...,None]*u[...,None];k+=u
            r+=cv2.resize(o/np.maximum(k,1e-3)[...,None],(W,H),interpolation=cv2.INTER_LINEAR)*L[...,None]
        return r
    b=base*(1-man)
    for _ in range(2):
        f=fondo(b,11);m2=(np.abs(cv2.GaussianBlur(w,(0,0),1.5)-f).max(2)>5).astype(np.uint8);b=base*(1-man)*(1-cv2.dilate(m2,np.ones((9,9))))
    f=fondo(b,11)
    # mapa de correccion: cuanto mas clara/limpia debe quedar cada zona (proporcion)
    zona=cv2.GaussianBlur((base*1.).astype(np.float32),(0,0),2)*P*(1-A)
    zona*=ss(cv2.distanceTransform(1-silla,cv2.DIST_L2,5),0,130)  # sin borde visible junto a la silla
    cv2.imwrite('w/limpio.jpg',np.hstack([w,w*(1-zona[...,None])+f*zona[...,None]])[OY:OY+1100])
    return w,f,zona
class Limpia(B):
    def __init__(s,hilos=1):
        s.w,s.f,s.z=refs();o=ort.SessionOptions();o.intra_op_num_threads=hilos;s.o=ort.InferenceSession('w/rvm.onnx',o,providers=['CPUExecutionProvider'])
        s.al={(x['p'],x['f']):(np.array(x['M']),x['pl']) for x in json.load(open('w/al2.json'))};s.reset()
    def toma(s,p,f):
        s.reset();s.gan=None;M,pl=s.al[(p,f)];T=lambda x:cv2.warpPerspective(x,M,(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)[Y0:Y1]
        s.W_,s.F_,s.Z_=T(s.w),T(s.f),T(s.z);P=cv2.imread(pl);s.pl=cv2.resize(cv2.cvtColor(P,6),(540,960),interpolation=cv2.INTER_AREA)
        m=np.zeros_like(s.pl);m[20:165]=255;s.k=cv2.goodFeaturesToTrack(s.pl,120,.01,9,mask=m);s.d=None
    def __call__(s,fr,ver=False):
        a=cv2.resize(s.mat(fr),(W,H),interpolation=cv2.INTER_LINEAR)[Y0:Y1];g=cv2.resize(cv2.cvtColor(fr,6),(540,960),interpolation=cv2.INTER_AREA)
        q,st,_=cv2.calcOpticalFlowPyrLK(s.pl,g,s.k,None,winSize=(25,25),maxLevel=2);ok=st[:,0]==1;d=np.median((q-s.k)[ok].reshape(-1,2),0)*W/540 if ok.sum()>15 else np.zeros(2)
        s.d=d if s.d is None else .5*s.d+.5*d;w,f,z=s.W_,s.F_,s.Z_
        if np.abs(s.d).max()>.25: M=np.float32([[1,0,s.d[0]],[0,1,s.d[1]]]);w,f,z=[cv2.warpAffine(x,M,(W,Y1-Y0),borderMode=cv2.BORDER_REPLICATE) for x in(w,f,z)]
        x=fr[Y0:Y1].astype(np.float32);R=lambda m:cv2.resize(m,(W//8,(Y1-Y0)//8),interpolation=cv2.INTER_AREA)
        rt=R(x)/np.maximum(R(w),15);u=(cv2.dilate(R(a),np.ones((5,5)))<.05)&(R(z)>.9);n=u.sum()
        if n>200:
            g0=np.median(rt[u],0) if s.gan is None else s.gan;u&=np.abs(rt/g0-1).max(2)<.2
            if u.sum()>150:
                k=u.astype(np.float32);o=np.zeros_like(rt);c=np.zeros_like(k)
                for t in(10,28,90):
                    A_=cv2.GaussianBlur(rt*k[...,None],(0,0),t);B_=cv2.GaussianBlur(k,(0,0),t);v=np.clip(B_/.3,0,1)*(1-c);o+=A_/np.maximum(B_,1e-4)[...,None]*v[...,None];c+=v
                o=(o+1e-3*g0)/(c[...,None]+1e-3);s.gan=o if s.gan is None else .8*s.gan+.2*o
        if s.gan is None: return fr.copy()
        gg=s.gan if s.gan.ndim==3 else np.ones((Y1-Y0,W,3),np.float32)*s.gan;gg=cv2.resize(gg.astype(np.float32),(W,Y1-Y0));L=f*gg
        # se corrige si el cuadro se parece a la pared (con mancha o ya limpia); objetos quedan intactos
        xs=cv2.GaussianBlur(x,(0,0),2);lo=cv2.GaussianBlur(np.minimum(w,f),(0,0),2)*gg;hi=cv2.GaussianBlur(np.maximum(w,f),(0,0),2)*gg
        e=np.maximum(np.maximum(lo-xs,xs-hi),0).max(2);sg=np.abs(cv2.GaussianBlur(w-f,(0,0),2)).max(2);tol=np.clip(sg*.6,0,14)
        k=(z*(1-a)*(1-ss(e,9+tol,18+tol)))[...,None]
        r=fr.copy();o=x*(1-k)+L*k;r[Y0:Y1]=np.clip(o+k*s.gr[:Y1-Y0],0,255).astype(np.uint8);return (r,a,k) if ver else r
    gr=np.random.default_rng(3).normal(0,.7,(Y1-Y0,W,1)).astype(np.float32)
if __name__=='__main__':
    p,sal,i0,i1=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);C=[c['f'] for c in json.load(open(p+'.json'))['clips']];b=Limpia()
    e=sp.Popen(f"ffmpeg -v error -ss {max(0,(i0-.4)/30):.5f} -i {p}-base.mp4 -frames:v {i1-i0} -f rawvideo -pix_fmt bgr24 -",shell=True,stdout=sp.PIPE)
    q=sp.Popen(f"ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s {W}x{H} -r 30 -i - -c:v libx264 -threads 1 -preset veryfast -crf 14 -g 15 -pix_fmt yuv420p {sal}",shell=True,stdin=sp.PIPE)
    for i in range(i0,i1):
        f=np.frombuffer(e.stdout.read(W*H*3),np.uint8).reshape(H,W,3)
        if i in C or i==i0:
            b.toma(p,max(c for c in C if c<=i))
            for _ in range(3): b.mat(f)
        q.stdin.write(b(f).tobytes())
        if i%100==0: print(i,flush=True)
    q.stdin.close();print('fin',q.wait(),flush=True)
