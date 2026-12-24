{
const $ = id => document.getElementById(id);
const REG = [['w', 'Alle Zeiten', -9999, 9999], ['an', 'Altertum', -9999, 499], ['mi', 'Mittelalter', 500, 1499], ['nz', 'Frühe Neuzeit', 1500, 1799], ['j19', '19. Jahrhundert', 1800, 1899], ['j20', '20. Jahrhundert', 1900, 1999], ['he', 'Ab 2000', 2000, 9999], ['de', 'Deutschland', -9999, 9999]];
const ICON = {
  p: '<circle cx="12" cy="8" r="4.500"/><path d="M3.500 21c.6-5 4-7.500 8.500-7.500s7.900 2.500 8.500 7.500"/>', w: '<path d="M6 3h12M6 21h12M7.500 3c0 5 4.500 6 4.500 9s-4.500 4-4.500 9M16.500 3c0 5-4.500 6-4.500 9s4.500 4 4.500 9"/>',
  g: '<path d="M8.500 9a3.500 3.500 0 1 1 5.300 3c-1.200.8-1.800 1.500-1.800 3M12 18.500v.1"/><circle cx="12" cy="12" r="10"/>', h: '<path d="M3 7l4.500 5L12 4l4.500 8L21 7l-2 12H5z"/>', e: '<path d="M4 4l11 11M20 4L9 15M13 17l4-4M7 13l4 4M15.500 15.500L20 20M8.500 15.500L4 20"/>', d: '<path d="M5 6h14v14H5zM5 10h14M9 3v4M15 3v4"/>',
  r: '<path d="M7 4v16M3.500 16.500L7 20l3.500-3.500M14 6h7M14 12h5M14 18h3"/>', z: '<circle cx="8.500" cy="8" r="3.700"/><path d="M1.800 20c.5-4 3.100-6 6.700-6s6.200 2 6.700 6M15.500 4.800a3.600 3.600 0 0 1 0 6.600M18 14.600c2.500.8 3.900 2.600 4.200 5.400"/>', q: '<path d="M4 4.500h16v12h-8.500L7 20.500v-4H4zM8 8.800h8M8 12.300h5"/>' };
const MODE = [
  ['p', 'Personen', ['Bekannte Personen, vier Antworten', 'Alle Personen, ähnliche Antworten', 'Alle Personen, Namen selbst eintippen']],
  ['w', 'Wann war das?', ['Bekannte Ereignisse, drei Versuche', 'Alle Ereignisse, zwei Versuche, genauer', 'Alle Ereignisse, ein Versuch, sehr genau']],
  ['g', 'Geheime Person', ['Bekannte Personen, mit Jahren und Richtung', 'Alle Personen, mit Jahren', 'Alle Personen, nur die Farbe hilft']],
  ['h', 'Herrscher', ['Bekannte Ämter, vier Antworten', 'Alle Ämter, vier Antworten aus derselben Zeit', 'Alle Ämter, Namen selbst eintippen']],
  ['e', 'Ereignisse', ['Bekannte Ereignisse, Bild und Jahr', 'Alle Ereignisse, nur das Bild', 'Alle Ereignisse, nur das Jahr']],
  ['r', 'Reihenfolge', ['Fünf bekannte Ereignisse ordnen, zwei Versuche', 'Fünf von allen Ereignissen ordnen, zwei Versuche', 'Fünf Ereignisse dicht beieinander, ein Versuch']],
  ['z', 'Zeitgenossen', ['Zwei bekannte Personen, ja oder nein', 'Alle Personen, vier Antworten', 'Alle Personen, oft nur knapp daneben']],
  ['q', 'Zitate', ['Berühmte Zitate, vier Antworten', 'Alle Zitate, vier Antworten', 'Alle Zitate, Namen selbst eintippen']]];
const KIND = { k: 'Kriege', p: 'Politik', e: 'Entdecker', w: 'Welt' };
const TIP = 10;
const shuffle = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);

// ---- Speicher: sofort lokal, zusätzlich im Konto, wenn verfügbar ----
const KEY = 'historicle1';
// box = Lernstufe je Frage, coins: e verdient / s ausgegeben, day = Tagesrätsel und Serie
// shop = Gekauftes (own), Ausgewähltes (use) und Serien-Schutz (b gekauft / u verbraucht)
let save = { cfg: { r: 'w', m: 'p', d: 0, n: 10, k: 'a', th: 'auto', snd: 1, tab: 's', al: 's', vr: 't', vm: 'x', vd: 0 }, know: {}, box: {}, coins: { e: 0, s: 0 }, day: { id: 0, res: [], last: 0, streak: 0 }, shop: { own: [], use: { s: 'klassisch', g: 'klassisch', k: 'punkte', t: 0 }, b: 0, u: 0 }, pal: null };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s?.know) save = { cfg: { ...save.cfg, ...s.cfg }, know: s.know, box: s.box || {}, coins: { ...save.coins, ...s.coins }, day: { ...save.day, ...s.day }, shop: { ...save.shop, ...s.shop }, pal: s.pal?.token ? { got: [], ...s.pal } : null }; } catch {}
let fresh = true; try { fresh = !localStorage.getItem(KEY); } catch {}
let cloud = null, timer = 0, busy = false, dirty = false, where = 'local', stale = false; // where: local, wait, cloud, fail
const pack = () => JSON.parse(JSON.stringify({ know: save.know, box: save.box, coins: save.coins, day: save.day, shop: save.shop, cfg: save.cfg, ...(save.pal ? { pal: save.pal } : {}) }));
function store() {
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {}
  share(); dirty = true; if (cloud && !timer) timer = setTimeout(push, 500);
}
// Immer nur ein Schreibvorgang; schlägt er fehl, wird er wiederholt
async function push() {
  clearTimeout(timer); timer = 0; if (!cloud || busy || !dirty) return;
  busy = true; dirty = false;
  try { await cloud.set(pack()); where = 'cloud'; } catch (e) { console.warn('Speichern im Konto fehlgeschlagen', e?.code); dirty = true; where = 'fail'; }
  busy = false; status(); if (dirty && !timer) timer = setTimeout(push, where === 'fail' ? 5000 : 500);
}
for (const [t, n] of [[document, 'visibilitychange'], [window, 'pagehide']]) t.addEventListener(n, () => { if (n === 'pagehide' || document.hidden) push(); });
// Fremde Daten (Konto oder Datei) erst prüfen, dann den besseren Stand übernehmen
function merge(o) {
  if (!o || typeof o !== 'object' || !o.know || typeof o.know !== 'object') return false;
  const num = v => Number.isFinite(v) ? Math.max(0, Math.floor(v)) : 0;
  for (const k in o.know) if (/^[a-z]:[\w-]+$/.test(k) && Number.isFinite(o.know[k]) && Math.abs(o.know[k]) > Math.abs(save.know[k] || 0)) { save.know[k] = o.know[k]; if (o.box?.[k] !== undefined) save.box[k] = Math.min(6, num(o.box[k])); else delete save.box[k]; }
  if (o.coins) save.coins = { e: Math.max(save.coins.e, num(o.coins.e)), s: Math.max(save.coins.s, num(o.coins.s)) };
  const a = o.day, b = save.day;
  if (a && Array.isArray(a.res) && (num(a.last) > b.last || num(a.last) === b.last && (num(a.id) > b.id || num(a.id) === b.id && a.res.length > b.res.length))) save.day = { id: num(a.id), last: num(a.last), streak: num(a.streak), won: num(a.won), res: a.res.slice(0, 5).map(r => [!!r?.[0], num(r?.[1])]) };
  const z = o.shop, m = save.shop;
  if (z && Array.isArray(z.own)) {
    const real = (t, id) => SHOP[t].some(x => x[0] === id), own = [...new Set([...m.own, ...z.own.filter(k => typeof k === 'string' && SHOP[k[0]] && k[1] === ':' && real(k[0], k.slice(2)))])], u = z.use;
    save.shop = { own, use: u && num(u.t) > m.use.t && ['s', 'g', 'k'].every(t => real(t, u[t])) ? { s: u.s, g: u.g, k: u.k, t: num(u.t) } : m.use, b: Math.max(m.b, num(z.b)), u: Math.max(m.u, num(z.u)) };
  }
  if (fresh && o.cfg) { const c = o.cfg; if (/^(auto|light|dark)$/.test(c.th)) save.cfg.th = c.th; if (c.snd === 0) save.cfg.snd = 0; fresh = false; }
  if (shown !== 'shop') dress();
  if (shown === 'home' && G) { if ($('load').hidden) home(); else stale = true; } // während der Startanimation erst danach auffrischen
  const f = o.pal; if (!save.pal && f && /^[a-z0-9]{32,64}$/.test(f.token) && typeof f.name === 'string') { save.pal = { token: f.token, name: f.name.slice(0, 16), got: Array.isArray(f.got) ? f.got.filter(x => typeof x === 'string').slice(-30) : [], on: 1 }; setTimeout(connect); }
  return true;
}
async function link(tries = 0) {
  if (!window.claude?.use) { if (top === self) navigator.storage?.persist?.().catch(() => {}); return; }
  const again = () => { cloud = null; where = 'fail'; status(); setTimeout(() => link(tries + 1).catch(again), Math.min(60000, 3000 * (tries + 1))); };
  where = 'wait'; status();
  try {
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]), id = db && user && await user.id(); if (!id) return again();
    const doc = db.doc(`data/users/${id}/progress`);
    // Bleibt angemeldet: Ein vorläufiger Stand wird nur gelesen, geschrieben wird erst nach der Bestätigung
    doc.onSnapshot(snap => {
      const m = snap.metadata || {}; if (m.hasPendingWrites) return;
      if (snap.exists) merge(JSON.parse(JSON.stringify(snap.data())));
      if (m.fromCache || cloud) return;
      cloud = doc; tries = 0; where = 'cloud'; status(); store();
    }, again);
  } catch { again(); }
}
function status() {
  const text = { local: 'Wird automatisch auf diesem Gerät gespeichert. Sichere ihn ab und zu als Datei, falls du die App löschst.', wait: 'Verbindung zu deinem Claude-Konto wird aufgebaut …', cloud: 'Dein Spielstand wird automatisch in deinem Claude-Konto gespeichert.', fail: 'Das Speichern im Claude-Konto klappt gerade nicht. Es wird weiter versucht.' }[where];
  $('saveText').textContent = text; $('backup').hidden = top !== self;
}
$('backup').onclick = async () => {
  const name = `historicle-spielstand-${new Date().toISOString().slice(0, 10)}.json`, file = new File([JSON.stringify(pack())], name, { type: 'application/json' });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); $('saveText').textContent = 'Spielstand gesichert.'; return; } catch (e) { if (e.name === 'AbortError') return; } }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 9000); $('saveText').textContent = 'Spielstand als Datei gesichert.';
};
$('restore').onclick = () => $('file').click();
$('file').onchange = async () => {
  const f = $('file').files[0]; $('file').value = ''; if (!f) return; let ok = false;
  try { ok = f.size < 1e6 && merge(JSON.parse(await f.text())); } catch {}
  if (ok) { store(); SND.buy(); } else shake($('restore')); $('saveText').textContent = ok ? `Spielstand geladen, du hast jetzt ${word(coins())}.` : 'Das ist keine gültige Spielstand-Datei.';
};
// know["f:de"] = Zeitstempel der letzten Antwort, negativ wenn falsch
// Lernstufen: richtig zum fälligen Zeitpunkt = eine Stufe höher, falsch = zurück auf null
const WAIT = [0, 1, 3, 7, 16, 35, 80], NOW = () => Math.round(Date.now() / 1000);
const level = k => save.box[k] ?? (save.know[k] > 0 ? 1 : 0);
const due = k => save.know[k] !== undefined && (save.know[k] < 0 || NOW() - save.know[k] >= WAIT[level(k)] * 86400 - 14400);
function learn(p, ok) {
  const k = run.c.m + ':' + p.id, up = save.know[k] === undefined || due(k);
  save.box[k] = ok ? Math.min(6, level(k) + (up ? 1 : 0)) : 0; save.know[k] = (ok ? 1 : -1) * NOW(); store();
}
// Zieht n Fragen: Fehler zuerst, dann Fälliges und Neues, sicher Gekonntes nur selten
function draw(list, m, n) {
  const w = p => { const k = m + ':' + p.id; return save.know[k] === undefined ? 2 : save.know[k] < 0 ? 8 : due(k) ? 4 : .25 / level(k); };
  return shuffle(list.map(p => [Math.random() ** (1 / w(p)), p]).sort((a, b) => b[0] - a[0]).slice(0, n || 999).map(x => x[1]));
}
const coins = () => save.coins.e - save.coins.s;
// ---- Was eine richtige Antwort wert ist: je Spielart leicht, mittel, schwer ----
const WORTH = { p: [1, 2, 4], w: [1, 2, 4], g: [2, 3, 5], h: [1, 2, 5], e: [1, 2, 3], r: [2, 3, 5], z: [1, 2, 3], q: [1, 2, 4] };
const clean = n => n > 20 ? 25 : n === 20 ? 12 : n >= 10 ? 5 : 0; // Bonus für eine Runde ohne Fehler
const word = n => `${n.toLocaleString('de')} ${n === 1 ? 'Coin' : 'Coins'}`;
function worth(p) { // vor learn() aufrufen, denn das überschreibt den letzten Stand
  const { c, tips, tries, day } = run, k = c.m + ':' + p.id, t = save.know[k];
  const slow = tips || (c.m === 'g' ? tries.length > 4 : c.m === 'w' || c.m === 'r' ? tries.length > 1 : false);
  if (day) return slow ? 1 : 2;
  if (t !== undefined && new Date(Math.abs(t) * 1000).toDateString() === new Date().toDateString()) return 1; // heute schon dran gewesen
  return (slow ? 1 : WORTH[c.m][c.d]) + (due(k) ? 1 : 0);
}
const cfg = () => save.cfg;
const guards = () => save.shop.b - save.shop.u;

// ---- Aussehen: Hell/Dunkel, Stil und Globus hängen als Attribute an der Seite ----
function dress(use = save.shop.use) {
  const d = document.documentElement.dataset; d.mode = cfg().th; d.style = use.s; d.globe = use.g;
  const bg = getComputedStyle(document.body).backgroundColor; for (const m of document.querySelectorAll('meta[name=theme-color]')) m.content = bg;
  if (G) { G.colors(); G.size(); }
}
// Weich überblenden, wo der Browser es kann
const fade = f => { if (CALM || !document.startViewTransition) return f(); const v = document.startViewTransition(f); v.ready.catch(() => {}); v.finished.catch(() => {}); };
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => dress(shown === 'shop' ? look2() : undefined));

