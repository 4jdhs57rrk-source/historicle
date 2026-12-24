import json,os,re,sys,math,unicodedata
import numpy as np,cv2
from PIL import Image
OUT='/home/user/historicle/'
crop=json.load(open('crop.json')) if os.path.exists('crop.json') else {}
have=json.load(open('have.json'));cred=json.load(open('cred.json'));skip=set(crop.get('skip',[]))
names=['frontalface_default','frontalface_alt2','profileface'];C=[cv2.CascadeClassifier(cv2.data.haarcascades+f'haarcascade_{n}.xml') for n in names]
def opened(k):
    a=Image.open('raw/'+k).convert('RGBA');b=Image.new('RGBA',a.size,'white');b.alpha_composite(a);return b.convert('RGB')
def face(im):
    g=cv2.cvtColor(np.array(im),cv2.COLOR_RGB2GRAY);best=None
    for i,c in enumerate(C):
        f,_,w=c.detectMultiScale3(g,1.08,4,minSize=(int(im.width*.1),)*2,outputRejectLevels=True)
        for r,s in zip(f,np.ravel(w)):
            v=r[2]*(1 if r[1]+r[3]/2<im.height*.62 else .3)*(1+max(0,float(s))*.15)
            if best is None or v>best[0]:best=(v,*map(int,r))
        if best:return best[1:]
def fcache(k,im):
    p='faces.json';d=json.load(open(p)) if os.path.exists(p) else {};key=k+have[k]
    if key not in d:d[key]=face(im);json.dump(d,open(p,'w'))
    return d[key]
def portrait(k,im):
    W,H=im.size
    if k in crop:x,y,s=crop[k];cx,cy,f=x*W,y*H,s*W   # Gesichtsmitte und -breite anteilig
    else:
        r=fcache(k,im)
        if r:cx,cy,f=r[0]+r[2]/2,r[1]+r[3]/2,r[2]
        else:cx,cy,f=W/2,min(H*.38,W*.5),min(W*.4,H*.3)
    w=min(W,H*.8,f*2.6);h=w*1.25
    x=min(max(0,cx-w/2),W-w);y=min(max(0,cy-h*.42),H-h)
    t=min(w,f*1.75);tx=min(max(0,cx-t/2),W-t);ty=min(max(0,cy-t*.5),H-t)
    return im.crop((x,y,x+w,y+h)).resize((320,400),3),im.crop((tx,ty,tx+t,ty+t)).resize((96,96),3)
def event(k,im):
    W,H=im.size;cx,cy,s=crop.get(k,[.5,.42 if H>W else .5,1]);w=min(W,H*4/3)*s;h=w*.75
    x=min(max(0,cx*W-w/2),W-w);y=min(max(0,cy*H-h/2),H-h);a=im.crop((x,y,x+w,y+h)).resize((400,300),3)
    return a,a.crop((50,0,350,300)).resize((96,96),3)
P=[];E=[];big={'p':[],'e':[]};small=[];credits=[]
def add(k,name,kind):
    if k not in have or k in skip:return {}
    try:im=opened(k)
    except Exception as e:print('kaputt',k);return {}
    a,b=(portrait if kind=='p' else event)(k,im);big[kind].append(a);small.append(b);c=cred[k]
    credits.append([name,'' if re.search('unknown|unbekannt',c['a'],re.I) else c['a'],c['l'],c['u']]);return {'i':len(big[kind])-1,'t':len(small)-1}
for l in open('persons.txt'):
    i,n,_,b,d,s,g,e,de,x,a=l.rstrip('\n').split('|');last=n.split()[-1]
    P.append({'id':i,'n':n,'b':int(b),'d':int(d) if d else None,'s':s,'g':g,**({'e':1} if e else {}),**({'de':1} if de else {}),'x':x,'a':[q for q in a.split(';') if q],**add('p-'+i,n,'p')})
