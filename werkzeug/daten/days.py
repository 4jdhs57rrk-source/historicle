import json,re
pg=json.load(open('pages.json'));d=json.load(open('/home/user/historicle/data.json'))
M={m:i+1 for i,m in enumerate('Januar Februar März April Mai Juni Juli August September Oktober November Dezember'.split())};M['Jänner']=1
D={};miss=[]
for p in d['p']:
    x=pg['p-'+p['id']]['x'][:900]
    for k,sym,y in(('b',r'\*',p['b']),('d','†',p['d'])):
        if y is None or y<1:continue
        m=re.search(sym+r'\s*(?:[^;†]{0,60}?)(\d{1,2})\.\s*(%s)\s*(?:\d+jul\.\s*/\s*)?'%'|'.join(M)+r'[^;†]{0,40}?%d'%y,x)
        # bei doppelten Kalenderangaben die gregorianische (letzte) nehmen
        if not m:miss.append((p['id'],k,x[:170]));continue
        seg=x[m.start():m.end()];a=re.findall(r'(\d{1,2})\.\s*(%s)'%'|'.join(M),seg)[-1]
        D.setdefault('%02d%02d'%(M[a[1]],int(a[0])),[]).append([p['id'],k])
ids={e['id'] for e in d['e']}
for l in open('ev_days.txt'):
    a,b=l.split();assert 'e-'+a in ids,a;D.setdefault(b,[]).insert(0,['e-'+a,'e'])
for l in open('p_days.txt'):
    a,k,b=l.split();D.setdefault(b,[]).append([a,k])
import calendar
alld=['%02d%02d'%(m,t) for m in range(1,13) for t in range(1,calendar.monthrange(2024,m)[1]+1)]
assert set(D)<=set(alld)
for a,k in(('raffael','b'),('erasmus','b'),('konstantin','b'),('karlgross','b')):
    for v in D.values():
        if [a,k] in v:v.remove([a,k])
D={k:v for k,v in D.items() if v}
X={}
for l in open('extra.txt'):
    a,y,t=l.rstrip('\n').split('|');X[a]=[int(y),t]
for a in list(X):
    if a in D:print('schon da',a,D[a])
gap=[x for x in alld if x not in D and x not in X]
json.dump({**{k:v for k,v in D.items()},**{k:[v]+D.get(k,[]) if k in D else [v] for k,v in X.items()}},open('days.json','w'))
if __name__=='__main__':
    print(len(D),'Tage,',len(gap),'Lücken');print(' '.join(gap));[print(*m) for m in miss]
    print([ (k,v) for k,v in D.items() if v[0][0] in('lenin','peter','washington','newton','katharina','gagarin','stalin','isabella')])