// ---- Töne: direkt im Browser erzeugt, keine Dateien ----
let AC = null;
function wake() {
  if (!cfg().snd) return; const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
  try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch {} // Musik im Hintergrund läuft weiter
  AC ??= new A(); if (AC.state !== 'running') AC.resume().catch(() => {});
}
for (const t of ['pointerup', 'keydown']) addEventListener(t, wake, true);
// Töne als [Frequenz, Start in s, Länge in s]
function sound(list, type = 'sine', vol = .16) {
  if (!cfg().snd || AC?.state !== 'running') return;
  for (const [f, at, len] of list) {
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + at + .01; o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .012); g.gain.exponentialRampToValueAtTime(.0005, t + len);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + len + .02);
  }
}
const SND = {
  ok: () => sound([[659, 0, .16], [988, .1, .32]]), no: () => sound([[262, 0, .2], [208, .13, .34]], 'triangle'),
  coin: () => sound([[1319, 0, .08], [1760, .06, .28]], 'sine', .07), tip: () => sound([[784, 0, .14], [1047, .08, .22]], 'sine', .1),
  tick: () => sound([[620, 0, .05]], 'triangle', .08), near: t => sound([[220 + 440 * t, 0, .24]], 'triangle'), buy: () => sound([523, 659, 784, 1047].map((f, i) => [f, i * .08, .35])),
  end: q => sound((q >= .7 ? [523, 659, 784, 1047, 1319] : q >= .4 ? [523, 659, 784] : [523, 587]).map((f, i, a) => [f, i * .13, i === a.length - 1 ? .8 : .3])) };

let P, E, H, O, Q, DAYS, BY, G, L, ATLAS, run = null;
// ---- Inhalte: P Personen, E Ereignisse, H Herrscher, O Ämter ----
const about = y => y < -200 ? 'um ' : '';
const life = p => p.d === null ? `geboren ${p.b}` : `${about(p.b)}${YEAR(p.b)} bis ${YEAR(p.d)}`;
const terms = p => p.r.map(([a, b]) => b >= 2026 ? `seit ${a}` : `${YEAR(a)} bis ${YEAR(b)}`).join(' und ');
const when = p => p.by ? BY.get(p.by).n : p.o ? `${O[p.o].list}, ${terms(p)}` : p.y !== undefined ? about(p.y) + YEAR(p.y) : life(p);
const span = r => REG.find(x => x[0] === r).slice(2);
// Jahre, in denen eindeutig nur diese Person im Amt war (ohne Wechseljahre)
const years = (p, r = 'w') => { const [lo, hi] = span(r); return p.r.flatMap(([a, b]) => { const l = []; for (let y = a + 1; y < b; y++) if (y && y >= lo && y <= hi) l.push(y); return l; }); };
const fits = (p, r) => { if (r === 'w') return true; if (p.by) return fits(BY.get(p.by), r); if (r === 'de') return !!(p.o ? O[p.o].de : p.de); const [lo, hi] = span(r);
  if (p.o) return years(p, r).length > 0; if (p.y !== undefined) return p.y >= lo && p.y <= hi; return r === 'he' ? p.d === null || p.d >= 2005 : p.b + 40 >= lo && p.b + 40 <= hi; };
const base = m => m === 'p' || m === 'g' ? P : m === 'z' ? P.filter(p => mates(p).length) : m === 'h' ? H : m === 'q' ? Q : E, memo = {};
// Gemeinsame Lebensjahre zweier Personen, negativ: so viele Jahre lagen dazwischen
const shared = (a, b) => { const n = Math.min(a.d ?? 2026, b.d ?? 2026) - Math.max(a.b, b.b); return n; };
const mates = p => p.mt ??= P.filter(x => x !== p && shared(x, p) >= (p.b < 1400 ? 20 : 10));
const thin = (r, m) => m === 'q' && Q.filter(p => fits(p, r)).length < 4; // zu wenige Zitate in dieser Epoche
const listOf = (r, m, k = 'a') => (memo[r + m + k] ??= base(m).filter(p => (fits(p, r) || thin(r, m)) && (m !== 'e' && m !== 'w' || k === 'a' || p.k === k)));
const kinds = m => m === 'e' || m === 'w';
function pool({ r, m, d, k }) {
  const all = listOf(r, m, kinds(m) ? k : 'a'); let l = d ? all : all.filter(p => p.o ? O[p.o].e : p.e); if (m === 'e' && d === 1) l = l.filter(p => p.i !== undefined);
  return l.length < (m === 'r' ? 8 : 4) ? all : l;
}
// ---- Bilder: große Bögen, aus denen jeweils ein Feld gezeigt wird ----
const sheets = {}, load = src => sheets[src] ??= new Promise(ok => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => { delete sheets[src]; ok(null); }; im.src = src; });
const VER = top === self ? '?v=b117fc52' : ''; // Stand der Daten und Bilder
const place = p => p.y === undefined ? { src: `img/p${p.i / 16 | 0}.webp${VER}`, x: p.i % 4, y: (p.i % 16) >> 2, c: 4, r: 4, w: 320, h: 400 } : { src: `img/e${p.i / 15 | 0}.webp${VER}`, x: p.i % 3, y: (p.i % 15) / 3 | 0, c: 3, r: 5, w: 400, h: 300 };
function shot(p, name = 'Bild') { const q = place(p), e = document.createElement('div'); e.className = 'shot ' + (p.y === undefined ? 'tall' : 'wide'); e.setAttribute('role', 'img'); e.setAttribute('aria-label', name); e.style.cssText = `background-image:url(${q.src});background-size:${q.c * 100}% ${q.r * 100}%;background-position:${q.x / (q.c - 1) * 100}% ${q.y / (q.r - 1) * 100}%`; return e; }
const thumb = p => p.t === undefined ? `<i class="th txt">${esc(p.y !== undefined ? (p.y < 0 ? '−' : '') + Math.abs(p.y) : p.n[0])}</i>` : `<i class="th" style="background-size:${ATLAS.n * 100}% ${ATLAS.r * 100}%;background-position:${p.t % ATLAS.n / (ATLAS.n - 1) * 100}% ${(p.t / ATLAS.n | 0) / (ATLAS.r - 1) * 100}%"></i>`;
// Verpixeltes Porträt: mit jedem Versuch feiner
const FINE = [7, 9, 12, 16, 22, 32];
async function blur(box, p, n) { const q = place(p), im = await load(q.src), c = box.querySelector('canvas'); if (!im || !c) return; const w = n || q.w, h = Math.round(w * 1.25), s = document.createElement('canvas'); s.width = w; s.height = h; const x = s.getContext('2d'); x.imageSmoothingQuality = 'high';
  let a = im, r = [q.x * q.w, q.y * q.h, q.w, q.h]; for (let u = q.w / 2; u > w * 2; u = Math.round(u / 2)) { const t = document.createElement('canvas'); t.width = u; t.height = u * 1.25; t.getContext('2d').drawImage(a, ...r, 0, 0, t.width, t.height); a = t; r = [0, 0, t.width, t.height]; } // in Halbschritten verkleinern, sonst rauscht es
  x.drawImage(a, ...r, 0, 0, w, h); c.width = 320; c.height = 400; const g = c.getContext('2d'); g.imageSmoothingEnabled = !n; g.drawImage(s, 0, 0, 320, 400); }

// ---- Eingaben vergleichen ----
const norm = (s, long) => { s = s.toLowerCase().replace(/ß/g, 'ss'); if (long) s = s.replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue');
  return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' und ').replace(/^(saint|sankt)\b/, 'st').replace(/[^a-z0-9]/g, ''); };
const keys = list => [...new Set(list.flatMap(s => [norm(s), norm(s, true)]))];
const names = p => p.kn ??= keys([p.n, ...(p.a || [])]);
function lev(a, b) { let v = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { let w = [i]; for (let j = 1; j <= b.length; j++) w[j] = Math.min(v[j] + 1, w[j - 1] + 1, v[j - 1] + (a[i - 1] !== b[j - 1])); v = w; } return v[b.length]; }
// Findet das gemeinte Land; kleine Tippfehler sind erlaubt, solange nichts anderes exakt passt
function read(text, list, get) {
  const q = keys([text]); if (!q[0]) return null;
  const exact = list.filter(p => get(p).some(k => q.includes(k))); if (exact.length) return exact;
  let best = 9, hit = [];
  for (const p of list) for (const k of get(p)) for (const u of q) { const max = k.length > 8 ? 2 : k.length > 4 ? 1 : 0, d = lev(u, k); if (d <= max && d < best) { best = d; hit = [p]; } }
  return hit.length ? hit : null;
}