for l in open('events.txt'):
    i,n,_,y,k,e,de,x=l.rstrip('\n').split('|')
    E.append({'id':'e-'+i,'n':n,'y':int(y),'k':k,**({'e':1} if e else {}),**({'de':1} if de else {}),'x':x,**add('e-'+i,n,'e')})
nrm=lambda s:re.sub('[^a-z0-9]','',unicodedata.normalize('NFD',s.lower().replace('ß','ss')).encode('ascii','ignore').decode())
who={}
for p in P:
    for q in [p['n']]+p['a']:who.setdefault(nrm(q),p)
H=[];O={};o=None
for l in open('rulers.txt'):
    l=l.rstrip('\n')
    if l[0]=='#':
        f=l[1:].split('|');o=f[0];O[o]={'v':f[1],'q':f[2],'list':f[3],**({'e':1} if f[4]=='1' else {}),**({'de':1} if len(f)>5 else {})};continue
    n,a,r=l.split('|',2);m=re.match(r'(-?\d+(?:;-?\d+\|-?\d+)*)(?:\|(.*))?$',r);assert m,l
    seq=(a+'|'+m[1]).split(';');rr=[[int(v) for v in q.split('|')] for q in seq];al=(m[2] or '').split(';') if m[2] else []
    last=n.split()[-1]
    if o not in('england','gb','hrr','rom','pharao','preussen','zar','oesterreich','papst','frkoenig') and last not in(n,):al.append(last)
    h={'id':'h-'+o+'-'+nrm(n),'n':n,'o':o,'r':rr,'a':al};p=None
    for q in [n]+al:
        c=who.get(nrm(q))
        if c and c['b']<rr[0][0] and (c['d'] is None or c['d']>=rr[0][0]) and c['b']>rr[0][0]-90:p=c;break
    if p and 't' in p:h['t']=p['t']
    if p and 'i' in p:h['i']=p['i']
    if p:h['x']=p['x']
    H.append(h)
ids=[x['id'] for x in P+E+H];assert len(ids)==len(set(ids))
n=math.ceil(math.sqrt(len(small)));r=math.ceil(len(small)/n);A=Image.new('RGB',(n*96,r*96))
for i,s in enumerate(small):A.paste(s,(i%n*96,i//n*96))
A.save(OUT+'img/atlas.webp',quality=80,method=6)
for f in os.listdir(OUT+'img'):
    if re.match(r'[pe]\d+\.webp',f):os.remove(OUT+'img/'+f)
for k,(c,rw,w,h) in {'p':(4,4,320,400),'e':(3,5,400,300)}.items():
    for j in range(0,len(big[k]),c*rw):
        S=Image.new('RGB',(c*w,rw*h))
        for i,a in enumerate(big[k][j:j+c*rw]):S.paste(a,(i%c*w,i//c*h))
        S.save(OUT+f'img/{k}{j//(c*rw)}.webp',quality=78,method=5)
PB={p['id']:p for p in P};Q=[];cnt={}
for l in open('quotes.txt'):
    b,e,t,x,_=l.rstrip('\n').split('|');cnt[b]=cnt.get(b,0)+1;p=PB[b];q={'id':f'q-{b}{cnt[b]}','n':'„'+t+'“','by':b,'x':x}
    if e:q['e']=1
    for k in('t','i'):
        if k in p:q[k]=p[k]
    Q.append(q)
import subprocess;subprocess.run([sys.executable,'days.py'],check=True,stdout=subprocess.DEVNULL)
json.dump({'p':P,'e':E,'h':H,'o':O,'q':Q,'days':json.load(open('days.json')),'atlas':[n,r]},open(OUT+'data.json','w'),ensure_ascii=False,separators=(',',':'))
json.dump(credits,open(OUT+'cred.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(P),len(E),len(H),'ohne Bild:',[x['id'] for x in P+E if 'i' not in x],'Ämter ohne',sum('t' not in h for h in H))
