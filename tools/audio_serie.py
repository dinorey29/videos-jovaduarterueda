"""Mezcla voz + musica + efectos. Uso: audio_serie.py id  (sin voz genera tiempos de prueba en silencio)"""
import json,os,sys,numpy as np,soundfile as sf
K=sys.argv[1];O=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';sr=24000;FPS=30
# acordes, tempo, tipo de musica, efectos (frase, palabra, sonido)
CF={'llorona':([[45,52,57,60],[41,48,53,57],[43,50,55,58],[40,47,52,56]],72,'miedo',41,[(0,'llorar','lamento'),(1,'llorona','trueno'),(2,'aguas','agua'),(3,'caminar','pasos'),(4,'magdalena','agua'),(4,'quebradas','gotas'),(4,'tarumama','campana'),(5,'libro','pagina'),(5,'lloraba','lamento'),(6,'viento','viento'),(6,'animal','buho'),(7,'puerta','puerta'),(7,'luz','clic')]),
'mohan':([[50,57,62,65],[48,55,60,64],[46,53,58,62],[45,52,57,61]],96,'selva',52,[(0,'tabaco','fuego'),(1,'enorme','golpe'),(1,'ojos','campana'),(2,'crecer','agua'),(2,'enredar','latigo'),(2,'voltear','chapuzon'),(3,'vacía','caida'),(4,'ropa','gotas'),(4,'fondo','burbujas'),(5,'tesoros','monedas'),(6,'cantando','silbido'),(7,'giro','barrido'),(8,'villano','golpe')]),
'tornado':([[57,60,64,69],[53,57,60,65],[55,59,62,67],[52,56,59,64]],124,'accion',63,[(0,'arrancar','madera'),(1,'caliente','fuego'),(1,'frío','campana'),(2,'rápido','viento'),(2,'lápiz','palitos'),(3,'levanta','subida'),(3,'supercelda','trueno'),(4,'nunca','caida'),(5,'patinadora','hielo'),(5,'suelo','golpe'),(6,'fuerte','barrido'),(6,'carro','motor'),(7,'soledad','sirena'),(8,'métete','puerta')]),
'universo':([[53,60,64,69],[55,62,67,71],[57,64,69,72],[52,59,64,67]],88,'espacio',74,[(0,'televisor','estatica'),(1,'apretado','subida'),(2,'crecer','explosion'),(2,'estiró','barrido'),(3,'átomos','campana'),(3,'luz','hielo'),(4,'ruido','estatica'),(5,'encendieron','fuego'),(5,'hierro','metal'),(6,'tierra','golpe'),(7,'antes','caida'),(8,'estrellas','monedas')]),
'tortuga':([[50,57,62,66],[47,54,59,62],[43,50,55,59],[45,52,57,61]],104,'mar',85,[(0,'cuando','olas'),(0,'pero','golpe'),(1,'es','olas'),(1,'sube','pasos'),(1,'cava','arena'),(1,'cien','burbujas'),(2,'lágrimas','gotas'),(2,'gelatina','resorte'),(3,'bajemos','chapuzon'),(3,'sal','arena'),(3,'comer','mordida'),(4,'cámaras','clic'),(4,'doscientas','monedas'),(5,'tomaras','burbujas'),(5,'deshidratarías','caida'),(6,'secreto','campana'),(6,'sangre','latido'),(7,'doble','hielo'),(8,'estudio','pagina'),(8,'ocho','subida'),(8,'cuatro','cristal'),(9,'nadie','olas'),(10,'para','barrido'),(10,'te','campana')]),
'mapa':([[48,55,60,64],[45,52,57,60],[41,48,53,57],[43,50,55,59]],112,'viaje',96,[(0,'mentido','subida'),(0,'mira','barrido'),(1,'realidad','caida'),(1,'catorce','burbujas'),(2,'rusia','golpe'),(2,'doble','subida'),(3,'chiquita','clic'),(3,'españa','resorte'),(4,'quién','campana'),(4,'gerardus','pagina'),(4,'marineros','olas'),(5,'pela','arena'),(5,'rompe','madera'),(6,'estiró','resorte'),(6,'polos','barrido'),(7,'recta','pasos'),(7,'brújula','metal'),(7,'mar','olas'),(8,'celular','clic'),(8,'africana','monedas'),(8,'reales','hielo'),(9,'desconfía','golpe'),(9,'te','campana')]),
'rana':([[45,52,57,64],[41,48,57,60],[48,55,60,64],[43,50,59,62]],96,'invierno',107,[(0,'congelada','hielo'),(0,'pero','golpe'),(1,'es','campana'),(1,'norteamérica','barrido'),(2,'cuando','viento'),(2,'esconde','arena'),(2,'frío','hielo'),(3,'hielo','cristal'),(3,'carrera','palitos'),(3,'hígado','campana'),(3,'azúcar','monedas'),(4,'células','burbujas'),(4,'rompe','madera'),(5,'tercios','gotas'),(5,'dura','metal'),(6,'corazón','latido'),(6,'completo','caida'),(7,'si','viento'),(7,'dañaría','madera'),(8,'científicos','pasos'),(8,'dieciocho','monedas'),(8,'seis','pagina'),(8,'grados','caida'),(8,'todas','subida'),(9,'primavera','gotas'),(9,'latir','latido'),(9,'cerebro','campana'),(9,'patas','resorte'),(10,'saltando','resorte'),(10,'pareja','chapuzon'),(11,'estudian','pagina'),(11,'órganos','latido'),(12,'tú','viento'),(12,'te','campana')]),
'patasola':([[45,52,57,60],[45,51,57,60],[43,50,55,58],[41,48,53,56]],84,'monte',118,[(0,'monte','pasos'),(0,'una','golpe'),(0,'no','campana'),(0,'pierdas','viento'),(1,'patasola','trueno'),(1,'bosques','barrido'),(1,'saltando','salto'),(2,'pezuña','metal'),(2,'puesta','madera'),(3,'sigue','pasos'),(3,'contrario','barrido'),(3,'pierde','buho'),(4,'lamento','lamento'),(4,'acercas','pagina'),(4,'joven','campana'),(5,'cara','caida'),(5,'entiendes','golpe'),(6,'salió','fuego'),(6,'campesina','silbido'),(6,'otro','caida'),(6,'hacha','golpe'),(7,'monte','gotas'),(7,'alma','viento'),(8,'persigue','salto'),(8,'cazadores','palitos'),(8,'tumban','madera'),(9,'espanto','trueno'),(9,'guardiana','campana'),(10,'defiendes','clic'),(10,'hacha','metal'),(10,'tusa','palitos'),(10,'candela','fuego'),(11,'corriendo','pasos'),(11,'te','campana')]),
'piramide':([[45,52,57,61],[46,53,58,62],[45,50,57,62],[43,50,55,58]],100,'viaje',141,[(0,'hueco','golpe'),(0,'nadie','campana'),(1,'pirámide','barrido'),(1,'cuatro','arena'),(2,'treinta','subida'),(2,'tres','motor'),(3,'visto','fuego'),(3,'descubrieron','barrido'),(3,'muones','cristal'),(3,'cielo','caida'),(3,'atraviesan','palitos'),(4,'sonido','metal'),(4,'ondas','silbido'),(4,'miden','clic'),(5,'cámara','monedas'),(5,'peso','golpe'),(5,'todavía','viento'),(6,'te','campana')]),
'tabano':([[45,52,57,60],[43,50,55,58],[41,48,53,57],[44,52,56,59]],116,'accion',153,[(0,'insecto','motor'),(0,'corta','metal'),(1,'tábano','barrido'),(1,'hembra','golpe'),(2,'aterriza','caida'),(2,'abre','resorte'),(2,'cuchillas','cristal'),(3,'rompe','arena'),(3,'tijeras','clic'),(3,'vasos','latido'),(4,'saliva','gotas'),(4,'bebe','burbujas'),(4,'esponja','agua'),(5,'para','campana'),(5,'proteína','subida'),(5,'huevos','monedas'),(5,'macho','silbido'),(6,'te','campana')]),
'hielo':([[50,57,62,65],[46,53,58,62],[48,55,60,64],[45,52,57,61]],104,'viaje',167,[(0,'derrite','cristal'),(0,'ciudad','golpe'),(1,'mar','olas'),(1,'edificio','subida'),(2,'colombia','barrido'),(2,'cartagena','chapuzon'),(2,'barranquilla','agua'),(3,'florida','viento'),(3,'londres','campana'),(3,'venecia','burbujas'),(4,'bogotá','resorte'),(4,'seiscientos','monedas'),(5,'miles','clic'),(5,'subiendo','hielo'),(6,'recuerda','campana')]),
'chupacabras':([[45,52,57,60],[41,48,53,57],[44,50,56,59],[40,47,52,56]],78,'miedo',179,[(0,'monstruo','trueno'),(0,'gota','gotas'),(1,'chupacabras','golpe'),(1,'puerto','olas'),(2,'mujer','puerta'),(2,'púas','metal'),(2,'miedo','viento'),(3,'raro','campana'),(3,'película','clic'),(4,'cuerpos','pasos'),(4,'pruebas','cristal'),(4,'perros','palitos'),(4,'sarna','caida'),(5,'patasola','lamento'),(5,'huella','salto'),(6,'recuerda','campana')]),
'jirafa':([[48,55,60,64],[45,52,57,60],[43,50,55,59],[41,48,57,60]],114,'corto',233,[(0,'cuello','resorte'),(0,'agua','agua'),(1,'metros','subida'),(2,'corazón','latido'),(2,'doble','golpe'),(3,'cabeza','caida'),(3,'pasa','clic'),(4,'red','cristal'),(4,'bolsa','burbujas'),(5,'levantarse','barrido'),(5,'corazón','latido'),(5,'evita','campana'),(6,'media','metal'),(7,'recuerda','campana')]),
'latino':([[50,57,62,66],[47,54,59,62],[43,50,55,59],[45,52,57,61]],120,'corto',241,[(0,'latinoamérica','barrido'),(0,'tuyo','golpe'),(1,'rusia','caida'),(1,'seiscientos','subida'),(2,'economía','monedas'),(2,'detrás','clic'),(3,'café','burbujas'),(3,'selva','buho'),(4,'fútbol','golpe'),(4,'diez','monedas'),(5,'soñó','campana'),(5,'pero','pagina'),(6,'colombia','barrido'),(6,'duró','cristal'),(7,'capital','madera'),(7,'recuerda','campana')]),
'anonuevo':([[48,55,60,64],[43,50,59,62],[45,52,57,60],[41,48,57,60]],116,'viaje',251,[(0,'doce','clic'),(0,'isla','explosion'),(1,'kiritimati','barrido'),(1,'primer','olas'),(2,'doce','campana'),(2,'cinco','buho'),(3,'línea','metal'),(3,'movió','resorte'),(4,'borró','pagina'),(4,'acostaron','caida'),(4,'levantaron','subida'),(5,'vecina','olas'),(5,'brinda','cristal'),(6,'cerca','motor'),(7,'isla','agua'),(7,'viejo','viento'),(8,'abrazo','latido'),(8,'mándale','barrido'),(8,'feliz','explosion'),(8,'recuerda','campana')]),
'madremonte':([[45,52,57,60],[41,48,53,57],[43,50,55,58],[40,47,52,56]],88,'monte',263,[(0,'monte','pasos'),(0,'árbol','golpe'),(0,'alguien','viento'),(1,'madremonte','trueno'),(1,'bosques','barrido'),(2,'mujer','campana'),(2,'musgo','gotas'),(2,'pelo','viento'),(3,'enoja','golpe'),(3,'borran','palitos'),(3,'días','pasos'),(4,'tormenta','trueno'),(4,'gritar','lamento'),(5,'baña','agua'),(5,'crece','subida'),(5,'lleva','olas'),(6,'quién','campana'),(6,'tumba','madera'),(6,'cazador','clic'),(6,'invade','metal'),(7,'infieles','cristal'),(8,'lista','pagina'),(8,'cuida','gotas'),(9,'guardiana','campana'),(10,'leyenda','fuego'),(10,'quizás','buho'),(11,'caimán','chapuzon'),(12,'tú','viento'),(12,'recuerda','campana')]),
'ajolote':([[48,55,60,64],[43,52,57,60],[45,52,57,62],[41,48,57,60]],112,'corto',271,[(0,'dedo','resorte'),(0,'animal','subida'),(1,'huesos','palitos'),(1,'cicatriz','cristal'),(2,'ajolote','burbujas'),(2,'mira','barrido'),(3,'piel','agua'),(3,'células','burbujas'),(3,'botón','resorte'),(4,'aplana','golpe'),(4,'salen','subida'),(5,'sabe','campana'),(5,'recuerdan','clic'),(6,'corazón','latido'),(6,'médula','estatica'),(6,'cerebro','campana'),(7,'casa','puerta'),(7,'xochimilco','burbujas'),(7,'quedan','caida'),(8,'recuerda','campana')]),
'bermudas':([[45,52,57,60],[41,48,53,57],[43,50,55,59],[40,47,52,56]],106,'mar',277,[(0,'avión','motor'),(0,'triángulo','trueno'),(0,'nadie','golpe'),(1,'cinco','motor'),(1,'perdieron','estatica'),(1,'catorce','campana'),(2,'mandaron','motor'),(2,'tampoco','olas'),(3,'monstruos','chapuzon'),(3,'ovnis','subida'),(3,'ciudad','burbujas'),(4,'triángulo','barrido'),(4,'cruzan','sirena'),(5,'pruebas','metal'),(5,'mares','olas'),(6,'hunde','caida'),(6,'huracanes','viento'),(6,'aguas','golpe'),(6,'corriente','agua'),(7,'cinco','motor'),(7,'perdieran','clic'),(7,'combustible','estatica'),(7,'nadie','burbujas'),(8,'recuerda','campana')]),
'caiman':([[45,52,57,60],[43,50,55,58],[41,48,53,57],[40,47,52,56]],96,'miedo',281,[(0,'río','agua'),(0,'terminar','chapuzon'),(0,'caimán','golpe'),(1,'amigo','campana'),(2,'plato','barrido'),(2,'saúl','olas'),(3,'secreto','viento'),(3,'bañaban','agua'),(4,'nadie','palitos'),(4,'guajira','pasos'),(4,'brujo','fuego'),(5,'frascos','cristal'),(5,'rojo','burbujas'),(5,'blanco','subida'),(6,'destapar','madera'),(6,'cómplice','clic'),(7,'rojo','resorte'),(7,'agua','chapuzon'),(7,'blanco','gotas'),(7,'casa','puerta'),(8,'amigo','buho'),(8,'dientes','mordida'),(8,'asustó','lamento'),(8,'soltó','caida'),(9,'rompió','cristal'),(9,'gotas','gotas'),(10,'cuerpo','golpe'),(11,'nadie','viento'),(11,'mamá','pasos'),(11,'queso','campana'),(12,'festival','notas'),(12,'tú','clic'),(13,'sombrero','trueno'),(13,'recuerda','campana')]),
'tilcayo':([[48,55,60,64],[45,52,57,60],[41,48,53,57],[43,50,59,62]],112,'corto',223,[(0,'gatito','resorte'),(0,'cuidado','golpe'),(1,'rescataron','puerta'),(1,'bolivia','barrido'),(2,'tigrillo','clic'),(2,'adn','burbujas'),(3,'especie','subida'),(3,'cien','monedas'),(4,'tilcayo','campana'),(4,'separó','cristal'),(5,'montañas','viento'),(5,'nadie','lamento'),(6,'recuerda','campana')]),
'svalbard':([[45,52,57,64],[41,48,57,60],[43,50,59,62],[40,47,55,59]],100,'viaje',191,[(0,'prohibido','golpe'),(0,'nacer','campana'),(1,'islas','barrido'),(1,'polo','viento'),(1,'desaparece','caida'),(2,'ley','pagina'),(2,'ataúd','madera'),(3,'congelado','hielo'),(3,'cuerpos','cristal'),(3,'empujando','subida'),(4,'cementerio','campana'),(4,'avión','motor'),(5,'hospital','clic'),(5,'embarazadas','latido'),(5,'parto','monedas'),(6,'recuerda','campana')]),
'relampagos':([[50,57,62,65],[46,53,58,62],[48,55,60,64],[45,52,57,61]],118,'accion',203,[(0,'casa','trueno'),(0,'rayos','trueno'),(1,'lago','olas'),(1,'venezuela','barrido'),(1,'relámpagos','trueno'),(2,'espacio','subida'),(2,'trescientas','monedas'),(3,'viento','viento'),(3,'montañas','golpe'),(4,'sube','subida'),(4,'nubes','resorte'),(4,'cargadas','estatica'),(5,'navegantes','agua'),(5,'faro','campana'),(5,'catatumbo','trueno'),(5,'río','gotas'),(6,'recuerda','campana')]),
'silbon':([[45,52,57,60],[43,50,55,59],[41,48,53,57],[40,47,52,56]],92,'llano',211,[(0,'silbido','notas'),(0,'detrás','golpe'),(1,'silbón','trueno'),(1,'colombia','barrido'),(2,'altísimo','subida'),(2,'costal','pasos'),(3,'costal','campana'),(3,'huesos','palitos'),(4,'consentido','monedas'),(4,'pelea','puerta'),(4,'mató','caida'),(5,'abuelo','latigo'),(5,'ají','fuego'),(5,'perro','ladrido'),(5,'maldijo','trueno'),(6,'sabana','viento'),(6,'do','notas'),(7,'borrachos','cristal'),(7,'tarde','buho'),(8,'puerta','madera'),(8,'huesos','palitos'),(9,'nada','clic'),(9,'nadie','viento'),(9,'falta','golpe'),(10,'ají','fuego'),(10,'ladrido','ladrido'),(11,'pueblo','pagina'),(12,'madremonte','lamento'),(12,'puerta','puerta'),(12,'recuerda','campana')]),
'diomedes':([[48,55,60,64],[43,50,59,62],[45,52,57,60],[41,48,57,60]],108,'corto',129,[(0,'mañana','subida'),(0,'chiste','clic'),(1,'enfrente','barrido'),(1,'cuatro','monedas'),(2,'línea','metal'),(2,'veintiuna','palitos'),(3,'lunes','campana'),(3,'martes','campana'),(4,'congela','hielo'),(4,'puente','cristal'),(4,'prohibido','golpe'),(5,'militares','pasos'),(5,'ochenta','monedas'),(5,'futuro','subida'),(6,'te','campana')])}
CH,BPM,EST,SEED,FX=CF[K];rng=np.random.default_rng(SEED)
L=json.load(open(O+f'guion-{K}.json',encoding='utf8'));P=O+f'voz/{K}/';out=[];sc=[];f=0
assert os.path.exists(P+'tiempos.json') or '--sin-voz' in sys.argv, 'Faltan las voces o tiempos.json: saldria un audio sin voz (usar --sin-voz solo para ver dibujos)'
TT=json.load(open(P+'tiempos.json')) if os.path.exists(P+'tiempos.json') else None
for i,t in enumerate(L):
    w=t.split();gap=1.2 if i==len(L)-1 else (.45 if EST=='miedo' else .26)
    if TT:
        a,_=sf.read(P+f'voz{i}.wav');nz=np.where(abs(a)>.01)[0];z=nz[0]/sr;a=a[nz[0]:nz[-1]+1];a=a/np.sqrt(np.mean(a**2))*.13;s=np.maximum(np.array(TT[i])-z,0)*FPS
    else: a=np.zeros(int(sr*.36*len(w)));s=np.arange(len(w))*.36*FPS
    n=int(np.ceil((len(a)/sr+gap)*FPS));e=np.r_[s[1:],len(a)/sr*FPS]
    sc.append(dict(from_=f,dur=n,words=[dict(t=x,s=round(float(q),1),e=round(float(r),1)) for x,q,r in zip(w,s,e)]))
    b=np.zeros(int(n*sr/FPS));b[:len(a)]=a;out.append(b);f+=n
