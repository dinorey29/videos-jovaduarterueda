"""Eventos graficos y sonidos de los unboxing de Temu, anclados a palabras. Uso: temu_eventos.py carpeta_trabajo"""
import json,re,sys,unicodedata
S=sys.argv[1]
def nz(s): return re.sub(r'[^a-z0-9$]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode())
FIX={'BND':'ND','usups.':'usos.','crevando':'grabando','vean':'miren','iphone':'iPhone','pro':'Pro','cierto,':'¿cierto?','y 10@':'de 10'}
KEY=set('gratis codigos codigo buscador influencer influencers bolsito forrito microfonos accesorio case grabar camara lindo linda ipad teleprompter util chupitas silicona protectores mar tortuga estrellita conchita cromados refuerzos filtro filtros sol buenisimo stickers tapas ropa camisa camisita fresca playita 31 cargar grande cables cargadores luces 10 20 50.000 correa siliconado necesario encanto uñas celular enseguida nano espacio plastico calidad boton panuelo monitor facil'.split())
KEY={nz(k) for k in KEY}
P={}
P['P1']=[('badge',0,'PARTE 1',3.2),
('emoji','gratis#1','🎁',1.4),
('search','pertenecer',None,8.0),
('title','bolsito#1',[1,'ORGANIZADOR DE CABLES','🔌'],2.0),
('img','guardar#1','9857',2.6),('emoji','grande#1','😮',1.2),
('img','dejar#1','9857',2.0),('stamp','10#2','10/10',1.5),
('title','segundo',[2,'ESTUCHE PARA MICRÓFONOS','🎙️'],2.2),
('img','dejar#2','9849',2.4),('emoji','quedo','😍',1.3),
('title','case',[3,'CASE PARA CÁMARA NANO','🎥'],2.0),('img','grabar#1','9860',2.2),
('img','accesorios','9861',2.0),('rec','comienza',None,2.2),('stamp','50','50.000/10',2.2),
('emoji','esto#que','🤔',1.6),('emoji','ya#se','💡',1.4),
('title','soporte',[4,'SOPORTE PARA iPAD','📱'],2.0),('img','teleprompter','9856',2.4),('aviso','funcion','OJO: CREO QUE NO CARGA',1.8),
('title','algo',[5,'CHUPAS PARA EL CELULAR','📲'],2.0),('img','chupitas','9850',2.4),('stamp','silicona','10/10',1.6),
('title','pequena',[6,'PROTECTORES DE CÁMARA','🛡️'],2.0),('img','protectores#+','9851',2.4),('emoji','proteger','✅',1.0)]
P['P2']=[('badge',0,'PARTE 2',3.2),('emoji','gratis#1','🎁',1.4),
('title','otra#1',[7,'FORRO DEL MAR','🐢'],2.0),('emoji','wow','😍',1.2),('img','cosas#mar','9858',1.9),
('emoji','estrellita','⭐',.8),('emoji','tortuga','🐢',.8),('emoji','conchita','🐚',1.0),('emoji','unas#mis','💅',1.0),
('title','filtro',[8,'FILTROS ND PARA LA NANO','🎞️'],2.0),('emoji','refuerzos','💪',1.4),('emoji','protector','🛡️',1.2),
('img','ayuda#1','9862',2.4),('emoji','sol','☀️',1.4),('stamp','cuatro','4 FILTROS',1.4),('aviso','recalcar','SOLO PARA ESTA CÁMARA: OSMO NANO',2.6),
('title','accesorios',[9,'BOLSO CRUZADO','🎒'],2.2),('img','correa','9855',2.2),('stamp','20','20/10',1.6),
('title','otra#3',[10,'FORRO SILICONADO','📱'],1.9),('img','siliconado','9859',2.2),
('title','stickers#1',[11,'STICKERS TAPA CÁMARA','⚫'],2.0),('img','camaras','9852',2.6),
('title','ropa',[12,'CAMISA DE RAYAS','👕'],2.0),('img','fresca','9854',2.2),('emoji','playita','🏖️',1.3),
('title','tenemos#2',[13,'CAMISA NEGRA','🖤'],2.0),('emoji','mesero','🤵',1.2),('img','foto','9853',2.6),('emoji','31','🎆',1.5)]
for p,E in P.items():
    d=json.load(open(f'{S}/{p}.json'));w=[x for x in d['words'] if x[0]!='No' or p=='P1']
    # palabras que quedaron repetidas en el corte
    N=[nz(x[0]) for x in w]
    def find(a):
        if a==0: return 0
        k,_,o=a.partition('#')
        L=[i for i,n in enumerate(N) if n==k]
        if o.isdigit(): return L[int(o)-1] if len(L)>=int(o) else None
        if o=='que': L=[i for i in L if N[i+1]=='que']
        elif o=='se': L=[i for i in L if N[i+1]=='se']
        elif o=='mis': L=[i for i in L if N[i-1]=='mis' and i]
        elif o=='mar': L=[i for i in L if N[i+2:i+4]==['de','mar'] or N[i+1:i+3]==['de','mar']]
        return L[0] if L else None
    ev=[]
    for t,a,v,s in E:
        i=find(a)
        if i is None: print('FALTA',p,t,a);continue
        f=0 if a==0 else w[i][1]
        if t=='img' and a=='protectores#+': f+=45
        if t=='img' and a=='protectores#+': pass
        ev.append(dict(t=t,f=f+(12 if t=='img' and v in('9860','9850') else 0),d=round(s*30),v=v))
    mu=[c for c in d['clips'] if c['mute']];like=mu[0]['f'];lend=mu[-1]['f']+mu[-1]['n']
    ev.append(dict(t='like' if p=='P1' else 'sigue',f=like,d=lend-like,v=None))
    ev.append(dict(t='cta',f=lend,d=d['total']-lend,v=None))
    # las fotos no se pisan con otras fichas
    ev.sort(key=lambda e:e['f'])
    im=[e for e in ev if e['t'] in('img','title')]
    for a,b in zip(im,im[1:]):
        if a['f']+a['d']>b['f']:
            if b['t']=='img' and a['t']=='title': b['f']=a['f']+min(a['d'],36);a['d']=min(a['d'],36)
            else: a['d']=max(20,b['f']-a['f'])
    cuts={c['f'] for c in d['clips']}
    G=[];g=[]
    def cierra():
        if g: G.append(dict(f=g[0][1],e=g[-1][2],w=[dict(s=x[3],f=x[1],k=nz(x[0]) in KEY) for x in g]))
        g.clear()
    for i,x in enumerate(w):
        s=FIX.get(x[0],x[0]);s=re.sub(r'^\.000$','',s)
        if N[i]=='000': continue
        if N[i]=='50' and N[i+1]=='000': s='50.000'
        if N[i]=='y' and N[i-1]=='10' and N[i+1]=='10': s='de'
        if N[i]=='me' and N[i-1]=='a': s='mí me'
        if i+1<len(N) and ((N[i]=='miren' and N[i+1]=='vean') or (N[i]=='lindo' and N[i+1]=='lindo')): continue
        y=[s.replace('...',''),x[1],x[2],(s.strip('.,').upper() if not s.startswith('iP') else s.strip('.,')),x[3],x[4]]
        if g and (len(g)>=3 or sum(len(q[3]) for q in g)+len(s)>15 or y[1]-g[-1][2]>14 or g[-1][0][-1:] in '.,?' or y[4]!=g[-1][4] or y[5]-g[-1][5]>1.5 or any(g[0][1]<c<=y[1] and c-g[-1][2]>=-2 and y[1]-g[-1][2]>6 for c in cuts)): cierra()
        g.append(y)
    cierra()
    for a,b in zip(G,G[1:]): a['e']=min(b['f'],a['e']+12)
    G[-1]['e']+=15
    # acercamientos: corte seco en cada toma y cada ~2,7 s
    Z=[];lv=[1,1.13,1.04,1.18];k=0
    for c in d['clips']:
        Z.append([c['f'],lv[k%4],1]);k+=1;u=c['f']
        for q in G:
            if q['f']-u>75 and c['f']+c['n']-q['f']>30 and c['f']<q['f']: Z.append([q['f'],lv[k%4],0]);k+=1;u=q['f']
    json.dump(dict(total=d['total'],clips=d['clips'],ev=ev,subs=G,zoom=Z),open(f'src/temu/{p}.json','w'),ensure_ascii=False)
    print(p,len(ev),'eventos',len(G),'subtitulos');print(' / '.join(' '.join(x['s'] for x in q['w']) for q in G)[:3000])
    print([(e['t'],round(e['f']/30,1),e['v']) for e in ev])
