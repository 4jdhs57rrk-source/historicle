import json,re,subprocess,sys,time,urllib.parse
UA='HistoryQuizImageBuilder/1.0 (educational quiz; generic client)'
def api(host,**q):
    q.update(format='json',formatversion=2)
    for t in range(4):
        r=subprocess.run(['curl','-sS','-m','40','-A',UA,'--data',urllib.parse.urlencode(q),f'https://{host}/w/api.php'],capture_output=True)
        try:return json.loads(r.stdout)
        except Exception: time.sleep(3+4*t); err=r
    raise SystemExit(err.stdout[:300]+err.stderr[-300:])
P=[l.rstrip('\n').split('|') for l in open('persons.txt')];E=[l.rstrip('\n').split('|') for l in open('events.txt')]
for l in P: assert len(l)==11,l
for l in E: assert len(l)==8,l
want={**{'p-'+l[0]:l[2] or l[1] for l in P},**{'e-'+l[0]:l[2] or l[1] for l in E}}
out={};titles=sorted(set(want.values()))
info={}
for i in range(0,len(titles),20):
    b=titles[i:i+20];alias={}
    r=api('de.wikipedia.org',action='query',titles='|'.join(b),redirects=1,prop='pageimages|extracts|pageprops',piprop='name|original',pilicense='any',pilimit=50,exintro=1,explaintext=1,exlimit=20)
    q=r['query'];m={x['from']:x['to'] for k in('normalized','redirects') for x in q.get(k,[])}
    pg={p['title']:p for p in q['pages']}
    for t in b:
        u=t
        while u in m:u=m[u]
        info[t]=pg.get(u)
for k,t in want.items():
    p=info[t] or {}
    out[k]={'t':t,'real':p.get('title'),'miss':p.get('missing',False) or 'disambiguation' in p.get('pageprops',{}),'img':p.get('pageimage'),'x':p.get('extract','')}
json.dump(out,open('pages.json','w'),ensure_ascii=False)
print('FEHLT',[(k,v['t']) for k,v in out.items() if v['miss'] or not v['real']]);print('OHNE BILD',[(k,v['t']) for k,v in out.items() if not v['img']])
yr=lambda y:str(abs(int(y)))
for l in P:
    x=out['p-'+l[0]]['x'][:900]
    b=[y for y in(l[3],l[4]) if y and yr(y) not in x]
    if b:print('P',l[1],l[3],l[4],'::',x[:170].replace('\n',' '))
for l in E:
    x=out['e-'+l[0]]['x']
    if yr(l[3]) not in x:print('E',l[1],l[3],'::',x[:120].replace('\n',' '))