v=np.concatenate(out);N=len(v);m=np.zeros(N);bt=60/BPM;TAU=2*np.pi
def lp(y,a):
    F=np.fft.rfft(y);q=np.fft.rfftfreq(len(y),1/sr);return np.fft.irfft(F/(1+(q/a)**4),len(y))
def add(at,y):
    i=max(0,int(at*sr));y=y[:max(0,N-i)];m[i:i+len(y)]+=y
tt=lambda d:np.arange(int(d*sr))/sr
hz=lambda n:440*2**((n-69)/12)
def pl(at,n,g,d=.7,k=5):
    q=tt(d);h=hz(n);add(at,g*(np.sin(TAU*h*q)+.4*np.sin(2*TAU*h*q)*np.exp(-q*9)+.15*np.sin(3*TAU*h*q)*np.exp(-q*16))*np.exp(-q*k)*np.minimum(q/.004,1))
def tn(at,f0,f1,d,g,k=6,vib=0):
    q=tt(d);add(at,g*np.sin(TAU*(f0*q+(f1-f0)*q*q/(2*d))+vib*np.sin(TAU*5.5*q))*np.exp(-q*k)*np.minimum(q/.01,1)*np.minimum((d-q)/.03,1))
def ns(at,d,cut,shape,g,lo=0):
    q=tt(d);y=rng.normal(size=len(q));y=lp(y,cut)-(lp(y,lo) if lo else 0);add(at,g*y/abs(y).max()*shape(q/d))
