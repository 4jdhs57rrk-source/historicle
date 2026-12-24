import json,re,subprocess,time,os,sys,html
from concurrent.futures import ThreadPoolExecutor
sys.path.insert(0,'.')
UA='HistoryQuizImageBuilder/1.0 (educational quiz; generic client)'
import urllib.parse
def api(host,**q):
    q.update(format='json',formatversion=2)
    for t in range(4):
        r=subprocess.run(['curl','-sS','-m','40','-A',UA,'--data',urllib.parse.urlencode(q),f'https://{host}/w/api.php'],capture_output=True)
        try:return json.loads(r.stdout)
        except Exception: time.sleep(3+4*t)
    raise SystemExit(r.stdout[:300])
pg=json.load(open('pages.json'));ov=json.load(open('over.json')) if os.path.exists('over.json') else {}
f={k:ov.get(k) or v['img'] for k,v in pg.items()};f={k:v.replace('_',' ') for k,v in f.items() if v}
meta={};names=sorted(set(f.values()))
for i in range(0,len(names),40):
    r=api('de.wikipedia.org',action='query',titles='|'.join('File:'+n for n in names[i:i+40]),prop='imageinfo',iiprop='url|extmetadata|size|mime',iiurlwidth=500,iiextmetadatafilter='Artist|LicenseShortName|LicenseUrl|Credit')
    nm={x['to']:x['from'] for x in r['query'].get('normalized',[])}
    for p in r['query']['pages']:
        n=nm.get(p['title'],p['title']).split(':',1)[1]
        if 'imageinfo' in p:meta[n]=p['imageinfo'][0]
for w in (330,250,120):
    small=[n for n,m in meta.items() if '/thumb/' not in (m.get('thumburl') or '')]
    if not small:break
    for i in range(0,len(small),40):
        r=api('de.wikipedia.org',action='query',titles='|'.join('File:'+n for n in small[i:i+40]),prop='imageinfo',iiprop='url',iiurlwidth=w)
        nm={x['to']:x['from'] for x in r['query'].get('normalized',[])}
        for p in r['query']['pages']:
            n=nm.get(p['title'],p['title']).split(':',1)[1]
            if 'imageinfo' in p:meta[n]['thumburl']=p['imageinfo'][0].get('thumburl')
print('klein:',[n for n,m in meta.items() if '/thumb/' not in (m.get('thumburl') or '')],flush=True)
strip=lambda s:re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>',' ',s))).strip()
cred={}
os.makedirs('raw',exist_ok=True);jobs=[]
for k,n in f.items():
    m=meta.get(n)
    if not m:print('kein meta',k,n);continue
    e=m.get('extmetadata',{});cred[k]={'f':n,'a':strip(e.get('Artist',{}).get('value',''))[:90],'l':strip(e.get('LicenseShortName',{}).get('value','')),'u':m['descriptionurl']}
    jobs.append((k,n,m['thumburl'])) if '/thumb/' in (m.get('thumburl') or '') else print('übersprungen',k)
json.dump(cred,open('cred.json','w'),ensure_ascii=False)
old=json.load(open('have.json')) if os.path.exists('have.json') else {}
bad=[]
for n,(k,f,u) in enumerate(jobs):
    if old.get(k)==f and os.path.exists('raw/'+k):continue
    for t in range(5):
        r=subprocess.run(['curl','-sS','-m','40','-A',UA,'-D','hdr','-o','raw/'+k,'-w','%{http_code}',u.split('?')[0]],capture_output=True,text=True)
        if r.stdout=='200':old[k]=f;json.dump(old,open('have.json','w'));break
        m=re.search(r'retry-after: (\d+)',open('hdr').read(),re.I) if os.path.exists('hdr') else None
        time.sleep(min(900,int(m[1])+2) if m else 6+6*t)
    else:print('X',k,r.stdout,flush=True);bad.append((k,r.stdout))
    time.sleep(2)
    if n%20==0:print(n,len(old),flush=True)
print(len(old),'da; Fehler:',bad)
