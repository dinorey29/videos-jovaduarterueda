import cv2,json,sys,subprocess,numpy as np
b,tf=sys.argv[1],float(sys.argv[2]);L=json.load(open('lab.json'))[b];w,h=1440,2560
p=subprocess.Popen(['ffmpeg','-v','error','-i',f'u/IMG_{b}.MOV','-map','0:v:0','-t',str(tf),'-r','30','-vf',f'scale={w}:{h}','-f','rawvideo','-pix_fmt','bgr24','-'],stdout=subprocess.PIPE)
q=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{w}x{h}','-r','30','-i','-','-c:v','libx264','-preset','veryfast','-crf','12','-g','15','-pix_fmt','yuv420p',f'bl_{b}.mp4'],stdin=subprocess.PIPE)
i=0
while True:
    d=p.stdout.read(w*h*3)
    if len(d)<w*h*3: break
    f=np.frombuffer(d,np.uint8).reshape(h,w,3).copy()
    P=np.float32(L[min(i,len(L)-1)])*w/1080;c=P.mean(0);P=c+(P-c)*1.3
    m=np.zeros((h,w),np.uint8);cv2.fillConvexPoly(m,cv2.convexHull(P).astype(int),255);x,y,ww,hh=cv2.boundingRect(m)
    if ww and hh:
        r=f[y:y+hh,x:x+ww];s=cv2.resize(cv2.resize(cv2.GaussianBlur(r,(0,0),25),(max(1,ww//70),max(1,hh//70)),interpolation=cv2.INTER_AREA),(ww,hh),interpolation=cv2.INTER_CUBIC)
        a=cv2.GaussianBlur(m[y:y+hh,x:x+ww],(0,0),5)[...,None]/255;f[y:y+hh,x:x+ww]=(r*(1-a)+s*a).astype(np.uint8)
    q.stdin.write(f.tobytes());i+=1
q.stdin.close();q.wait()