def pad(at,c,d,g,br=.6):
    q=tt(d);w=np.sin(np.pi*q/d)**.5
    for n in c:
        for dt in(-.12,.12): add(at,g*w*np.sin(TAU*hz(n+dt)*q+br*np.sin(q*3)))
drum=lambda at,g,a=55,k=12:add(at,g*np.sin(TAU*(a*tt(.5)+4*(1-np.exp(-tt(.5)*30))))*np.exp(-tt(.5)*k))
sh=lambda at,g,d=.05:ns(at,d,9000,lambda x:np.exp(-5*x),g,4000)
for i in range(int(N/sr/(bt*4))+1): pad(i*bt*4,[n+(12 if EST!='miedo' else 0) for n in CH[i%4]],bt*4.4,.014 if EST!='miedo' else .02)
for j in range(int(N/sr/(bt/2))):
    at=j*bt/2;c=CH[(j//8)%4];e=j%8
    if EST=='miedo':   # caja de musica lenta y latido
        if e in(0,3,6): pl(at,c[[0,1,2,3][(j//3)%4]]+24,.045,1.6,2.2)
        if e in(0,1): drum(at,.14 if e==0 else .08,46,9)
    elif EST=='selva': # tambora y marimba
        if e in(0,3,6): drum(at,.2,62,13)
        if e in(2,5,7): drum(at,.07,130,24)
        sh(at,.03 if e%2 else .015)
        pl(at,c[[0,2,1,3,2,0,3,1][e]]+12,.05,.4,11)
    elif EST=='mar':   # empieza suave en la playa, crece al bajar al agua y se calma en la explicacion
        T0=sc[3]['from_']/FPS;T1=sc[6]['from_']/FPS;T2=sc[8]['from_']/FPS;lv=1 if at<T0 else 3 if at<T1 else 2 if at<T2 else 3
        pl(at,c[[0,2,1,3,2,1,3,2][e]]+12,.05,.9,5)
        if e==0: pl(at,c[0]-12,.1,.9,4)
        if lv>1 and e in(3,6): pl(at,c[[0,2][e//6]]-12,.09,.35,8)
        if lv>1: sh(at,.028 if e%2 else .014)
        if lv>2 and e in(0,4): drum(at,.17,54,15)
        if lv>2 and e in(2,6): ns(at,.09,6000,lambda x:np.exp(-7*x),.05,1800)
        if lv>2 and e in(1,4,7): pl(at,c[[3,1,2][(e-1)//3]]+24,.026,.5,8)
    elif EST=='viaje':  # cuerdas pizzicato de aventura; tramo antiguo mas suave con Mercator
        T0=sc[4]['from_']/FPS;T1=sc[min(7,len(sc)-1)]['from_']/FPS;so=T0<=at<T1
        if e in(0,3,6): pl(at,c[[0,2,1][e//3]]-12+(12 if so else 0),.1,.3,10)
        pl(at,c[[0,2,3,2,1,3,2,1][e]]+12,.045,.35,12)
        if e in(0,4) and (j//16)%2: tn(at,hz(c[[3,2][e//4]]+12),hz(c[[3,2][e//4]]+12),.5,.03,3,.25)
        if not so: sh(at,.026 if e%2 else .014)
        if not so and e in(0,4): drum(at,.17,56,15)
        if not so and e in(2,6): ns(at,.08,6500,lambda x:np.exp(-7*x),.06,2000)
    elif EST=='invierno':  # campanas de hielo; casi silencio cuando se detiene el corazon; ritmo alegre en primavera
        T0=sc[3]['from_']/FPS;T1=sc[6]['from_']/FPS;T2=sc[8]['from_']/FPS;T3=sc[9]['from_']/FPS;lv=1 if at<T0 else 2 if at<T1 else 0 if at<T2 else 2 if at<T3 else 3
        if lv or e in(0,3): pl(at,c[[0,2,3,1,3,2,1,3][e]]+(24 if lv<3 else 12),.034 if lv<3 else .05,1.3 if lv<3 else .5,3 if lv<3 else 9)
        if lv and e==0: pl(at,c[0]-12,.1,.9,4)
        if lv>1: sh(at,.024 if e%2 else .012)
        if lv>1 and e in(0,4): drum(at,.15,50,14)
        if lv>2 and e in(2,6): ns(at,.08,6500,lambda x:np.exp(-7*x),.055,2000)
        if lv>2 and e in(0,3,6): pl(at,c[[0,2,1][e//3]],.08,.3,10)
    elif EST=='monte':  # tambor que salta en una pata, marimba grave y grillos; claro y calido cuando es guardiana
        T0=sc[1]['from_']/FPS;T1=sc[4]['from_']/FPS;T2=sc[6]['from_']/FPS;T3=sc[8]['from_']/FPS;T4=sc[9]['from_']/FPS;lv=1 if at<T0 else 3 if at<T1 else 1 if at<T2 else 2 if at<T3 else 3
        if e==0 or (lv>2 and e in(3,6)): drum(at,.24 if e==0 else .13,54,12)
        if lv>1: pl(at,c[[0,3,1,2,0,2,1,3][e]]+(24 if at>T4 else 12),.045,.5,9)
        elif e in(0,3,5): pl(at,c[[0,0,0,2,0,3][e]]+24,.03,1.5,2.4)
        if lv>2: sh(at,.03 if e%2 else .012)
        if at<T3 and e in(2,6):
            for q in range(3): tn(at+q*.055,4300,4300,.04,.012,8)
    elif EST=='llano':  # arpa llanera en menor con maracas; se queda casi sola cuando cuenta los huesos
        T0=sc[1]['from_']/FPS;T1=sc[4]['from_']/FPS;T2=sc[6]['from_']/FPS;T3=sc[8]['from_']/FPS;T4=sc[10]['from_']/FPS;lv=1 if at<T0 else 3 if at<T1 else 2 if at<T2 else 3 if at<T3 else 1 if at<T4 else 2
        if lv==1:
            if e in(0,4): drum(at,.16 if e==0 else .09,46,9)
            if e in(2,6): pl(at,c[[3,2][e//4]]+24,.04,1.6,2.4)
        else:
            for q in(0,1): pl(at+q*bt/4,c[[0,2,3,1,3,2,1,3][(e+q*3)%8]]+(12 if q else 24),.04,.7,6)
            if e in(0,3,6): pl(at,c[[0,2,1][e//3]]-12,.1,.5,7)
            if lv>2: [sh(at+q*bt/4,.03 if q==0 else .017) for q in(0,1)]
            if lv>2 and e in(0,4): drum(at,.15,56,14)
    elif EST=='corto':  # videos cortos: pulso alegre que crece hasta el final
        lv=1 if at<sc[2]['from_']/FPS else 2 if at<sc[4]['from_']/FPS else 3
        pl(at,c[[0,2,3,1,2,3,1,2][e]]+12,.05,.45,10)
        if e in(0,3,6): pl(at,c[[0,0,2][e//3]]-12,.1,.35,9)
        if e in(0,4): drum(at,.17,56,15)
        if lv>1: sh(at,.026 if e%2 else .013)
        if lv>2 and e in(2,6): ns(at,.08,6500,lambda x:np.exp(-7*x),.055,2000)
    elif EST=='accion':
        if e%2==0: drum(at,.2,52,17)
        if e in(2,6): ns(at,.13,7000,lambda x:np.exp(-6*x),.08,1500)
        pl(at,c[0]-12,.1,.25,11);pl(at,c[[0,2,3,1,3,2,1,2][e]]+12,.04,.3,9);sh(at,.03)
    else:
        pl(at,c[[0,1,2,3,2,3,1,2][e]]+12,.045,1.3,3)
        if e==0: drum(at,.15,42,7)
SF={'notas':lambda a:[tn(a+k*.26,2*h,2*h*1.01,.3,.06,1.2,.6) for k,h in enumerate([523,587,659,698,784,880,988])],'ladrido':lambda a:[(tn(a+k,430,210,.16,.2,5),ns(a+k,.13,1500,lambda x:np.exp(-5*x),.18,250)) for k in(0,.24,.7)],'salto':lambda a:[(drum(a+k*.43,.4,60,10),ns(a+k*.43,.12,1500,lambda x:np.exp(-6*x),.14)) for k in range(4)],'olas':lambda a:ns(a,3.2,1100,lambda x:np.sin(np.pi*x)**2,.16,120),'arena':lambda a:[ns(a+k*.27,.24,5200,lambda x:np.sin(np.pi*x),.12,1200) for k in range(3)],'resorte':lambda a:[tn(a+k*.11,210+30*(k%2),330-20*k,.12,.09,9) for k in range(6)],'mordida':lambda a:[ns(a+k*.2,.08,2600,lambda x:np.exp(-6*x),.26,200) for k in range(3)],'latido':lambda a:[drum(a+k*.55+j,.32,58,11) for k in range(3) for j in(0,.17)],'cristal':lambda a:[tn(a+k*.133,h,h,.5,.05,9) for k,h in enumerate([1180,1320,1480,1760])],
'lamento':lambda a:(tn(a,620,410,1.7,.05,1,1.6),tn(a+.05,930,615,1.6,.02,1.2,1.6)),'trueno':lambda a:ns(a,2.2,170,lambda x:np.exp(-3*x),.4),
'agua':lambda a:ns(a,1.6,900,lambda x:np.sin(np.pi*x)**2,.2),'pasos':lambda a:[ns(a+k*.42,.12,700,lambda x:np.exp(-6*x),.2) for k in range(4)],
'gotas':lambda a:[tn(a+k*.19,900+230*(k%3),1700,.08,.06,30) for k in range(5)],'campana':lambda a:[tn(a,h,h,1.8,.035,2.4) for h in(660,1320,1788)],
'pagina':lambda a:ns(a,.4,8000,lambda x:np.sin(np.pi*x),.13,1500),'viento':lambda a:ns(a,2.3,620,lambda x:np.sin(np.pi*x)*(1+.5*np.sin(18*x)),.25,150),
'buho':lambda a:[tn(a+d,390,350,.32,.08,3) for d in(0,.42)],'puerta':lambda a:(tn(a,180,320,.7,.05,.8,5),drum(a+.72,.25,80,20)),'clic':lambda a:ns(a,.03,9000,lambda x:np.exp(-8*x),.25),
'fuego':lambda a:[ns(a+rng.uniform(0,.9),.03,6000,lambda x:np.exp(-7*x),.13) for _ in range(14)],'golpe':lambda a:tn(a,75,32,1.3,.35,3),
'latigo':lambda a:ns(a,.3,7000,lambda x:x**3*4*np.exp(-2*x),.2,900),'chapuzon':lambda a:(ns(a+.15,.9,2400,lambda x:np.exp(-5*x),.25),tn(a+.2,300,90,.4,.15,6)),
'caida':lambda a:tn(a,620,150,.8,.07,2),'burbujas':lambda a:[tn(a+k*.11+rng.uniform(0,.05),rng.uniform(350,650),1200,.09,.06,28) for k in range(10)],
'monedas':lambda a:[pl(a+k*.09,88+[0,4,7,12,16][k],.045,.6,7) for k in range(5)],'silbido':lambda a:[tn(a+k*.3,h,h2,.28,.05,1.5,.7) for k,(h,h2) in enumerate([(880,990),(1175,1175),(990,784)])],
'barrido':lambda a:ns(a-.3,.9,2600,lambda x:np.sin(np.pi*x)**2,.17,300),'madera':lambda a:[ns(a+k*.12,.09,1600,lambda x:np.exp(-6*x),.24) for k in range(5)],
'palitos':lambda a:[ns(a+k*.1,.05,3200,lambda x:np.exp(-7*x),.14) for k in range(6)],'subida':lambda a:tn(a,120,900,1.1,.07,.4),'hielo':lambda a:[tn(a+k*.08,1800+260*k,2000+260*k,.25,.03,9) for k in range(6)],
'motor':lambda a:[tn(a+.05,h,h*1.9,1.2,.05,1) for h in(95,190,286)],'sirena':lambda a:tn(a,520,760,1.3,.05,.6,9),'estatica':lambda a:ns(a,1.1,9500,lambda x:np.minimum(1,8*(1-x)),.06,1800),
'explosion':lambda a:(tn(a,85,28,2,.4,2),ns(a,1.8,1300,lambda x:np.exp(-4*x),.25)),'metal':lambda a:[tn(a,h,h,.9,.04,5) for h in(523,1411,2210)]}
import unicodedata,re;nm=lambda s:re.sub(r'[^\wáéíóúñü]','',s.lower())
for i,k,s in FX:
    q=[x['s'] for x in sc[i]['words'] if nm(x['t'])==k];assert q,(i,k);SF[s](sc[i]['from_']/FPS+q[0]/FPS)
F=int(.6*sr);m[-F:]*=np.linspace(1,0,F)
# la musica se ajusta a 11 dB por debajo de la voz
a=abs(v)>.02;env=np.clip(lp(abs(v),4)*7,0,1);mus=m*(1-.5*env)
if a.any(): mus*=np.std((v*.85)[a])/np.std(mus[a])*10**(-11/20)
mx=np.tanh((v*.85+mus)*1.05);mx=mx/abs(mx).max()*.93
sf.write(O+f'public/{K}.wav',mx,sr);json.dump(dict(total=f,scenes=sc),open(O+f'src/{K}.json','w'),ensure_ascii=False);print(K,round(f/FPS,1),[round(s['dur']/FPS,1) for s in sc])