// ---- Bewegung ----
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches, SPRING = 'cubic-bezier(.3,1.45,.45,1)', GLIDE = 'cubic-bezier(.22,.9,.3,1)';
const move = (el, frames, ms, o = {}) => { const a = el.animate(frames, { duration: CALM ? 1 : ms, easing: GLIDE, fill: 'backwards', ...o, delay: CALM ? 0 : o.delay || 0 }); a.done = a.finished.catch(() => {}); return a; };
const rise = (els, gap = 45, from = 22, first = 0) => [...els].filter(e => e && !e.hidden).forEach((e, i) => move(e, [{ opacity: 0, transform: `translateY(${from}px) scale(.97)` }, { opacity: 1, transform: 'none' }], 520, { delay: first + i * gap }));
const pop = (el, o) => move(el, [{ opacity: 0, transform: 'scale(.6)' }, { opacity: 1, transform: 'none' }], 480, { easing: SPRING, ...o });
const shake = el => move(el, [0, -9, 8, -6, 4, 0].map(x => ({ transform: `translateX(${x}px)` })), 420, { easing: 'ease-out' });
const pulse = el => move(el, [{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], 460, { easing: 'ease-out' });
function pill(box) { const on = box.querySelector('[aria-pressed=true]'), p = box.querySelector('.pill'); if (on && p) { p.style.width = on.offsetWidth + 'px'; p.style.transform = `translate(${on.offsetLeft}px,${box.id === 'regions' ? on.offsetTop : 0}px)`; } }
const SHAPE = {
  punkte: '<circle cx="7" cy="8" r="3.500"/><circle cx="17" cy="6" r="2.500"/><circle cx="15" cy="16" r="4"/><circle cx="6" cy="18" r="2"/>',
  sterne: '<path d="M12 2.500l2.900 6 6.600.9-4.800 4.600 1.200 6.600-5.900-3.200-5.900 3.200 1.200-6.600L2.500 9.400l6.600-.9z"/>', herzen: '<path d="M12 21C5 16 2.500 12.500 2.500 8.500a5 5 0 0 1 9.500-2 5 5 0 0 1 9.500 2C21.500 12.500 19 16 12 21z"/>',
  schnee: '<path d="M12 2v20M3.300 7l17.400 10M20.700 7L3.300 17M12 6L9.500 3.500M12 6l2.500-2.500M12 18l-2.500 2.500M12 18l2.500 2.500" style="fill:none;stroke:#5bb4e0;stroke-width:2.200;stroke-linecap:round"/>',
  koepfe: '<circle cx="12" cy="8" r="5"/><path d="M3 22c.6-6 4-8 9-8s8.400 2 9 8z"/>',
  feuerwerk: '<path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.500 3.500M15.500 15.500L19 19M19 5l-3.500 3.500M8.500 15.500L5 19" style="stroke:var(--sun);stroke-width:2.600;stroke-linecap:round"/>',
  blasen: '<g style="fill:#5bb4e033;stroke:#5bb4e0;stroke-width:1.800"><circle cx="9" cy="14" r="6.500"/><circle cx="18" cy="6" r="3.700"/><circle cx="19" cy="17" r="2"/></g>', laub: '<path d="M4 20C3 10 9 3 20 4c1 11-6 17-16 16z" style="fill:#e0702c"/><path d="M3 21L15 9" style="stroke:var(--soft);stroke-width:1.600;stroke-linecap:round"/>',
  muenzen: '<circle cx="12" cy="12" r="10" style="fill:#e9a400"/><circle cx="12" cy="12" r="8" style="fill:#ffd75e"/><circle cx="12" cy="12" r="4.500" style="fill:none;stroke:#e9a400;stroke-width:1.600"/>',
  ballons: '<path d="M12 1.500c4.500 0 7 3 7 7 0 4.300-3.700 8.500-7 8.500s-7-4.200-7-8.500c0-4 2.500-7 7-7zM10.300 19.500h3.400L12 16.500z" style="fill:#ff4f7e"/><path d="M12 19.500q2 2 0 4" style="fill:none;stroke:var(--mute);stroke-width:1.300"/>',
  kometen: '<path d="M2 2l15 11.500a4 4 0 1 1-4 4z" style="fill:#2ea8f5"/>', supernova: '<path d="M12 0l2.200 8.200L21 4l-4.200 6.800L24 12l-7.200 1.800L21 20l-6.800-4.200L12 24l-2.200-8.200L3 20l4.200-6.200L0 12l7.200-1.200L3 4l6.800 4.200z" style="fill:#8b6cff"/><circle cx="12" cy="12" r="3.500" style="fill:#ffd75e"/>' };
function confetti(kind = save.shop.use.k) {
  if (CALM) return; const bg = G.c.bg.match(/[\d.]+/g).map(Number);
  FX.run(kind, { dark: bg[0] + bg[1] + bg[2] < 380, cols: [G.c.sun, G.c.sea, G.c.ok, getComputedStyle($('buy')).getPropertyValue('--sun')].map(c => c.startsWith('light-dark') ? G.c.ink : c), heads: kind === 'koepfe' ? shuffle(P.filter(p => p.t !== undefined)).slice(0, 24).map(p => [ATLAS.im, p.t % ATLAS.n * ATLAS.s, (p.t / ATLAS.n | 0) * ATLAS.s, ATLAS.s]) : [] });
}
// Wechselt den Bildschirm: alter blendet weg, neuer baut sich auf
let shown = 'home';
async function screen(id, fill) {
  const old = $(shown);
  if (shown !== id) await move(old, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(.97)' }], 170, { easing: 'ease-in', fill: 'both' }).done;
  for (const s of ['home', 'play', 'end', 'shop', 'album', 'pals']) $(s).hidden = s !== id;
  old.getAnimations().forEach(a => a.cancel()); shown = id; fill();
}

// ---- Menü ----
const choose = (el, list, key, done) => {
  const box = $(el), sig = list.map(l => l[1]).join();
  if (box.dataset.sig !== sig) { box.dataset.sig = sig; box.innerHTML = '<i class="pill"></i>' + list.map(([v, h]) => `<button data-v="${v}">${h}</button>`).join('');
    for (const b of box.querySelectorAll('button')) b.onclick = () => { cfg()[key] = isNaN(b.dataset.v) ? b.dataset.v : +b.dataset.v; store(); done(); }; }
  for (const b of box.querySelectorAll('button')) b.setAttribute('aria-pressed', String(cfg()[key]) === b.dataset.v); pill(box);
};
const known = (m, all) => all.filter(p => save.know[m + ':' + p.id] > 0).length;
// Bilder für die Zeitspirale, zeitlich sortiert
const medal = (p, ring) => ({ id: p.id, ring, ...(p.t !== undefined ? { t: p.t } : { text: p.y !== undefined ? YEAR(p.y) : p.n.replace(/[^A-ZÄÖÜ]/g, '').slice(0, 2) }) });
function crowd(r) { const rnd = dice(5), mix = l => l.map(x => [rnd() - (x.e ? 1 : 0), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), l = mix(listOf(r, 'p').filter(p => p.t !== undefined)).slice(0, 34), e = mix(listOf(r, 'e').filter(x => x.e && x.t !== undefined)).slice(0, 14); return [...l, ...e].sort((a, b) => born(a) - born(b)).map(p => ({ ...medal(p), y: YEAR(born(p)) })); }
function home() {
  run = null; const c = cfg(); G.mount($('homeStage'), true); G.onTap = id => info(BY.get(id));
  choose('regions', REG, 'r', () => { home(); look(); });
  const box = $('regions'), on = box.querySelector('[aria-pressed=true]'); box.scrollTo({ left: on.offsetLeft - (box.clientWidth - on.offsetWidth) / 2, behavior: CALM ? 'auto' : 'smooth' });
  if (!$('modes').children.length) {
    $('modes').innerHTML = [['d', 'Tagesrätsel'], ...MODE].map(m => `<button data-v="${m[0]}"><span class="dial"><svg class="arc" viewBox="0 0 48 48"><circle cx="24" cy="24" r="22"/><circle cx="24" cy="24" r="22" pathLength="100"/></svg><svg class="ico" viewBox="0 0 24 24">${ICON[m[0]]}</svg></span><span>${m[1]}<small></small></span></button>`).join('');
    for (const b of $('modes').children) b.onclick = b.dataset.v === 'd' ? daily : () => { cfg().m = b.dataset.v; store(); setup(); };
  }
  $('coins').lastElementChild.textContent = coins(); $('coins').setAttribute('aria-label', `Shop öffnen, ${coins()} Coins`);
  { const b = $('modes').firstElementChild, t = today(), D = save.day, n = D.id === t ? D.res.length : 0, on = D.last && t - D.last - 1 <= guards() ? D.streak : 0, s = b.querySelector('svg');
    s.classList.toggle('nil', !n); s.style.setProperty('--p', n * 20); b.classList.toggle('did', D.last === t); b.querySelector('small').textContent = on ? `${on} ${on === 1 ? 'Tag' : 'Tage'} in Folge` : ''; }
  for (const b of [...$('modes').children].slice(1)) { const all = listOf(c.r, b.dataset.v), n = known(b.dataset.v, all), s = b.querySelector('svg'); s.classList.toggle('nil', !n); s.style.setProperty('--p', n / all.length * 100); b.setAttribute('aria-label', `${b.textContent}, ${n} von ${all.length} gekonnt`); }
  heute(); $('cup').classList.toggle('dot', SETS.some(ready)); $('cup').setAttribute('aria-label', SETS.some(ready) ? 'Album, Belohnung wartet' : 'Album');
  G.show(crowd(c.r)); G.spin = true; G.ask();
}
function goHome() { screen('home', () => { home(); look(); pop($('homeStage'), { easing: GLIDE }); rise([$('home').querySelector('header'), $('day'), $('regions'), ...$('modes').children]); }); }
function look() { G.go(4); }

// ---- Heute vor … Jahren ----
const MON = 'Januar Februar März April Mai Juni Juli August September Oktober November Dezember'.split(' ');
const stamp = d => String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
// Einträge: [Jahr, Text] oder [id, b geboren | d gestorben | e Ereignis]
const dayList = d => (DAYS[stamp(d)] || []).map(([a, b]) => { if (typeof a === 'number') return { y: a, text: b }; const p = BY.get(a); return { p, y: b === 'e' ? p.y : p[b], text: b === 'e' ? p.n : b === 'b' ? `${p.n} wird geboren` : `${p.n} stirbt` }; }).filter(x => x.y !== undefined);
const since = (y, d) => { const n = d.getFullYear() - y - (y < 0 ? 1 : 0); return n > 0 ? `vor ${jahre(n).replace('Jahre', 'Jahren')}` : 'in diesem Jahr'; };
const mark = x => x.p ? thumb(x.p) : `<i class="th txt">${x.y}</i>`;
function heute() {
  const d = new Date(), l = dayList(d), b = $('today'); b.hidden = !l.length; if (!l.length) return; const good = l.filter(x => !x.text.endsWith(' stirbt')), k = good.length ? good : l, x = k[d.getFullYear() % k.length];
  b.innerHTML = `${mark(x)}<span><small>Heute ${since(x.y, d)}</small>${esc(x.text)}</span>`;
  b.onclick = () => { part('cal'); $('shTitle').textContent = `${d.getDate()}. ${MON[d.getMonth()]}`; $('shSub').textContent = 'Das geschah an diesem Tag'; const u = $('calList'); u.innerHTML = '';
    for (const x of [...l].sort((a, b) => a.y - b.y)) { const e = document.createElement(x.p ? 'button' : 'div'); e.innerHTML = `${mark(x)}<span>${esc(x.text)}<small>${YEAR(x.y)}, ${since(x.y, d)}</small></span>`; if (x.p) e.onclick = () => info(x.p); u.append(e); } sheet(); };
}

// ---- Blatt für Schwierigkeit und Länge ----
const card = $('sheet').querySelector('section');
function setup(open = true) {
  const c = cfg(), nat = kinds(c.m); if (nat && listOf(c.r, c.m, c.k).length < 4) c.k = 'a';
  const all = listOf(c.r, c.m, nat ? c.k : 'a'), n = pool(c).length, again2 = all.filter(p => due(c.m + ':' + p.id)).length, m = MODE.find(m => m[0] === c.m); part('setup');
  $('shTitle').textContent = m[1]; $('shSub').textContent = `${thin(c.r, c.m) ? 'Alle Zeiten' : REG.find(r => r[0] === c.r)[1]}, ${known(c.m, all)} von ${all.length} gekonnt${again2 ? `, ${again2} zum Wiederholen` : ''}`;
  $('kinds').hidden = !nat; if (open) sheet(); const again = () => setup(false);
  choose('diffs', [[0, 'Leicht'], [1, 'Mittel'], [2, 'Schwer']], 'd', again); choose('lens', [[5, '5'], [10, '10'], [20, '20'], [0, 'Alle']], 'n', again);
  if (nat) choose('kinds', [['a', 'Alles'], ...Object.entries(KIND).filter(([k]) => listOf(c.r, c.m, k).length > 3)], 'k', again);
  const text = `${m[2][c.d]}, ${n} insgesamt`, len = Math.min(c.n || 999, n), pay = `${word(WORTH[c.m][c.d])} pro Antwort${clean(len) ? `, ${clean(len)} extra ohne Fehler` : ''}`;
  if ($('desc').textContent !== text + pay) { $('desc').innerHTML = `${text}<span><i class="coin"></i>${pay}</span>`; if (!open) move($('desc'), [{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], 320); }
}
const part = id => { for (const x of ['setup', 'duel', 'about', 'facts', 'cred', 'cal']) $(x).hidden = x !== id; };
function sheet() { $('sheet').hidden = false; move($('shade'), [{ opacity: 0 }, { opacity: 1 }], 280); move(card, [{ transform: 'translateY(100%)' }, { transform: 'none' }], 520); }
async function shut() { if ($('sheet').hidden) return; const y = card.style.transform || 'none'; move($('shade'), [{ opacity: 1 }, { opacity: 0 }], 230, { fill: 'both' }); await move(card, [{ transform: y }, { transform: 'translateY(105%)' }], 230, { easing: 'ease-in', fill: 'both' }).done; $('sheet').hidden = true; card.style.transform = ''; for (const e of [card, $('shade')]) e.getAnimations().forEach(a => a.cancel()); }
$('shade').onclick = $('close').onclick = () => shut();
$('info').onclick = () => { part('about'); status(); $('shTitle').textContent = 'Einstellungen'; $('shSub').textContent = ''; $('install').hidden = top !== self || matchMedia('(display-mode: standalone)').matches || !!navigator.standalone; sheet(); prefs(); };
function prefs() {
  choose('theme', [['auto', 'Auto'], ['light', 'Hell'], ['dark', 'Dunkel']], 'th', () => { prefs(); fade(() => { dress(); home(); }); });
  choose('sound', [[1, 'An'], [0, 'Aus']], 'snd', () => { prefs(); if (cfg().snd) { wake(); setTimeout(SND.ok, 120); } });
}
{ // Blatt mit dem Finger nach unten wegziehen
  let y0 = null, d = 0;
  card.addEventListener('pointerdown', e => { if (e.target.closest('button,a,.roll')) return; y0 = e.clientY; d = 0; card.setPointerCapture(e.pointerId); });
  card.addEventListener('pointermove', e => { if (y0 === null) return; d = Math.max(0, e.clientY - y0); card.style.transform = `translateY(${d}px)`; });
  const up = () => { if (y0 === null) return; y0 = null; if (d > 90) shut(); else { const f = card.style.transform; card.style.transform = ''; if (f) move(card, [{ transform: f }, { transform: 'none' }], 380); } };
  card.addEventListener('pointerup', up); card.addEventListener('pointercancel', up);
}
addEventListener('resize', () => ['regions', 'diffs', 'lens', 'kinds', 'theme', 'sound', 'tabs', 'atabs', 'dRule', 'dMode', 'dDiff'].forEach(i => pill($(i))));

// ---- Runde ----
// ---- Tagesrätsel: für alle am selben Tag gleich, fünf gemischte Fragen ----
const today = () => { const d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); };

const dice = s => { let a = s * 2654435761 >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let x = Math.imul(a ^ a >>> 15, 1 | a); x = x + Math.imul(x ^ x >>> 7, 61 | x) ^ x; return ((x ^ x >>> 14) >>> 0) / 4294967296; }; };
function daily() {
  const t = today(); if (save.day.id !== t) { save.day.id = t; save.day.res = []; save.day.won = 0; }
  const mix = dice(t + 99), DAY = ['p', 'w', ...['h', 'e', 'g', 'r', 'z', 'q'].map(m => [mix(), m]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1])].sort((a, b) => (a === 'g') - (b === 'g')); // drei der übrigen Spielarten wechseln täglich
  const rnd = dice(t), used = []; for (const m of DAY) { const l = pool({ r: 'w', m, d: 0, k: 'a' }); let p; do p = l[rnd() * l.length | 0]; while (used.includes(p)); used.push(p); }
  play({ c: { r: 'w', d: 0, n: 5, k: 'a', m: 'p' }, q: used, ms: DAY, day: t, seed: t, i: save.day.res.length, res: save.day.res.map(([ok, t], i) => ({ p: used[i], ok, t })), won: save.day.won || 0 });
}
function start(list, ms) { const c = cfg(); play({ c: { ...c, ...(ms ? { r: 'w', d: 0 } : {}) }, q: list || draw(pool(c), c.m, c.n), drill: !!list, ms, seed: Math.random() * 1e6 | 0, i: 0, res: [] }); }
function play(r) { run = r; if (r.i >= r.q.length) return end(); G.spin = false; shut(); screen('play', () => { L.mount($('playStage')); question(); }); }
const SPOT = y => y < -500 ? 100 : y < 500 ? 50 : y < 1500 ? 25 : y < 1800 ? 12 : y < 1900 ? 8 : 5; // so viele Jahre daneben gelten bei „leicht“ noch
const slack = (p, d) => Math.ceil(SPOT(p.y) * [1, .5, .2][d]), jahre = n => n === 1 ? '1 Jahr' : `${n.toLocaleString('de')} Jahre`;
let auto = 0;
const yearNow = y => { $('year').textContent = YEAR(y); };
function question() {
  clearTimeout(auto); if (run.ms) { run.c.m = run.ms[run.i]; run.c.d = 0; }
  const { c, q, i } = run, m = c.m, p = run.p = q[i], vs = run.vs, typed = !vs && ( m === 'g' || c.d === 2 && (m === 'p' || m === 'h' || m === 'q')), line = m === 'w' && !vs, duo = m === 'z' && c.d === 0, img = p.i !== undefined && (m === 'z' || m === 'p' || m === 'g' || m === 'w' || m === 'e' && c.d < 2);
  run.done = false; run.tips = 0; run.tries = []; run.typed = typed; $('purse').hidden = !!vs; $('vs').hidden = !vs; if (!vs) { run.sol = m === 'q' ? BY.get(p.by) : p; run.opts = null; } else run.mate = run.sol; if (m === 'z' && !vs) pair(p, c); if (m === 'r') deal(p, c); $('tips').innerHTML = ''; purse();
  $('bar').firstElementChild.style.width = i / q.length * 100 + '%'; $('num').textContent = `${i + 1}/${q.length}`;
  if (m === 'h' && !vs) { const l = years(p, c.r); run.year = l[dice(run.seed + i * 7919)() * l.length | 0]; }
  $('order').hidden = m !== 'r'; if (m === 'q') load(place(run.sol).src);
  const Y = run.year, ask = { p: ['Wer ist das?', ''], g: ['Welche Person versteckt sich hier?', ''], w: ['', p.n], h: m === 'h' ? [`${O[p.o].v} ${about(Y)}${YEAR(Y)}`, `${O[p.o].q}?`] : [], e: img && c.d ? ['Welches Ereignis ist hier zu sehen?', ''] : [img ? 'Was ist hier zu sehen?' : 'Was geschah in diesem Jahr?', about(p.y) + YEAR(p.y)],
    r: [`Ordne von früh nach spät, ${c.d < 2 ? 'zwei Versuche' : 'ein Versuch'}`, ''], z: duo ? ['Lebten beide zur selben Zeit?', ''] : ['Wer lebte zur selben Zeit wie', `${p.n}?`], q: ['Wer hat das gesagt?', p.n] }[m];
  if (vs && m === 'w') ask[0] = 'Wann war das?';
  if (line) { run.left = [3, 2, 1][c.d]; ask[0] = `${run.left === 1 ? 'Ein Versuch' : run.left === 2 ? 'Zwei Versuche' : 'Drei Versuche'}, ${jahre(slack(p, c.d))} daneben ${slack(p, c.d) === 1 ? 'gilt' : 'gelten'} noch`; }
  $('askSmall').textContent = ask[0]; $('askBig').textContent = ask[1]; $('askBig').hidden = !ask[1];
  const pic = $('pic'); pic.hidden = !img; pic.innerHTML = ''; pic.className = m + (duo ? ' duo' : '');
  if (duo) for (const x of [p, run.mate]) { const f = document.createElement('figure'), t = document.createElement('figcaption'); t.textContent = x.n; f.append(x.i === undefined ? '' : shot(x, x.n), t); pic.append(f); } else if (img && m !== 'g') { pic.append(shot(p)); load(place(p).src); } else if (img) { const b = document.createElement('div'); b.className = 'shot tall'; b.innerHTML = '<canvas role="img" aria-label="Verpixeltes Porträt"></canvas>'; pic.append(b); blur(b, p, FINE[0]); }
  const nx = q[i + 1]; if (nx?.i !== undefined) load(place(nx).src);
  $('typing').hidden = !typed; $('guess').value = ''; $('sugg').innerHTML = ''; $('sugg').hidden = m !== 'g'; $('guess').placeholder = 'Name'; $('guess').setAttribute('aria-label', 'Name');
  $('tries').innerHTML = ''; $('tries').hidden = m !== 'g'; $('opts').hidden = typed || line || m === 'r'; $('dialer').hidden = !line; $('tip').hidden = m !== 'g'; tipText(); $('next').hidden = $('msg').hidden = true;
  $('giveup').hidden = !typed; $('giveup').textContent = m === 'g' ? 'Auflösen' : 'Weiß ich nicht'; $('foot').hidden = !typed;
  stage(line || m === 'h'); $('play').className = `screen m-${m}${img ? '' : ' bare'}`; if (typed) $('play').classList.add('typed');
  if (!$('opts').hidden) options(p);
  if (line) { const [lo, hi] = span(c.r), a = Math.max(lo, -1200), b = Math.min(hi, 2020), mid = Math.round(Line.year((Line.pos(a) + Line.pos(b)) / 2)); L.set({ live: true, onYear: yearNow }); L.last = null; if (!i || !run.res.at(-1)?.ok) L.go(mid, 700); else L.tell(); yearNow(L.val); }
  else if (m === 'h') { L.set({ pins: [{ y: Y, text: YEAR(Y), col: G.c.sun, ink: '#2b2000', main: 1 }] }); L.go(Y, 800); }
  rise([$('askSmall'), $('askBig')], 50, 14); if (img) move(pic.firstElementChild, [{ opacity: 0, transform: 'translateX(70px) rotate(3deg) scale(.9)' }, { opacity: 1, transform: 'none' }], 620);
  $('opts').className = ''; rise($('opts').children, 55, 26, 90); if (typed) rise([$('typing'), $('giveup')], 60, 18, 120); if (line) rise([$('dialer')], 60, 18, 120); if (m === 'r') rise([...$('sort').children, $('check')], 45, 22, 60);
  if (typed && matchMedia('(hover:hover)').matches) $('guess').focus();
}
function stage(on) { const fresh = on && $('playStage').hidden; if (fresh) move($('playStage'), [{ opacity: 0, transform: 'translateY(50px) scale(.94)' }, { opacity: 1, transform: 'none' }], 620); $('playStage').hidden = !on; if (on) L.size(); }

// Falsche Antworten sollen glaubwürdig sein: gleiche Gruppe, gleiche Zeit, gleiches Amt
function others(p, c) {
  if (c.m === 'q') return others(BY.get(p.by), { ...c, m: 'p' });
  const m = c.m, o = []; let near;
  if (m === 'h') { const Y = run.year, gap = x => Math.min(...x.r.map(([a, b]) => Y < a ? a - Y : Y > b ? Y - b : 0)); near = H.filter(x => x.o === p.o && x !== p && gap(x) > 0).sort((a, b) => gap(a) - gap(b)); near = shuffle(near.slice(0, c.d ? 4 : 7));
    if (near.length < 3) near.push(...shuffle(H.filter(x => x.o !== p.o && x.n !== p.n && gap(x) > 0 && gap(x) < 160)).sort((a, b) => gap(a) - gap(b)).slice(0, 6)); }
  else if (m === 'e') { const ok = x => x !== p && x.y !== p.y, all = listOf('w', 'e').filter(ok); near = c.d ? shuffle([...all].sort((a, b) => Math.abs(Line.pos(a.y) - Line.pos(p.y)) - Math.abs(Line.pos(b.y) - Line.pos(p.y))).slice(0, 7)) : shuffle(pool(c).filter(ok)).sort((a, b) => (b.k === p.k) - (a.k === p.k)); near.push(...shuffle(all)); }
  else { const all = (c.d ? P : P.filter(x => x.e)).filter(x => x !== p && x.s === p.s), far = x => Math.abs(Line.pos(x.b) - Line.pos(p.b)) + (x.g === p.g ? 0 : 700); near = shuffle([...all].sort((a, b) => far(a) - far(b)).slice(0, c.d ? 5 : 12)); near.push(...shuffle(P)); }
  for (const x of near) { if (o.length >= 3) break; if (x !== p && x.n !== p.n && !o.some(y => y.n === x.n)) o.push(x); }
  return o;
}
function options(p) {
  const { c } = run; $('opts').innerHTML = '';
  const sol = run.sol; for (const x of run.opts || shuffle([sol, ...others(p, c)])) { const b = document.createElement('button'); b.textContent = run.vs && c.m === 'w' ? about(x.y) + YEAR(x.y) : x.n; b.dataset.id = x.id; b.lang = 'de'; b.onclick = () => { if (run.done) return; if (run.vs) return lock(x.id); if (x !== sol) b.className = 'no'; finish(x === sol, c.m === 'q' && x !== sol ? `Deine Antwort: ${x.n}` : ''); }; $('opts').append(b); }
}

// Zeitgenossen: Partner und falsche Antworten, mit genug Abstand, damit ungefähre Lebensdaten nichts verfälschen
function pair(p, c) {
  const rnd = dice(run.seed + run.i * 7919 + 13), mix = l => l.map(x => [rnd(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), safe = p.b < 1400 ? 60 : c.d === 2 ? 1 : 20, gone = P.filter(x => x !== p && -shared(x, p) >= safe && (x.b >= 1400 || -shared(x, p) >= 60)).sort((a, b) => shared(b, p) - shared(a, p));
  if (c.d === 0) { const yes = rnd() < .5, known = l => { const k = l.filter(x => x.e && x.i !== undefined); return k.length ? k : l; }; run.mate = mix(yes ? known(mates(p)) : known(gone).slice(0, 16))[0]; const a = [{ id: 'ja', n: 'Ja' }, { id: 'nein', n: 'Nein' }]; run.opts = a; run.sol = a[yes ? 0 : 1]; return; }
  const m = mates(p), few = [...m].sort((a, b) => shared(a, p) - shared(b, p)); run.mate = run.sol = c.d === 2 ? mix(few.slice(0, 6))[0] : mix(m)[0]; run.opts = mix([run.sol, ...mix(gone.slice(0, c.d === 2 ? 6 : 24)).slice(0, 3)]);
}
function lives(l) {
  l = [...l].sort((a, b) => a.b - b.b); const lo = Math.min(...l.map(p => p.b)), hi = Math.max(...l.map(p => p.d ?? 2026)), w = hi - lo || 1;
  return `<span class="lives">${l.map(p => `<i style="left:${(p.b - lo) / w * 100}%;width:${((p.d ?? 2026) - p.b) / w * 100}%"></i><small>${esc(p.n)}, ${esc(life(p))}</small>`).join('')}</span>`;
}

// ---- Reihenfolge: fünf Ereignisse mit dem Finger sortieren ----
function deal(p, c) {
  const rnd = dice(run.seed + run.i * 7919 + 29), mix = l => l.map(x => [rnd(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]), far = x => Math.abs(Line.pos(x.y) - Line.pos(p.y));
  let all = mix(pool({ ...c, m: 'r' }).filter(x => x !== p)); if (c.d === 2) all = all.sort((a, b) => far(a) - far(b)).slice(0, 9); let row;
  for (let gap = [140, 50, 0][c.d]; ; gap = gap > 8 ? gap / 2 : 0) { row = [p]; for (const x of all) if (row.length < 5 && row.every(y => y.y !== x.y && Math.abs(Line.pos(x.y) - Line.pos(y.y)) >= gap)) row.push(x); if (row.length === 5 || !gap) break; }
  const right = [...row].sort((a, b) => a.y - b.y); do row = mix(row); while (row.every((x, i) => x === right[i])); run.row = row; run.right = right; run.left = c.d < 2 ? 2 : 1;
  const box = $('sort'); box.className = ''; box.innerHTML = '';
  for (const x of row) { const b = document.createElement('button'); b.dataset.id = x.id; b.innerHTML = `${thumb(x)}<span>${esc(x.n)}<small></small></span><svg viewBox="0 0 24 24"><path d="M5 9h14M5 15h14"/></svg>`; if (x.t === undefined) b.querySelector('.th').textContent = x.n[0]; b.onclick = () => { if (run.done) info(x); }; box.append(b); }
  $('check').hidden = false;
}
{ // Ziehen: die anderen Karten machen Platz
  const box = $('sort'); let b = null, id = null, y0 = 0, from = 0, to = 0, step = 0, list = [];
  const place = () => list.forEach((e, i) => { if (e !== b) e.style.transform = i > from && i <= to ? `translateY(${-step}px)` : i < from && i >= to ? `translateY(${step}px)` : ''; });
  const drop = (a, z) => { const l = run.row; l.splice(z, 0, l.splice(a, 1)[0]); for (const x of l) box.append(box.querySelector(`[data-id="${x.id}"]`)); for (const e of box.children) e.classList.remove('ok'); };
  box.addEventListener('pointerdown', e => { const t = e.target.closest('button'); if (!t || b || !run || run.done) return; b = t; id = e.pointerId; list = [...box.children]; from = to = list.indexOf(b); y0 = e.clientY; step = list[1].offsetTop - list[0].offsetTop; b.setPointerCapture(id); b.classList.add('drag'); });
  box.addEventListener('pointermove', e => { if (!b || e.pointerId !== id) return; const dy = Math.max(-from * step - 14, Math.min((list.length - 1 - from) * step + 14, e.clientY - y0)), n = Math.max(0, Math.min(list.length - 1, from + Math.round(dy / step))); b.style.transform = `translateY(${dy}px) scale(1.03)`; if (n !== to) { to = n; place(); SND.tick?.(); } });
  const up = e => { if (!b || e.pointerId !== id) return; const c = b, y = c.getBoundingClientRect().top; b = null; box.classList.add('still'); for (const x of list) x.style.transform = ''; c.classList.remove('drag'); if (from !== to) drop(from, to); const d = y - c.getBoundingClientRect().top; void box.offsetHeight; box.classList.remove('still'); if (Math.abs(d) > 1) move(c, [{ transform: `translateY(${d}px)` }, { transform: 'none' }], 260); };
  box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up);
  box.addEventListener('keydown', e => { const k = { ArrowUp: -1, ArrowDown: 1 }[e.key], t = e.target.closest('button'); if (!k || !t || run.done) return; e.preventDefault(); const a = [...box.children].indexOf(t), z = a + k; if (z < 0 || z > 4) return; drop(a, z); t.focus(); });
}
$('check').onclick = () => {
  if (!run || run.done || run.c.m !== 'r') return; const { row, right } = run, hits = row.filter((x, i) => x === right[i]).length, kids = [...$('sort').children]; run.tries.push(hits);
  if (hits < 5 && --run.left > 0) { kids.forEach((e, i) => { e.classList.toggle('ok', row[i] === right[i]); if (row[i] !== right[i]) shake(e); }); SND.near(hits / 5); $('askSmall').textContent = hits ? `${hits} von 5 ${hits === 1 ? 'steht' : 'stehen'} schon richtig. Noch ein Versuch` : 'Noch steht nichts richtig. Ein Versuch bleibt'; move($('askSmall'), [{ opacity: 0 }, { opacity: 1 }], 300); return; }
  const old = new Map(kids.map(e => [e, e.getBoundingClientRect().top])), good = new Set(row.filter((x, i) => x === right[i]).map(x => x.id)); run.row = right; $('sort').className = 'done'; $('check').hidden = true; finish(hits === 5, hits < 5 ? `${hits} von 5 standen richtig` : '');
  for (const x of right) { const e = $('sort').querySelector(`[data-id="${x.id}"]`); e.className = good.has(x.id) ? 'ok' : 'no'; e.querySelector('small').textContent = about(x.y) + YEAR(x.y); $('sort').append(e); }
  for (const [e, y] of old) { const d = y - e.getBoundingClientRect().top; if (Math.abs(d) > 1) move(e, [{ transform: `translateY(${d}px)` }, { transform: 'none' }], 620); }
};

function finish(ok, extra) {
  const { p, c } = run, m = c.m; if (run.done) return; run.done = true;
  const gain = ok ? worth(p) + (run.hit ? 2 : 0) : 0; run.hit = false; run.won = (run.won || 0) + gain; save.coins.e += gain;
  run.res.push({ p, ok, t: run.tries.length }); if (ok) { earn(gain); SND.ok(); } else SND.no();
  if (run.day) { const D = save.day; D.res.push([ok, run.tries.length]); if (D.res.length === 5 && D.last !== run.day) { const gap = run.day - D.last - 1, kept = D.last && gap <= guards(); if (kept && gap) { save.shop.u += gap; run.kept = true; } D.streak = kept ? D.streak + 1 : 1; D.last = run.day; run.extra = 5 + Math.min(10, D.streak); save.coins.e += run.extra; run.won += run.extra; } D.won = run.won; }
  learn(p, ok && (m !== 'g' || run.tries.length <= 4 && !run.tips)); if (m === 'r' && ok) for (const x of run.row) if (x !== p) learn(x, true);
  for (const b of $('opts').children) if (b.dataset.id === run.sol.id) { b.className = 'ok'; if (ok) pulse(b); } else if (b.className === 'no') shake(b);
  $('opts').className = 'done'; if (!$('pic').hidden) (ok ? pulse : shake)($('pic').firstElementChild);
  if (m === 'w') $('askSmall').textContent = ok ? 'Gut geschätzt' : 'Das war das Jahr';
  if (m === 'g') { $('askSmall').textContent = ''; blur($('pic').firstElementChild, p, 0); $('tries').hidden = true; stage(false); $('play').classList.remove('hint'); }
  if (m === 'h') { L.pins.push(...near(run.year, 3).map(x => ({ y: x.y, text: x.n, col: G.c.mute, ink: G.c.bg }))); L.ask(); }
  if (m === 'e' && !$('askBig').textContent) { $('askBig').textContent = about(p.y) + YEAR(p.y); $('askBig').hidden = false; $('askSmall').textContent = ''; }
  $('guess').blur(); $('giveup').hidden = $('tip').hidden = $('typing').hidden = $('dialer').hidden = true; $('foot').hidden = $('msg').hidden = $('next').hidden = false; $('play').classList.add('done');
  if (m === 'r') $('askSmall').textContent = 'Von früh nach spät';
  if (m === 'q' && run.sol.i !== undefined) { $('pic').hidden = false; $('pic').innerHTML = ''; $('pic').append(shot(run.sol, run.sol.n)); $('opts').hidden = true; $('play').classList.remove('bare'); pop($('pic').firstElementChild); }
  if (m === 'z') { const n = shared(p, run.mate), t = n >= 0 ? `${n} gemeinsame ${n === 1 ? 'Jahr' : 'Jahre'}` : `${jahre(-n)} lagen dazwischen`; extra = c.d ? `${run.mate.n} und ${p.n}: ${t}` : ''; run.say = c.d ? run.sol.n : `${run.sol.n}, ${t}`; }
  const name = m === 'r' ? 'alle fünf' : m === 'z' ? run.say : m === 'q' ? run.sol.n : m === 'w' ? about(p.y) + YEAR(p.y) : p.n, sub = p.x || `${O[p.o].list}, ${terms(p)}`;
  $('msg').innerHTML = `<b class="${ok ? 'g' : 'r'}">${ok ? 'Richtig' : 'Leider nein'}${m === 'r' && !ok ? '' : `: ${esc(name)}`}${gain ? `<em aria-label="${word(gain)}">+${gain}<i class="coin"></i></em>` : ''}</b>${extra ? `<span>${esc(extra)}</span>` : ''}${m === 'z' ? lives([p, run.mate]) : m === 'r' ? '<span class="fact">Tippe auf ein Ereignis, um mehr zu erfahren</span>' : `<span class="fact">${esc(sub)}${p.b !== undefined ? ` (${esc(life(p))})` : ''}</span>`}`;
  rise([$('msg'), $('next')], 60, 16); $('next').textContent = run.i + 1 < run.q.length ? 'Weiter' : 'Ergebnis ansehen'; $('bar').firstElementChild.style.width = (run.i + 1) / run.q.length * 100 + '%';
}
// Was geschah ungefähr zur selben Zeit?
const near = (y, n) => E.filter(x => Math.abs(Line.pos(x.y) - Line.pos(y)) < 190 && x.y !== y).sort((a, b) => Math.abs(a.y - y) - Math.abs(b.y - y)).slice(0, n);
function next() { clearTimeout(auto); if (!run?.done || run.vs || run.done === 'gone') return; run.done = 'gone';
  if (++run.i >= run.q.length) return end(); const r = run;
  const out = [$('ask'), $('pic'), $('order'), $('opts'), $('foot')].filter(e => !e.hidden).map(e => move(e, [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${e.id === 'pic' ? -70 : 0}px)` }], 160, { easing: 'ease-in', fill: 'both' }));
  Promise.all(out.map(a => a.done)).then(() => { out.forEach(a => a.cancel()); if (run === r) question(); });
}

// Jahr schätzen
const warmth = (y, z) => 1 - Math.min(1, Math.abs(Line.pos(y) - Line.pos(z)) / 2600) ** .5;
function fix() {
  if (!run || run.done || run.c.m !== 'w') return; const { p, c } = run, y = L.val, off = Math.abs(y - p.y) - (y < 0 !== p.y < 0 ? 1 : 0), ok = off <= slack(p, c.d);
  L.v = 0; if (run.tries.includes(y)) { $('askSmall').textContent = `${YEAR(y)} hattest du schon`; return shake($('year')); } run.tries.push(y); const col = ok ? G.c.ok : heat(Math.min(.55, warmth(y, p.y)));
  if (!ok && --run.left > 0) { L.pins.push({ y, text: `${YEAR(y)} ${y < p.y ? '→' : '←'}`, col, ink: '#1c1204' }); L.ask(); const t = warmth(y, p.y); SND.near(t); shake($('year')); $('askSmall').textContent = `${y < p.y ? 'Zu früh, es war später' : 'Zu spät, es war früher'}. Noch ${run.left === 1 ? 'ein Versuch' : 'zwei Versuche'}`; move($('askSmall'), [{ opacity: 0 }, { opacity: 1 }], 300); return; }
  L.live = false; if (off) L.pins.push({ y, text: `Du: ${YEAR(y)}`, col: ok ? G.c.mute : heat(Math.min(.55, warmth(y, p.y))), ink: ok ? G.c.bg : '#1c1204' }); L.pins.unshift({ y: p.y, text: YEAR(p.y), col: ok ? G.c.ok : G.c.sun, ink: ok ? G.c.bg : '#2b2000', main: 1 }); L.go(p.y, 1000);
  run.hit = ok && !off; finish(ok, off ? `Du lagst ${jahre(off)} daneben` : 'Volltreffer, genau das richtige Jahr');
}
$('dialer').addEventListener('pointerdown', () => L.halt()); $('fix').onclick = fix; for (const b of document.querySelectorAll('#dialer [data-n]')) { let t = 0; const go = () => L.step(+b.dataset.n), stop = () => { clearTimeout(t); clearInterval(t); t = 0; }; b.onclick = e => { if (e.detail === 0) go(); };
  b.onpointerdown = () => { go(); stop(); t = setTimeout(() => { t = setInterval(go, 90); }, 400); }; b.onpointerup = b.onpointerleave = b.onpointercancel = stop; }

// Tippen: Personen, Herrscher, Geheime Person
$('form').onsubmit = e => {
  e.preventDefault(); if (!run || run.done) return; const { p, c } = run, text = $('guess').value; if (!text.trim()) return;
  if (c.m === 'g') { const hit = read(text, P, names) || suggest(text).slice(0, 1); if (hit[0]) guess(hit[0]); else { $('askSmall').textContent = 'Diese Person kenne ich nicht. Prüfe die Schreibweise.'; $('guess').select(); } return; }
  const list = c.m === 'h' ? H.filter(x => x.o === p.o) : P, ok = (read(text, list, names) || []).includes(run.sol); finish(ok, ok ? '' : `Deine Antwort: ${text.trim()}`);
};
function suggest(text) {
  const q = norm(text); if (!q) return []; const used = new Set(run.tries.map(t => t.id)), rank = p => Math.min(...names(p).map((k, i) => k.startsWith(q) ? (i ? 1 : 0) : q.length > 2 && k.includes(q) ? 2 : 9));
  return P.filter(p => !used.has(p.id) && rank(p) < 9).sort((a, b) => rank(a) - rank(b) || a.n.localeCompare(b.n, 'de')).slice(0, 7);
}
$('guess').oninput = () => {
  if (run?.c.m !== 'g') return; $('sugg').innerHTML = ''; $('sugg').scrollLeft = 0;
  for (const p of suggest($('guess').value)) { const b = document.createElement('button'); b.type = 'button'; b.textContent = p.n; b.onclick = () => guess(p); $('sugg').append(b); }
  if (!$('sugg').dataset.on) rise($('sugg').children, 30, 10); $('sugg').dataset.on = $('sugg').children.length ? 1 : '';
};
// ---- Coins und Tipps ----
const purse = (rest = 0) => { $('purse').lastElementChild.textContent = coins() - rest; };
// Jede Münze fliegt einzeln, der Zähler steigt beim Landen
function earn(n) {
  const to = $('purse').getBoundingClientRect(), x = to.left + 18, y = to.top + to.height / 2; const p = run.p; if (CALM) { SND.coin(); return purse(); }
  for (let i = 0; i < n; i++) { const b = document.createElement('i'), X = innerWidth / 2 + (i - (n - 1) / 2) * 34; b.className = 'bit coin'; b.style.cssText = `left:${X - 14}px;top:${innerHeight * .55}px;width:28px;height:28px`; document.body.append(b);
  b.animate([{ transform: 'scale(0) rotateY(0)' }, { transform: 'translateY(-50px) scale(1.4) rotateY(360deg)', offset: .4, easing: 'ease-in' }, { transform: `translate(${x - X}px,${y - innerHeight * .55 - 14}px) scale(.6) rotateY(720deg)` }], { duration: 800, delay: i * 90, fill: 'backwards', easing: 'ease-out' }).onfinish = () => { b.remove(); if (run?.p === p) purse(n - 1 - i); else purse(); pulse($('purse')); SND.coin(); }; }
}
const JOB = { po: 'Politik und Macht', wi: 'Wissenschaft', ku: 'Kunst, Musik und Film', en: 'Entdeckung und Technik', sp: 'Sport', de: 'Denken und Glauben' };
const TIPS = ['Bereich', 'Lebenszeit', 'Buchstabe'];
function tipText() { if (!run || run.c.m !== 'g') return; const t = TIPS[run.tips]; $('tip').hidden = !t || !!run.done; $('tipName').textContent = `Tipp: ${t}`; $('tip').classList.toggle('poor', coins() < TIP); }
$('tip').onclick = () => {
  if (!run || run.done) return; const { p } = run, miss = TIP - coins();
  if (miss > 0) { shake($('tip')); $('askSmall').textContent = `Dir ${miss === 1 ? 'fehlt noch 1 Coin' : `fehlen noch ${miss} Coins`}. Richtige Antworten bringen neue.`; return; }
  const e = document.createElement('div'); e.textContent = [JOB[p.g], life(p), `Beginnt mit ${p.n[0]}`][run.tips];
  save.coins.s += TIP; run.tips++; store(); purse(); pulse($('purse')); $('tips').append(e); pop(e); SND.tip(); tipText();
};
// 0 = weit weg (rot), 1 = fast dieselbe Zeit (grün)
const heat = t => { const s = [[224, 90, 74], [238, 130, 60], [250, 205, 60], [160, 210, 85], [90, 195, 105]], x = Math.max(0, Math.min(.999, t)) * 4, i = x | 0; return `rgb(${s[i].map((v, j) => Math.round(v + (s[i + 1][j] - v) * (x - i))).join()})`; };
function guess(g) {
  const { p, c } = run; if (run.done) return; $('guess').value = ''; $('sugg').innerHTML = '';
  if (run.tries.some(t => t.id === g.id)) { $('askSmall').textContent = `${g.n} hattest du schon`; return; }
  const win = g === p, gap = p.b - g.b, off = Math.abs(gap), t = warmth(g.b, p.b); run.tries.push({ id: g.id }); $('guess').blur(); const n = run.tries.length;
  if (win) return finish(true, n === 1 ? 'Beim ersten Versuch' : `Nach ${n} Versuchen`);
  const col = heat(t), d = document.createElement('div');
  $('askSmall').textContent = !gap ? 'Im selben Jahr geboren!' : off <= 15 ? 'Fast genau dieselbe Zeit' : off <= 60 ? 'Fast dieselbe Zeit' : off <= 250 ? 'Es wird wärmer' : 'Eine ganz andere Zeit';
  d.innerHTML = `<i style="background:${col}"></i>${esc(g.n)}${c.d < 2 ? `<span>${gap ? jahre(off) + (c.d === 0 ? gap > 0 ? ' später' : ' früher' : '') : 'gleiches Jahr'}</span>` : ''}${g.g === p.g ? '<u>gleicher Bereich</u>' : ''}`;
  $('tries').prepend(d); $('tries').scrollLeft = 0; pop(d); SND.near(t); blur($('pic').firstElementChild, p, FINE[Math.min(n, FINE.length - 1)]); shake($('pic').firstElementChild);
  if ($('playStage').hidden) { $('play').classList.add('hint'); stage(true); L.set({}); L.x = Line.pos(g.b); }
  L.pins.unshift({ y: g.b, text: `${g.n}${c.d === 0 && gap ? gap > 0 ? ' →' : ' ←' : ''}`, col, ink: '#1c1204' }); L.go(g.b, 800);
}
$('giveup').onclick = () => finish(false);

// ---- Ergebnis ----
function end() {
  const r = run, n = r.res.length; // Bonus nur für ganze Runden, nicht beim Fehlerüben
  if (!r.day && !r.ms && !r.drill && !r.extra && n === r.q.length && r.res.every(x => x.ok) && clean(n)) { r.extra = clean(n); r.won = (r.won || 0) + r.extra; save.coins.e += r.extra; store(); }
  screen('end', result);
}
function result() {
  G.mount($('endStage'), true, .84); G.onTap = id => info(BY.get(id));
  const { res, c, ms, day } = run, ok = res.filter(r => r.ok).length, bad = res.filter(r => !r.ok), q = ok / res.length;
  const t0 = performance.now(), count = t => { const u = CALM ? 1 : Math.min(1, Math.max(0, t - t0) / 900); $('score').textContent = `${Math.round(ok * (1 - (1 - u) ** 3))} von ${res.length}`; if (u < 1) requestAnimationFrame(count); }; count(t0);
  const arc = $('ring').lastElementChild; arc.style.opacity = q ? 1 : 0; arc.style.strokeDasharray = `${q * 100} 200`; move(arc, [{ strokeDasharray: '0 200' }, { strokeDasharray: `${q * 100} 200` }], 1200, { delay: 150 });
  const avg = res.filter(r => r.ok).reduce((a, r) => a + r.t, 0) / (ok || 1);
  $('scoreText').textContent = day ? `Tagesrätsel geschafft, ${save.day.streak} ${save.day.streak === 1 ? 'Tag' : 'Tage'} in Folge${run.kept ? '. Dein Serien-Schutz hat die Serie gerettet' : ''}` : c.m === 'g' && ok && !ms ? `im Schnitt ${avg.toLocaleString('de', { maximumFractionDigits: 1 })} Versuche pro Person` : q === 1 ? 'Alles richtig' : q >= .7 ? 'Starke Runde' : q >= .4 ? 'Die Fehler unten kannst du direkt üben' : 'Das wird mit jeder Runde mehr';
  $('gain').hidden = !run.won; $('gain').innerHTML = `<i class="coin"></i>+${run.won}${run.extra ? `<small>davon ${run.extra} ${day ? 'fürs Tagesrätsel' : 'ohne Fehler'}</small>` : ''}`;
  if (run.won) { pop($('gain'), { delay: 700 }); if (run.extra) setTimeout(SND.coin, 750); }
  const order = [...bad, ...res.filter(r => r.ok)]; $('list').innerHTML = order.map(({ p, ok }) => `<li>${thumb(p)}<div>${esc(p.n)}<small>${esc(when(p))}</small></div><span style="color:var(--${ok ? 'ok' : 'no'})">${ok ? 'Richtig' : 'Falsch'}</span></li>`).join(''); $('list').scrollTop = 0; [...$('list').children].forEach((li, i) => li.onclick = () => info(order[i].p));
  $('retry').hidden = !bad.length; $('retry').textContent = bad.length === 1 ? 'Fehler üben' : `${bad.length} Fehler üben`; $('retry').onclick = () => ms ? start(bad.map(r => r.p), bad.map(r => ms[res.indexOf(r)])) : start(shuffle(bad.map(r => r.p)));
  $('again').hidden = !!ms; $('back').textContent = 'Zur Auswahl';
  G.show(res.map(r => medal(r.p, r.ok ? G.c.ok : G.c.no))); G.spin = true; look(c.r);
  SND.end(q); pop($('endStage')); rise([$('sum'), ...[...$('list').children].slice(0, 9), $('acts')], 50, 24, 120); if (q >= .7) setTimeout(() => confetti(), 350);
}

// ---- Shop: antippen probiert aus, erst der Knopf kauft ----
const SHOP = {
  s: [['klassisch', 'Klassisch', 0], ['minze', 'Minze', 40], ['beere', 'Beere', 60], ['lavendel', 'Lavendel', 80], ['papier', 'Papier', 120], ['edel', 'Edel', 150], ['himmel', 'Himmel', 200], ['koralle', 'Koralle', 250], ['wald', 'Wald', 350], ['neon', 'Neon', 500], ['galaxie', 'Galaxie', 700], ['aurora', 'Aurora', 1000]],
  g: [['klassisch', 'Klassisch', 0], ['nacht', 'Nacht', 50], ['papyrus', 'Papyrus', 70], ['schiefer', 'Schiefer', 90], ['bronze', 'Bronze', 90], ['marmor', 'Marmor', 130], ['jade', 'Jade', 200], ['lapis', 'Lapislazuli', 300], ['bernstein', 'Bernstein', 400], ['gold', 'Gold', 600], ['sonnenuhr', 'Sonnenuhr', 800], ['zeitportal', 'Zeitportal', 1000]],
  k: [['punkte', 'Punkte', 0], ['sterne', 'Sterne', 30], ['herzen', 'Herzen', 40], ['schnee', 'Schnee', 50], ['koepfe', 'Köpfe', 70], ['feuerwerk', 'Feuerwerk', 100], ['blasen', 'Blasen', 150], ['laub', 'Laub', 200], ['muenzen', 'Münzregen', 300], ['ballons', 'Ballons', 450], ['kometen', 'Kometen', 650], ['supernova', 'Supernova', 1000]] };
const GUARD = 40, MAXG = 2, LANDS = '<path d="M9 13c6 6 20 6 26 0M9 13v5c6 6 20 6 26 0v-5M9 26c6 6 20 6 26 0M9 26v5c6 6 20 6 26 0v-5"/>';
const PIC = { s: id => `<i class="sw st" data-style="${id}"></i>`, g: id => `<svg class="sw gl" data-globe="${id}" viewBox="0 0 44 44">${LANDS}</svg>`, k: id => `<svg class="sw ko" viewBox="0 0 24 24">${SHAPE[id]}</svg>` };
let sel = null; // gerade ausprobiert: [Kategorie, id]
const owned = (t, id) => SHOP[t].find(x => x[0] === id)[2] === 0 || save.shop.own.includes(t + ':' + id);
const look2 = () => ({ ...save.shop.use, ...(sel ? { [sel[0]]: sel[1] } : {}) });
const lack = n => `Dir ${n === 1 ? 'fehlt noch 1 Coin' : `fehlen noch ${n} Coins`}`;
$('coins').onclick = () => { sel = null; $('goods').dataset.t = ''; screen('shop', () => { G.mount($('shopStage'), true); globeShow(); G.spin = true; G.go(4); G.onTap = null; shop(); pop($('shopStage'), { easing: GLIDE }); rise([$('shop').querySelector('header'), $('tabs'), ...$('goods').children, $('buy')], 40); }); };
$('shopBack').onclick = () => { sel = null; dress(); goHome(); };
const globeShow = () => G.show(crowd('w'));
function shop() {
  choose('tabs', [['s', 'Stil'], ['g', 'Band'], ['k', 'Konfetti'], ['x', 'Serie']], 'tab', () => { const had = sel; sel = null; if (had) fade(() => { dress(); globeShow(); shop(); }); else shop(); rise($('goods').children, 35, 14); });
  const t = cfg().tab, use = save.shop.use, box = $('goods'), buy = $('buy'); $('shopPurse').lastElementChild.textContent = coins();
  const cost = (n, word) => { const miss = n - coins(); buy.className = 'big' + (miss > 0 ? ' off' : ''); buy.innerHTML = miss > 0 ? lack(miss) : `${word}<i class="coin"></i>${n.toLocaleString('de')}`; };
  if (t === 'x') {
    const n = guards();
    box.innerHTML = `<div id="guard"><svg viewBox="0 0 24 24"><path d="M12 2.500l8 3v6c0 5-3.400 8.400-8 10-4.600-1.600-8-5-8-10v-6z"/><path d="M8.500 12l2.500 2.500 4.500-5" style="fill:none"/></svg><b>Serien-Schutz</b><p>Verpasst du ein Tagesrätsel, bleibt deine Serie trotzdem erhalten. Ein Schutz gilt für einen Tag und wird von selbst benutzt.</p><p>Du hast ${n} von ${MAXG}.</p></div>`;
    if (n >= MAXG) { buy.className = 'big off'; buy.textContent = 'Mehr als zwei gehen nicht'; } else cost(GUARD, 'Kaufen'); return;
  }
  const cur = sel ? sel[1] : use[t];
  if (box.dataset.t !== t || !box.querySelector('button')) { box.dataset.t = t; box.innerHTML = SHOP[t].map(([id, n]) => `<button data-id="${id}">${PIC[t](id)}${n}<small></small></button>`).join('');
    for (const b of box.children) b.onclick = () => pick(t, b.dataset.id);
    const on = box.querySelector(`[data-id="${cur}"]`); box.scrollTop = Math.max(0, on.offsetTop - box.offsetTop - 20); }
  SHOP[t].forEach(([id, , n], i) => { const b = box.children[i]; b.setAttribute('aria-pressed', id === cur); b.lastElementChild.innerHTML = use[t] === id ? 'Aktiv' : owned(t, id) ? 'Gehört dir' : `<i class="coin"></i>${n.toLocaleString('de')}`; });
  if (sel) cost(SHOP[t].find(x => x[0] === cur)[2], 'Kaufen'); else { buy.className = 'big off'; buy.textContent = 'Aktiv'; }
}
function pick(t, id) {
  if (owned(t, id)) { sel = null; save.shop.use = { ...save.shop.use, [t]: id, t: NOW() }; store(); } else sel = [t, id];
  if (t === 'k') { shop(); confetti(id); } else fade(() => { dress(look2()); globeShow(); shop(); });
  SND.tip();
}
$('buy').onclick = () => {
  const t = cfg().tab, n = t === 'x' ? GUARD : sel && SHOP[t].find(x => x[0] === sel[1])[2]; if (!n || t === 'x' && guards() >= MAXG) return;
  if (coins() < n) { shake($('buy')); SND.near(0); return; }
  save.coins.s += n;
  if (t === 'x') save.shop.b++; else { save.shop.own = [...save.shop.own, sel.join(':')]; save.shop.use = { ...save.shop.use, [t]: sel[1], t: NOW() }; sel = null; }
  store(); shop(); pulse($('shopPurse')); pop(t === 'x' ? $('guard').firstElementChild : $('goods').querySelector('[aria-pressed=true] .sw')); SND.buy(); confetti();
};

// ---- Album: alles, was man schon richtig hatte ----
const got = p => 'pgwehrzq'.split('').some(m => save.know[m + ':' + p.id] > 0), born = p => p.by ? BY.get(p.by).b : p.o ? p.r[0][0] : p.y ?? p.b;
const sure = p => 'pgwehrzq'.split('').some(m => save.know[m + ':' + p.id] > 0 && level(m + ':' + p.id) >= 3); // Goldrahmen: an drei verschiedenen Tagen gekonnt
const ids = t => () => t.split(' ').map(i => BY.get(i)).filter(Boolean), office = o => () => H.filter(p => p.o === o);
const SETS = [['kanzler', 'Alle Bundeskanzler', office('kanzler')], ['mauer', 'Deutsche Teilung', ids('e-luftbruecke e-grundgesetz e-mauerbau e-kniefall e-mauerfall e-einheit adenauer brandt')], ['weltall', 'Griff nach den Sternen', ids('kopernikus galilei kepler hawking gagarin tereschkowa armstrong e-sputnik e-mond e-schwarzesloch')], ['maler', 'Große Künstler', ids('leonardo michelangelo raffael duerer rembrandt merian vangogh picasso kahlo')],
  ['musik', 'Musik', ids('bach mozart beethoven wagner clara piaf elvis lennon bowie jackson madonna swift')], ['dichter', 'Dichter und Erzähler', ids('homer dante shakespeare goethe schiller austen heine grimm kafka rowling')], ['denker', 'Denker', ids('buddha konfuzius sokrates platon aristoteles descartes voltaire kant hegel marx nietzsche')], ['sport', 'Sport', () => P.filter(p => p.g === 'sp')],
  ['usa', 'Präsidenten der USA', office('usa')], ['rom', 'Römische Kaiser', office('rom')], ['preussen', 'Könige von Preußen', office('preussen')], ['antike', 'Köpfe der Antike', () => P.filter(p => p.b < 400)], ['entdecker', 'Entdecker und Erfinder', () => P.filter(p => p.g === 'en')], ['wissen', 'Wissenschaft', () => P.filter(p => p.g === 'wi')], ['frauen', 'Frauen der Geschichte', () => P.filter(p => p.s === 'w')],
  ['kriege', 'Kriege und Schlachten', () => E.filter(p => p.k === 'k')], ['schritte', 'Große Entdeckungen', () => E.filter(p => p.k === 'e')], ['zitate', 'Alle Zitate', () => Q]].map(([id, n, f]) => ({ id, n, get list() { return this.l ??= f(); }, get pay() { return Math.max(15, Math.round(this.list.length * 2.5 / 5) * 5); } }));
const paid = s => save.know['s:' + s.id] > 0, ready = s => !paid(s) && s.list.every(got);
let set = null; // geöffnetes Set
const tile = p => { const b = document.createElement('button'), ok = got(p); b.className = ok ? sure(p) ? 'gold' : '' : 'shut'; b.innerHTML = ok ? `${thumb(p)}<span>${esc(p.n)}</span>` : '<i class="th txt">?</i><span>Noch geheim</span>'; b.onclick = ok ? () => info(p) : () => shake(b); return b; };
function album(first) {
  const t = cfg().al, box = $('cards'), l = t === 's' ? [] : [...{ p: P, e: E, h: H, q: Q }[t]].sort((a, b) => born(a) - born(b)); if (t !== 's') set = null;
  choose('atabs', [['s', 'Sets'], ['p', 'Personen'], ['e', 'Ereignisse'], ['h', 'Herrscher'], ['q', 'Zitate']], 'al', () => { set = null; album(); });
  { const on = $('atabs').querySelector('[aria-pressed=true]'); $('atabs').scrollTo({ left: on.offsetLeft - ($('atabs').clientWidth - on.offsetWidth) / 2, behavior: first || CALM ? 'auto' : 'smooth' }); }
  box.innerHTML = ''; $('album').querySelector('h2').textContent = set ? set.n : 'Album'; $('atabs').hidden = !!set;
  const grid = l => { const sec = document.createElement('div'); sec.className = 'grid'; for (const p of l) sec.append(tile(p)); return sec; };
  if (set) { const l = [...set.list].sort((a, b) => born(a) - born(b)); $('albumNum').textContent = `${l.filter(got).length} von ${l.length}`; box.append(grid(l)); }
  else if (t === 's') { $('albumNum').textContent = `${SETS.filter(paid).length} von ${SETS.length}`; for (const s of SETS) box.append(row(s)); }
  else { $('albumNum').textContent = `${l.filter(got).length} von ${l.length}`; const tip = document.createElement('p'); tip.className = 'tip'; tip.textContent = 'Einen Goldrahmen bekommt, was du an drei verschiedenen Tagen gewusst hast.'; box.append(tip);
    let era = ''; const by = new Map(); for (const p of l) { const y = born(p), e = Line.ERA.find(x => y >= x[1] && y < x[2])[0]; by.set(e, [...by.get(e) || [], p]); } for (const [e, x] of by) { const h = document.createElement('h3'); h.textContent = era = e; box.append(h, grid(x)); } }
  box.scrollTop = 0; if (!first) move(box, [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], 380);
}
function row(s) {
  const d = document.createElement('div'), l = s.list, n = l.filter(got).length, pics = [...l.filter(p => got(p) && p.t !== undefined), ...l.filter(p => !got(p))].slice(0, 3); d.className = 'set' + (paid(s) ? ' paid' : '');
  d.innerHTML = `<button class="open"><span class="fan">${pics.map(p => got(p) ? thumb(p) : '<i class="th txt">?</i>').join('')}</span><span><b>${esc(s.n)}</b><small>${n} von ${l.length}${paid(s) ? ', geschafft' : `, Belohnung ${s.pay} Coins`}</small><u><i style="width:${n / l.length * 100}%"></i></u></span></button>`;
  d.firstChild.onclick = () => { set = s; album(); };
  if (ready(s)) { const b = document.createElement('button'); b.className = 'big'; b.innerHTML = `<i class="coin"></i>${s.pay} Coins abholen`; b.onclick = () => { if (!ready(s)) return; save.know['s:' + s.id] = NOW(); save.coins.e += s.pay; store(); SND.end(1); confetti(); album(true); }; d.append(b); }
  return d;
}
$('cup').onclick = () => screen('album', () => { set = null; if (SETS.some(ready)) cfg().al = 's'; album(true); rise([$('album').querySelector('header'), $('atabs'), $('cards')], 50); }); $('albumBack').onclick = () => { if (set) { set = null; album(); } else goHome(); };
function info(p) { part('facts'); $('shTitle').textContent = p.n; $('shSub').textContent = when(p); $('infoPic').innerHTML = ''; $('infoPic').hidden = p.i === undefined; if (p.i !== undefined) $('infoPic').append(shot(p, p.n)); $('infoText').textContent = p.x || ''; $('infoText').hidden = !p.x; sheet(); }
$('infoClose').onclick = $('credClose').onclick = $('calClose').onclick = () => shut();
$('credOpen').onclick = async () => { part('cred'); $('shTitle').textContent = 'Bildnachweise'; $('shSub').textContent = 'Daten abgeglichen mit der deutschen Wikipedia. Bilder aus Wikimedia Commons, zugeschnitten und verkleinert'; const box = $('credList'); if (box.children.length) return;
  try { const l = await (await fetch('cred.json' + VER)).json(); for (const [n, a, li, u] of l) { const d = document.createElement('p'), k = document.createElement('a'); k.href = u; k.target = '_blank'; k.rel = 'noopener'; k.textContent = n; d.append(k, ` ${a ? a + ', ' : ''}${li}`); box.append(d); } } catch { box.textContent = 'Die Liste konnte nicht geladen werden.'; } };

$('start').onclick = () => start(); $('again').onclick = () => start(); $('next').onclick = next; $('back').onclick = () => run?.vs ? palScreen() : goHome();
$('quit').onclick = () => { if (run.vs) return give(); clearTimeout(auto); if (run.res.length && !run.day) end(); else goHome(); };
addEventListener('keydown', e => { if (!run || $('play').hidden || !$('sheet').hidden) return; if (e.key === 'Enter' && run.done && e.target.id !== 'next') { e.preventDefault(); next(); } else if (e.key === 'Enter' && !run.done && run.c.m === 'w' && e.target.tagName !== 'BUTTON') { e.preventDefault(); fix(); } else if (/^[1-4]$/.test(e.key) && !run.typed) $('opts').children[e.key - 1]?.click(); });

// ---- Freunde und Battles: laufen über einen kleinen Server (server/worker.js) ----
const API = /^localhost$/.test(location.hostname) ? 'ws://localhost:8787/api' : 'wss://historicle.4jdhs57rrk.workers.dev/api';
const DUEL = [...'pwhezq']; // diese Spielarten gibt es im Battle
const WEB = top === self, catName = m => m === 'x' ? 'Gemischt' : m === 'v' ? 'Battles' : m === 'a' ? 'Gesamt' : MODE.find(x => x[0] === m)[1];
ICON.v = '<path d="M13 2L5 13.500h6L10 22l8.500-12h-6z"/>'; ICON.x = '<path d="M3 7h4l9 10h5M3 17h4l3-3.300M13 10.300L16 7h5M18.500 4.500L21 7l-2.500 2.500M18.500 14.500L21 17l-2.500 2.500"/>'; ICON.a = '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5.500H3.800C3.800 9 5 11 7.500 11.200M17 5.500h3.200C20.200 9 19 11 16.500 11.200M12 14v5M8 20h8"/>';
const svg = m => `<svg class="ico" viewBox="0 0 24 24">${ICON[m]}</svg>`;
let sock = null, online = false, club = null, joining = '', sentData = '', beat = 0, lastPong = 0, redo = 0, tries = 0, shareT = 0, board = 'a', foe = null, call = null;
const mine = () => { const d = Object.fromEntries(MODE.map(m => [m[0], 0])); for (const k in save.know) if (save.know[k] > 0 && k[0] in d) d[k[0]]++; return d; };
const send = m => { if (sock?.readyState === 1 && online) { sock.send(JSON.stringify(m)); return true; } return false; };
function connect() {
  clearTimeout(redo); if (!WEB || !save.pal && !joining || sock && sock.readyState < 2) return;
  const w = sock = new WebSocket(API); let opened = false;
  w.onopen = () => { opened = true; tries = 0; lastPong = Date.now(); sentData = JSON.stringify(mine());
    if (!save.pal) { save.pal = { token: [...crypto.getRandomValues(new Uint8Array(24))].map(b => b.toString(16).padStart(2, '0')).join(''), name: joining, got: [], on: 0 }; }
    w.send(JSON.stringify({ op: save.pal.on ? 'hello' : 'join', token: save.pal.token, name: save.pal.name, data: mine() }));
    clearInterval(beat); beat = setInterval(() => { if (Date.now() - lastPong > 32e3) return w.close(); if (w.readyState === 1) w.send('ping'); }, 12e3); };
  w.onmessage = e => { if (w !== sock) return; lastPong = Date.now(); if (e.data === 'pong') return; let m; try { m = JSON.parse(e.data); } catch { return; } heard(m); };
  w.onclose = () => { if (w !== sock) return; sock = null; online = false; clearInterval(beat); if (joining && !opened) { joining = ''; say('Der Server für Freunde ist gerade nicht erreichbar. Versuch es später noch einmal.', true); }
    net(); if (save.pal && !document.hidden) redo = setTimeout(connect, Math.min(30e3, 1000 * 2 ** tries++)); };
}
function hang() { const w = sock; sock = null; online = false; clearInterval(beat); clearTimeout(redo); w?.close(); }
document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (sock?.readyState === 1 && Date.now() - lastPong > 20e3) hang(); tries = 0; connect(); });
addEventListener('online', () => { tries = 0; connect(); });
function share() { clearTimeout(shareT); shareT = setTimeout(() => { const d = JSON.stringify(mine()); if (d !== sentData && send({ op: 'me', data: JSON.parse(d) })) sentData = d; }, 1500); }
const say = (t, bad) => { $('palMsg').textContent = t; $('palMsg').className = bad ? 'r' : ''; if (t && shown === 'pals') pop($('palMsg')); };
const net = () => { $('net').textContent = !WEB || !save.pal || online ? '' : 'Verbinde …'; };

const HEAR = {
  state(m) { online = true; const asks = club?.asks.length || 0, was = club?.friends.map(f => f.code), add = was && m.friends.find(f => !was.includes(f.code)); club = m; if (add) { if (shown === 'pals') say(`${add.name} ist jetzt dein Freund.`); else toast(`${add.name} ist jetzt dein Freund`); } if (save.pal && (!save.pal.on || save.pal.name !== m.name)) { save.pal.on = 1; save.pal.name = m.name; store(); } joining = ''; if (m.asks.length > asks) SND.tip(); if (shown === 'pals') friends(); badge(); },
  gone() { if (!save.pal) return; save.pal.on = 0; hang(); connect(); }, // der Server kennt uns nicht mehr: neu anmelden
  bye() { hang(); save.pal = null; club = null; store(); badge(); if (shown === 'pals') friends(); say('Du bist abgemeldet.'); },
  asked(m) { $('addCode').value = ''; if (!m.ok) say('Anfrage verschickt.'); SND.ok(); },
  err(m) { if (m.op === 'join') { joining = ''; if (save.pal && !save.pal.on) save.pal = null; hang(); friends(); }
    if (m.op === 'invite') { ring(null); toast(m.text); } else { say(m.text, true); if (m.op === 'ask') { shake($('addForm')); SND.near(0); } } },
  prize(m) { const P = save.pal; if (!P.got.includes(m.id)) { P.got = [...P.got, m.id].slice(-30); save.coins.e += m.n; store(); if (shown === 'home') $('coins').lastElementChild.textContent = coins(); } send({ op: 'got', id: m.id }); },
  invite(m) { SND.buy(); ring({ id: m.id, kind: 'in', text: `${m.from.name} fordert dich heraus`, sub: rules(m), yes: 'Annehmen' }); },
  wait(m) { ring({ id: m.id, kind: 'out', text: `Warte auf ${m.foe.name} …`, sub: m.live ? 'Die Einladung ist angekommen' : 'Gerade nicht in Historicle. Die Einladung gilt 5 Minuten', yes: m.live && !m.back ? '' : 'Bescheid sagen' }); },
  off(m) { if (run?.vs?.id === m.id) { run.vs.over = true; palScreen(); } if (call?.id === m.id) ring(null); const n = m.foe || 'Dein Freund'; if (m.why !== 'self') toast(m.why === 'late' ? 'Die Einladung ist abgelaufen' : m.why === 'busy' ? `${n} spielt gerade` : call?.kind === 'in' ? 'Einladung zurückgezogen' : `${n} kann gerade nicht`); },
  start(m) { begin(m); }, q(m) { quest(m); }, pick(m) { if (run?.vs?.id === m.id && run.i === m.i) { $('vsFoe').className = 'locked'; pulse($('vsFoe')); if (run.done && !run.vs.shown) $('askSmall').textContent = run.small; } },
  open(m) { judge(m); }, done(m) { finale(m); } };
const heard = m => HEAR[m.t]?.(m);
const rules = m => `${catName(m.m)}, ${m.rule === 't' ? 'wer schneller ist' : 'wer mehr weiß'}`;
const badge = () => { $('friends').lastElementChild.hidden = !club?.asks.length; };

// Karte oben: Einladung, Warten oder kurzer Hinweis
let toastT = 0;
function ring(c) {
  clearTimeout(toastT); const old = call; call = c; if (!c) { if (!$('call').hidden) move($('call'), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(-60px)' }], 220, { easing: 'ease-in' }).done.then(() => { if (!call) $('call').hidden = true; }); return; }
  $('call').hidden = false; $('call').className = c.kind; $('callText').textContent = c.text; $('callSub').textContent = c.sub || ''; $('callSub').hidden = !c.sub; $('callYes').hidden = !c.yes; $('callYes').textContent = c.yes || ''; $('callNo').hidden = c.kind === 'note';
  $('callNo').setAttribute('aria-label', c.kind === 'in' ? 'Ablehnen' : 'Abbrechen'); if (old?.id !== c.id || !c.id) move($('call'), [{ opacity: 0, transform: 'translateY(-90px) scale(.92)' }, { opacity: 1, transform: 'none' }], 560, { easing: SPRING });
}
function toast(text) { const keep = call?.kind === 'in' || call?.kind === 'out'; if (keep) return; ring({ kind: 'note', text }); toastT = setTimeout(() => { if (call?.kind === 'note') ring(null); }, 2800); }
$('callNo').onclick = () => { if (!call) return; send({ op: 'leave', id: call.id }); ring(null); };
$('callYes').onclick = () => { if (!call) return; if (call.kind === 'in') { if (!send({ op: 'accept', id: call.id })) toast('Gerade keine Verbindung'); else $('callYes').hidden = true; } else tellFriend('Ich fordere dich in Historicle heraus! Öffne die App, dann geht es los:'); };
async function tellFriend(text, link = 'https://4jdhs57rrk-source.github.io/historicle/') {
  if (navigator.share) { try { await navigator.share({ text: `${text} ${link}` }); } catch {} return; }
  try { await navigator.clipboard.writeText(`${text} ${link}`); say('Nachricht kopiert.'); toast('Nachricht kopiert'); } catch { say(`${text} ${link}`); }
}

// Freunde-Bildschirm
function palScreen() { screen('pals', () => { run = null; G.spin = false; say(''); friends(); $('palBody').scrollTop = 0; rise([$('pals').querySelector('header'), ...$('palBody').children], 45); }); connect(); }
$('friends').onclick = palScreen; $('palBack').onclick = goHome;
const total = d => MODE.map(m => m[0]).reduce((n, k) => n + (d?.[k] || 0), 0);
const points = (x, k) => k === 'a' ? total(x.data) : k === 'v' ? x.wins : x.data?.[k] || 0;
function friends() {
  const ok = WEB && save.pal?.on && club; $('palWeb').hidden = WEB; $('palNew').hidden = !WEB || !!save.pal?.on; $('palAdd').hidden = $('palMe').hidden = !ok; net();
  $('palAsks').innerHTML = ''; $('palRank').hidden = !ok || !club.friends.length; if (!ok) return;
  $('myCode').textContent = club.code;
  for (const a of club.asks) { const d = document.createElement('div'); d.className = 'row'; d.innerHTML = `<div>${esc(a.name)}<small>möchte dein Freund sein</small></div><button class="round" aria-label="Ablehnen"><svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19"/></svg></button><button class="big">Annehmen</button>`;
    const [n, y] = d.querySelectorAll('button'); n.onclick = () => send({ op: 'no', code: a.code }); y.onclick = () => { send({ op: 'yes', code: a.code }); SND.ok(); }; $('palAsks').append(d); }
  if (!club.friends.length) return;
  const all = [{ name: 'Du', me: true, data: mine(), wins: club.wins }, ...club.friends], best = k => { const m = Math.max(...all.map(x => points(x, k))); return m ? all.filter(x => points(x, k) === m) : []; };
  const lead = k => { const b = best(k); return !b.length ? 'noch offen' : b.length > 1 ? 'Gleichstand' : b[0].name; };
  $('tiles').innerHTML = ['a', 'v', ...MODE.map(m => m[0])].map(k => `<button data-k="${k}" aria-pressed="${k === board}">${svg(k)}<span>${catName(k)}<small>${esc(lead(k))}</small></span></button>`).join('');
  for (const b of $('tiles').children) b.onclick = () => { if (board === b.dataset.k) return; board = b.dataset.k; friends(); rise($('table').children, 40, 14); };
  const L = [...all].sort((a, b) => points(b, board) - points(a, board)), max = points(L[0], board) || 1, unit = board === 'v' ? 'gewonnen' : 'gekonnt';
  $('table').innerHTML = L.map(x => { const n = points(x, board), r = L.findIndex(y => points(y, board) === n) + 1;
    return `<li class="${x.me === true ? 'me' : ''}"><i class="rk r${n ? r : 0}">${r}</i><div>${esc(x.name)}${x.live ? '<u aria-label="online"></u>' : ''}<small>${n} ${unit}</small><s style="width:${n / max * 100}%"></s></div>${x.me === true ? '' : `<button class="plain" data-c="${x.code}">${svg('v')}Battle</button>`}</li>`; }).join('');
  for (const b of $('table').querySelectorAll('button')) b.onclick = () => duelSheet(club.friends.find(f => f.code === b.dataset.c));
}
$('palNew').onsubmit = e => { e.preventDefault(); const n = $('palName').value.replace(/\s+/g, ' ').trim(); if (!n) return shake($('palName')); $('palName').blur(); say('');
  if (save.pal?.on) { send({ op: 'me', name: n }); $('palNew').hidden = true; $('palAdd').hidden = $('palMe').hidden = false; return; } joining = n; save.pal = null; hang(); connect(); };
$('addForm').onsubmit = e => { e.preventDefault(); const c = $('addCode').value.trim(); $('addCode').blur(); if (!/^\d{4}$/.test(c)) { say('Der Code hat vier Ziffern.', true); return shake($('addForm')); } if (!send({ op: 'ask', code: c })) say('Gerade keine Verbindung.', true); };
$('addCode').oninput = () => { $('addCode').value = $('addCode').value.replace(/\D/g, ''); };
for (const i of ['palName', 'addCode']) $(i).addEventListener('blur', () => scrollTo(0, 0));
$('shareCode').onclick = () => tellFriend(`Spiel mit mir Historicle! Mein Freundescode ist ${club.code}.`, `https://4jdhs57rrk-source.github.io/historicle/?code=${club.code}`);
$('rename').onclick = () => { $('palNew').hidden = false; $('palAdd').hidden = $('palMe').hidden = true; $('palName').value = club.name; $('palNew').scrollIntoView({ behavior: 'smooth', block: 'center' }); $('palName').focus(); };
// Zweimal tippen statt Nachfrage
function twice(b, text, f) { const old = b.textContent; if (b.dataset.sure) { delete b.dataset.sure; b.textContent = old; return f(); } b.dataset.sure = 1; b.textContent = text; shake(b); setTimeout(() => { if (b.dataset.sure) { delete b.dataset.sure; b.textContent = old; } }, 3500); }
$('quitPals').onclick = () => twice($('quitPals'), 'Freunde löschen?', () => { $('quitPals').textContent = 'Abmelden'; send({ op: 'delete' }); });

function duelSheet(f, open = true) {
  foe = f; const c = cfg(); part('duel'); $('shTitle').textContent = f.name; $('shSub').textContent = f.me || f.foe ? `Battles bisher: du ${f.me}, ${f.name} ${f.foe}` : 'Euer erstes Battle'; if (open) sheet();
  const again = () => duelSheet(foe, false);
  choose('dRule', [['t', 'Wer schneller ist'], ['w', 'Wer mehr weiß']], 'vr', again); choose('dDiff', [[0, 'Leicht'], [1, 'Mittel']], 'vd', again);
  choose('dMode', ['x', ...DUEL].map(m => [m, svg(m).replace('<svg', `<svg role="img" aria-label="${catName(m)}"`)]), 'vm', again);
  $('dDesc').innerHTML = `<b>${catName(c.vm)}, 10 Fragen</b>${c.vr === 't' ? 'Der Punkt geht an den, der zuerst richtig liegt.' : 'Jede richtige Antwort zählt. Bei Gleichstand gewinnt der Schnellere.'}<span><i class="coin"></i>20 Coins für den Sieg, verlieren kostet nichts</span>`;
  delete $('dDrop').dataset.sure; $('dDrop').textContent = 'Freund entfernen';
}
$('dDrop').onclick = () => twice($('dDrop'), 'Wirklich entfernen?', () => { send({ op: 'drop', code: foe.code }); shut(); });
$('dGo').onclick = () => { shut(); challenge(foe.code); };
// Beide bekommen dieselben Fragen mit denselben Antworten: [Spielart, richtige Antwort, vier Antworten, Zusatz]
// Zusatz: Jahr bei Herrschern, Person bei Zeitgenossen, Zitat bei Zitaten
function challenge(code) {
  const { vr, vm, vd } = cfg(), all = shuffle(DUEL), used = new Set(), qs = [], old = run;
  for (let i = 0; i < 10; i++) {
    const m = vm === 'x' ? all[i % all.length] : vm, c = { r: 'w', m, d: vd, k: 'a' }, p = shuffle(pool(c)).find(x => !used.has(x.id) && (m !== 'w' && m !== 'z' || x.i !== undefined)); used.add(p.id); let a = p, o, x = null;
    run = { c, seed: Math.random() * 1e6 | 0, i }; // die Fragenbauer lesen aus der laufenden Runde
    if (m === 'z') { pair(p, { ...c, d: 1 }); a = run.sol; o = run.opts; x = p.id; }
    else if (m === 'w') { o = [p]; for (const y of shuffle(E).sort((a, b) => (vd ? 1 : 0) * (Math.abs(Line.pos(a.y) - Line.pos(p.y)) - Math.abs(Line.pos(b.y) - Line.pos(p.y)))).slice(0, vd ? 14 : 200).sort(() => Math.random() - .5)) if (o.length < 4 && o.every(z => Math.abs(z.y - y.y) > (vd ? 2 : 12))) o.push(y); }
    else { if (m === 'h') { const l = years(p); x = run.year = l[Math.random() * l.length | 0]; } if (m === 'q') { a = BY.get(p.by); x = p.id; } o = [a, ...others(p, c)]; }
    qs.push([m, a.id, shuffle(o).map(x => x.id), x]);
  }
  run = old; cfg().vc = code; if (!send({ op: 'invite', code, rule: vr, m: vm, qs })) toast('Gerade keine Verbindung');
}
const asked = (m, p, x) => BY.get(m === 'z' || m === 'q' ? x : p); // worum es in der Frage geht

// Battle
const secs = m => m.in > 0 ? Math.ceil((m.in - 500) / 1000) : 0;
let countT = [];
function begin(m) {
  ring(null); shut(); clearTimeout(auto);  countT.forEach(clearTimeout); countT = [];
  const back = run?.vs?.id === m.id && !run.vs.over;
  run = { c: { r: 'w', d: 1, m: 'p', k: 'a', n: m.n }, vs: { id: m.id, foe: m.foe, rule: m.rule, m: m.m, sc: m.sc }, q: Array(m.n).fill(null), i: 0, res: m.log.map(([k, p, a, b, x]) => ({ p: asked(k, p, x), ok: a, foe: b, t: 0 })), tries: [], done: true };
  if (back || !m.in) { $('count').hidden = true; score(); return; }
  const [p, h, b] = $('count').children; p.textContent = rules(m); h.textContent = `Du gegen ${m.foe.name}`; b.textContent = ''; $('count').hidden = false; move($('count'), [{ opacity: 0 }, { opacity: 1 }], 260); rise([p, h], 90, 40);
  const n = Math.min(3, secs(m)); for (let i = 0; i < n; i++) countT.push(setTimeout(() => { b.textContent = n - i; move(b, [{ opacity: 0, transform: 'scale(2.2)' }, { opacity: 1, transform: 'none' }], 420, { easing: SPRING }); SND.tip(); }, m.in - (n - i) * 1000));
}
function score(k) { const V = run.vs; $('vsA').textContent = V.sc[0]; $('vsB').textContent = V.sc[1]; $('vsFoe').textContent = V.foe.name; if (k !== undefined) pop($(k ? 'vsB' : 'vsA')); }
async function quest(m) {
  const r = run; if (r?.vs?.id !== m.id || !asked(m.m, m.p, m.x)) return; const t0 = performance.now();
  r.i = m.i; r.q[m.i] = asked(m.m, m.p, m.x); r.c.m = m.m; r.c.d = 1; r.sol = BY.get(m.p); r.year = m.x; r.opts = m.o.map(i => BY.get(i)).filter(Boolean); r.vs.shown = false;
  const show = () => { if (run !== r || r.i !== m.i) return; $('vsMe').className = $('vsFoe').className = ''; score(); question(); r.small = $('askSmall').textContent; const left = Math.max(0, m.ms - (performance.now() - t0));
    r.clock = $('bar').firstElementChild.animate([{ width: m.ms / m.full * 100 + '%' }, { width: 0 }], { duration: left, fill: 'both' }); };
  if (shown !== 'play') { G.spin = false; await screen('play', () => { L.mount($('playStage')); show(); }); }
  else { const out = [$('ask'), $('pic'), $('opts'), $('foot')].filter(e => !e.hidden).map(e => move(e, [{ opacity: 1 }, { opacity: 0 }], 130, { easing: 'ease-in', fill: 'both' })); await Promise.all(out.map(a => a.done)); out.forEach(a => a.cancel()); show(); }
  if (!$('count').hidden) move($('count'), [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(1.15)' }], 240).done.then(() => { $('count').hidden = true; });
}
function lock(id) { // eigene Antwort abgeben
  const { vs, i } = run, ok = id === run.sol.id; if (run.done) return; run.done = true; send({ op: 'ans', id: vs.id, i, a: id }); $('vsMe').className = 'locked';
  for (const b of $('opts').children) if (b.dataset.id === id) { b.className = ok ? 'ok' : 'no'; (ok ? pulse : shake)(b); } $('opts').className = 'done';
  if (!ok) SND.no(); if ($('vsFoe').className !== 'locked') $('askSmall').textContent = `${ok ? 'Richtig' : 'Leider falsch'}. ${vs.foe.name} überlegt noch …`;
}
function judge(m) {
  const r = run; if (r?.vs?.id !== m.id || r.i !== m.i || !r.p || r.vs.shown || r.p !== r.q[m.i]) { if (r?.vs?.id === m.id) { r.vs.sc = m.sc; r.res[m.i] ??= { p: r.q[m.i], ok: m.me, foe: m.foe, t: 0 }; } return; }
  const { p, c, vs } = r, name = vs.foe.name; r.done = true; vs.shown = true; r.clock?.pause(); 
  r.res[m.i] = { p, ok: m.me, foe: m.foe, t: 0 }; const old = vs.sc; vs.sc = m.sc; score(m.sc[0] > old[0] ? 0 : m.sc[1] > old[1] ? 1 : undefined);
  for (const b of $('opts').children) if (b.dataset.id === r.sol.id) { b.className = 'ok'; pulse(b); } $('opts').className = 'done';
  if (m.me) SND.ok(); else SND.near(m.foe ? 0 : .3);
  const t = vs.rule === 't' ? (m.me ? 'Punkt für dich' : m.foe ? `${name} war schneller` : 'Keiner lag richtig') : m.me && m.foe ? 'Beide richtig' : m.me ? 'Nur du lagst richtig' : m.foe ? `Nur ${name} lag richtig` : 'Keiner lag richtig';
  $('askSmall').textContent = r.small; $('foot').hidden = $('msg').hidden = false; $('next').hidden = $('giveup').hidden = $('tip').hidden = true;
  $('msg').innerHTML = `<b class="${m.me ? 'g' : m.foe ? 'r' : ''}">${esc(t)}</b><span>${esc(c.m === 'w' ? about(p.y) + YEAR(p.y) : r.sol.n)}</span>${c.m === 'z' ? lives([p, r.sol]) : ''}`; rise([$('msg')], 0, 16);
}
function finale(m) {
  const r = run; if (r?.vs?.id !== m.id || r.vs.over) return; const V = r.vs; V.over = true; V.sc = m.sc; r.clock?.cancel(); countT.forEach(clearTimeout); $('count').hidden = true; clearTimeout(auto); 
  screen('end', () => {
    G.mount($('endStage'), true, .84); G.onTap = id => info(BY.get(id)); const n = r.q.length, res = r.res.filter(x => x?.p), q = m.sc[0] / n, arc = $('ring').lastElementChild;
    $('score').textContent = `${m.sc[0]} : ${m.sc[1]}`; arc.style.opacity = q ? 1 : 0; arc.style.strokeDasharray = `${q * 100} 200`; move(arc, [{ strokeDasharray: '0 200' }, { strokeDasharray: `${q * 100} 200` }], 1200, { delay: 150 });
    const t = s => s.toLocaleString('de', { minimumFractionDigits: 1 });
    $('scoreText').textContent = m.left ? (m.win > 0 ? `${V.foe.name} ist weg, du gewinnst` : 'Du warst zu lange weg') : m.win > 0 ? `Du hast gegen ${V.foe.name} gewonnen${m.tie ? `, weil du schneller warst (${t(m.s[0])} statt ${t(m.s[1])} Sekunden)` : ''}` : m.win < 0 ? `${V.foe.name} hat gewonnen${m.tie ? `, war aber nur schneller (${t(m.s[1])} statt ${t(m.s[0])} Sekunden)` : ''}` : 'Unentschieden';
    $('gain').hidden = !m.n; $('gain').innerHTML = `<i class="coin"></i>+${m.n}`; if (m.n) { pop($('gain'), { delay: 700 }); setTimeout(SND.coin, 750); }
    $('list').innerHTML = res.map(({ p, ok, foe }) => `<li>${thumb(p)}<div>${esc(p.n)}<small>${esc(when(p))}</small></div><span style="color:var(--${ok ? 'ok' : foe ? 'no' : 'mute'})">${ok && foe ? 'Beide' : ok ? 'Du' : foe ? esc(V.foe.name) : 'Keiner'}</span></li>`).join(''); $('list').scrollTop = 0; [...$('list').children].forEach((li, i) => li.onclick = () => info(res[i].p));
    const f = club?.friends.find(x => x.code === V.foe.code); $('retry').hidden = !f; $('retry').textContent = 'Revanche'; $('retry').onclick = () => { if (V.m !== undefined) { cfg().vr = V.rule; cfg().vm = V.m; } challenge(V.foe.code); };
    $('again').hidden = true; $('back').textContent = 'Zu den Freunden';
    G.show(res.map(x => medal(x.p, x.ok ? G.c.ok : G.c.no))); G.spin = true; look('w'); SND.end(m.win > 0 ? 1 : m.win < 0 ? .2 : .5);
    pop($('endStage')); rise([$('sum'), ...[...$('list').children].slice(0, 9), $('acts')], 50, 24, 120); if (m.win > 0) setTimeout(() => confetti(), 350);
  });
}
const give = () => { const V = run.vs; if (V.sure) { V.over = true; send({ op: 'leave', id: V.id }); run.clock?.cancel(); palScreen(); return; } V.sure = true; shake($('quit')); $('askSmall').textContent = 'Zum Aufgeben noch einmal tippen'; setTimeout(() => { V.sure = false; }, 3000); };

// ---- Die Seite selbst lässt sich nicht zoomen, nur die Karte ----
for (const t of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
addEventListener('wheel', e => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
// iOS schiebt die Seite beim Tippen hoch und lässt sie manchmal dort stehen
$('guess').addEventListener('blur', () => scrollTo(0, 0));

// ---- Startanimation: auf dem Zahlenstrahl weit zurück, danach gleitet alles an seinen Platz (unter 2 Sekunden) ----
function title() { const h = $('home').querySelector('h1'); h.textContent = 'Historicle'; return h; }
async function intro() {
  const h = title(), L = $('load'); home(); if (CALM) { L.hidden = true; if (stale) { stale = false; home(); } return; }
  const back = new Rewind($('rewind'), $('then'), ATLAS, ['gates', 'einstein', 'lincoln', 'napoleon', 'mozart', 'ludwig14', 'luther', 'dschingis', 'karlgross', 'nero', 'caesar', 'alexander', 'nofretete'].map(i => BY.get(i)).filter(p => p?.t !== undefined).map(p => ({ t: p.t, at: p.b })), G.c);
  L.onclick = () => { back.stop = true; }; h.style.position = 'relative'; h.style.zIndex = 7; const ui = [$('coins'), $('friends'), $('info'), $('day'), $('regions'), ...$('modes').children]; ui.forEach(e => e.style.opacity = 0); $('homeStage').style.opacity = 0;
  const a = h.getBoundingClientRect(), wide = h.scrollWidth && Math.min(a.width, (() => { const r = document.createRange(); r.selectNodeContents(h); return r.getBoundingClientRect().width; })()), s = Math.min(2, (innerWidth - 56) / wide), big = `translate(${innerWidth / 2 - a.left - wide * s / 2}px,${innerHeight * .14 - a.top}px) scale(${s})`;
  h.style.transformOrigin = '0 0'; h.style.transform = big; move(h, [{ opacity: 0 }, { opacity: 1 }], 260);
  await back.run(1300); h.style.transform = '';
  move(h, [{ transform: big }, { transform: 'none' }], 560, { easing: 'cubic-bezier(.6,0,.15,1)' }).done.then(() => { h.style.cssText = ''; });
  $('homeStage').style.opacity = ''; G.born = performance.now(); G.spin = true; look(); ui.forEach(e => e.style.opacity = ''); rise(ui, 28, 26, 60);
  await move(L, [{ opacity: 1 }, { opacity: 0 }], 300, { fill: 'both' }).done; L.hidden = true; if (stale) { stale = false; home(); }
}

// ---- Laden ----
(async () => {
  const get = async f => { const r = await fetch(f); if (!r.ok) throw Error(f + ' ' + r.status); return r.json(); };
  const [d, im] = await Promise.all([get('data.json' + VER), load('img/atlas.webp' + VER)]); if (!im) throw Error('Bilderbogen fehlt');
  ({ p: P, e: E, h: H, o: O, q: Q, days: DAYS } = d); BY = new Map([...P, ...E, ...H, ...Q].map(x => [x.id, x])); ATLAS = { im, s: 96, n: d.atlas[0], r: d.atlas[1] };
  G = new Spiral(ATLAS); L = new Line(); L.pal = () => G.c; dress(); FX.onRun = on => { G.slow = on; if (!on) { G.pace = 0; G.ask(); } };
  // Laufende Runde überlebt ein Neuladen nach einem Update
  const hot = window.claude?.hot;
  hot?.snapshot?.(() => run && shown === 'play' && !run.day && !run.vs ? { c: run.c, ms: run.ms, won: run.won, drill: run.drill, seed: run.seed, q: run.q.map(p => p.id), i: run.i + (run.done ? 1 : 0), res: run.res.map(r => [r.p.id, r.ok, r.t]) } : {});
  const boot = d => {
    const q = d?.q?.map(i => BY.get(i)).filter(Boolean);
    if (q?.length && q.length === d.q.length && d.i < q.length) { $('load').hidden = true; for (const s of ['home', 'play']) $(s).hidden = s !== 'play'; shown = 'play'; title(); save.cfg = { ...save.cfg, ...d.c }; run = { c: { ...d.c }, ms: d.ms, won: d.won, drill: d.drill, seed: d.seed, q, i: d.i, res: d.res.map(([i, ok, t]) => ({ p: BY.get(i), ok, t })) }; L.mount($('playStage')); question(); } else intro();
  };
  await document.fonts?.load('900 30px Nunito').catch(() => {});
  hot?.ready ? hot.ready(boot) : boot(hot?.data); document.fonts?.ready.then(() => G.ask()); link().catch(() => {});
  const code = new URLSearchParams(location.search).get('code'); if (/^\d{4}$/.test(code || '')) { history.replaceState(null, '', location.pathname); $('addCode').value = code; const go = () => $('load').hidden ? palScreen() : setTimeout(go, 200); go(); }
  connect();
})().catch(e => { console.error(e); $('loadText').textContent = 'Das Spiel konnte nicht geladen werden. Bitte die Seite neu öffnen.'; });
// Offline-Modus nur in der eigenständigen Web-App
if (top === self && 'serviceWorker' in navigator && /github\.io$|^localhost$/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {});
}
