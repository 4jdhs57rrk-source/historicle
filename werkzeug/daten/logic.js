globalThis.top=globalThis.self={};
const fs=require('fs');let s=fs.readFileSync('/home/user/historicle/app.js','utf8');
const i=s.indexOf("// ---- Laden ----");
global.document={getElementById:()=>new Proxy(function(){},{get:(t,k)=>k==='children'?[]:k==='querySelector'?()=>t.p||(global.EL):k==='hidden'?false:global.EL,set:()=>true}),documentElement:{dataset:{}},addEventListener(){},querySelectorAll:()=>[]};
global.EL=new Proxy(function(){return global.EL},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':k===Symbol.iterator?function*(){}:global.EL,set:()=>true,apply:()=>global.EL});global.document.getElementById=()=>global.EL;
global.localStorage={getItem:()=>null,setItem(){}};global.matchMedia=()=>({matches:true,addEventListener(){}});global.addEventListener=()=>{};global.window=global;
const line=fs.readFileSync('/home/user/historicle/line.js','utf8');
const test=`
;({p:P,e:E,h:H,o:O,q:Q,days:DAYS}=JSON.parse(require('fs').readFileSync('/home/user/historicle/data.json')));ATLAS={n:20,r:20,s:96};BY=new Map([...P,...E,...H,...Q].map(x=>[x.id,x]));ATLAS={n:20,r:20,s:96};let bad=0,n=0;
for(const x of H){const y=years(x);if(!y.length){console.log('ohne Jahr',x.id);bad++}for(const z of H)if(z!==x&&z.o===x.o)for(const v of y)if(z.r.some(([a,b])=>v>=a&&v<=b)){console.log('doppelt',x.id,z.id,v);bad++;break}}
for(const [r] of REG)for(const m of 'pwghe')for(const d of [0,1,2]){const c={r,m,d,k:'a'},l=pool(c);if(l.length<5){console.log('klein',r,m,d,l.length)}
 for(const p of l)for(let k=0;k<4;k++){run={c,seed:k*77};if(m==='h'){const ys=years(p,r);run.year=ys[Math.random()*ys.length|0];if(run.year===undefined){console.log('kein Jahr',r,p.id);bad++}}
  if(m==='p'||m==='h'||m==='e'){const o=others(p,c);n++;if(o.length!==3||new Set([p,...o].map(x=>x.n)).size!==4){console.log('Optionen',r,m,d,p.id,o.length);bad++}if(m==='h'&&o.some(x=>x.o===p.o&&x.r.some(([a,b])=>run.year>=a&&run.year<=b))){console.log('zweideutig',p.id);bad++}if(m==='e'&&o.some(x=>x.y===p.y)){bad++;console.log('gleiches Jahr',p.id)}}}}
for(const x of P){const h=read(x.n,P,names);if(!h||!h.includes(x)||h.length>1){console.log('Name',x.n,h&&h.map(q=>q.n));bad++}for(const a of x.a){const h=read(a,P,names);if(h.length>1)console.log('Alias',a,h.map(q=>q.n))}}
for(const x of H){const l=H.filter(z=>z.o===x.o),h=read(x.n,l,names);if(!h.includes(x)||h.length>1){console.log('Herrschername',x.n);bad++}}

const lv=(a,b)=>Math.min(a.d??2026,b.d??2026)-Math.max(a.b,b.b);let yes=0,no=0;
for(const [r] of REG)for(const d of [0,1,2])for(const m of 'zrq'){const c={r,m,d,k:'a'},l=pool(c);if(l.length<4)console.log('klein',r,m,d,l.length);for(const p of l)for(let k=0;k<4;k++){run={c,seed:Math.random()*1e6|0,i:k};n++;
 if(m==='z'){pair(p,c);const x=run.mate;if(!x||!run.sol){console.log('kein Partner',r,d,p.id);bad++;continue}if(d===0){const w=run.sol.id==='ja';w?yes++:no++;if(w!==lv(p,x)>0||lv(p,x)===0){console.log('Ja/Nein',p.id,x.id);bad++}if(x.i===undefined||p.i===undefined){console.log('Bild fehlt',p.id,x.id)}}
  else{if(run.opts.length!==4||run.opts.filter(o=>lv(o,p)>=0).length!==1||lv(run.sol,p)<=0){console.log('Zeitgenossen',r,d,p.id,run.opts.map(o=>o.id+lv(o,p)).join());bad++}}}
 if(m==='q'){const o=others(p,c);if(o.length!==3||o.some(x=>x.id===p.by)||new Set(o.map(x=>x.id)).size!==3){bad++;console.log('Zitat',p.id)}}
 if(m==='r'){const all=[...l];const rnd0=run;let row;try{const el=global.EL;document.createElement=()=>new Proxy({dataset:{},querySelector:()=>({})},{});deal(p,c);row=run.row}catch(e){console.log('deal',e.message);bad++;break}
  if(row.length!==5||new Set(row.map(x=>x.y)).size!==5||row.every((x,i)=>x===run.right[i])){bad++;console.log('Reihe',r,d,p.id,row.length)}}}}
console.log('Ja',yes,'Nein',no);for(const s of SETS)console.log(s.id,s.list.length,s.pay);
const cal=new Date(2028,0,1);for(let i=0;i<366;i++){const l=dayList(cal);if(!l.length||l.some(x=>x.p===undefined&&!x.text||since(x.y,cal)==='in diesem Jahr')){bad++;console.log('Tag',stamp(cal))}cal.setDate(cal.getDate()+1)}
for(let y=-3000;y<=2026;y+=7){if(Math.abs(Line.year(Line.pos(y))-y)>.01){bad++;console.log('Skala',y)}}
console.log(n,'Fragen geprüft, Fehler:',bad);process.exit()}`;
eval(line+';'+s.slice(0,i)+test);
