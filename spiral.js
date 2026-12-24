// Funken der besonderen Zeitbänder
const SKIN = { lapis: ['#ffd75e', '#ffe9a8'], bernstein: ['#ffd05a', '#ff9d2e'], gold: ['#ffe48a', '#e6ad22', '#fff3c4'], sonnenuhr: ['#ffcf6b', '#ff9d5c', '#fff0c8'], zeitportal: ['#3dffb4', '#ff5cf0', '#53d8ff', '#b58bff'] };
// Zeitspirale: ein Zeitband windet sich nach oben, daran hängen in zeitlicher Reihenfolge Köpfe und Ereignisse
class Spiral {
  static STEP = .82; // Winkel zwischen zwei Bildern
  constructor(atlas) {
    this.atlas = atlas; this.pos = 0; this.spin = false; this.fit = 1; this.items = []; this.old = []; this.at = []; this.v = 0; this.born = 0;
    this.cv = document.createElement('canvas'); this.cx = this.cv.getContext('2d'); this.cv.setAttribute('role', 'img'); this.cv.setAttribute('aria-label', 'Zeitspirale mit Porträts');
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches; this.dust = Array.from({ length: 36 }, () => [Math.random() * 6.283, Math.random(), .5 + Math.random(), Math.random()]);
    new ResizeObserver(() => this.size()).observe(this.cv); this.colors(); this.bind(); const again = () => { this.colors(); this.ask(); };
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', again);
    new MutationObserver(again).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-mode', 'data-style', 'data-globe'] });
  }
  colors() {
    const p = document.createElement('i'); document.body.append(p); this.c = {}; const css = v => { p.style.color = v; return getComputedStyle(p).color; };
    for (const [n, v] of Object.entries({ sea: 'sea', rim: 'rim', sun: 'mark', ok: 'gok', no: 'gno', ink: 'ink', bg: 'bg', soft: 'soft', mute: 'mute' })) this.c[n] = css(`var(--${v})`);
    this.c.hi = css('color-mix(in srgb,var(--rim) 45%,#fff)'); this.c.lo = css('color-mix(in srgb,var(--rim) 72%,#000)'); this.c.back = css('color-mix(in srgb,var(--sea) 34%,var(--bg))'); this.c.fold = css('color-mix(in srgb,var(--sea) 68%,#000)');
    p.remove(); this.ex = SKIN[document.documentElement.dataset.globe];
  }
  mount(el, _, fit = 1) { clearTimeout(this.back); this.hold = false; el.prepend(this.cv); this.round = fit < .9; this.fit = fit; this.size(); }
  size() {
    const w = this.cv.clientWidth, h = this.cv.clientHeight; if (!w || !h) return; const d = Math.min(devicePixelRatio || 1, 2.5); this.w = w; this.h = h; this.cv.width = w * d; this.cv.height = h * d; this.cx.setTransform(d, 0, 0, d, 0, 0);
    const s = this.round ? Math.min(w, h) * this.fit : 0; this.B = s / 2; this.R = this.round ? s * .37 : Math.min(w * .385, h * .56, 330); this.r = Math.min(this.R * .345, h * .2); this.turnH = Math.max(this.r * 2.5, Math.min(this.R * 1.12, h * .44)); this.draw();
  }
  show(list) {
    const sig = list.map(x => x.id + (x.ring || '')).join(); if (sig === this.sig) return this.ask(); this.sig = sig; this.old = this.items; this.was = this.pos; let l = list; while (l.length && l.length < 16) l = [...l, ...list];
    this.items = l; this.pos = 0; this.born = performance.now(); this.ask();
  }
  // Schwung: ein paar Bilder weiterdrehen
  go(n = 3, ms = 1300) { if (this.calm) return this.ask(); this.v = 0; this.fly = { a: this.pos - n, d: n, ms }; this.pos -= n; this.ask(); }
  ask() { this.raf ||= requestAnimationFrame(t => { this.raf = 0; this.tick(t); this.draw(); }); }
  tick(t) {
    const dt = Math.min(50, t - (this.lt || t)); this.lt = t;
    if (this.fly) { const f = this.fly; f.t0 ??= t; const u = Math.min(1, (t - f.t0) / f.ms); this.pos = f.a + f.d * (1 - (1 - u) ** 3); if (u >= 1) { this.fly = null; this.pace = 0; } this.ask(); }
    else if (this.v && !this.down) { this.pos += this.v * dt; this.v *= Math.exp(-dt / 380); if (Math.abs(this.v) < .0002) { this.v = 0; this.pace = 0; } this.ask(); }
    else if (this.spin && !this.slow && !this.down && !this.calm && !document.hidden) { this.pace = Math.min(1, (this.pace || 0) + dt / 1200); this.pos += dt * .00034 * this.pace; this.ask(); }
  }
  // Ort auf der Spirale: u in Bildern, 0 = vorne in der Mitte
  spot(u) { const a = u * Spiral.STEP, z = Math.cos(a), k = .74 + .26 * z; return { x: this.w / 2 + Math.sin(a) * this.R * (.94 + .06 * z), y: this.h / 2 - a / 6.28319 * this.turnH + z * this.R * .13, z, k }; }
  draw() {
    if (!this.w) return; const { cx: x, c, w, h } = this, now = performance.now(), age = this.calm ? 9 : (now - this.born) / 1000; let busy = false; x.clearRect(0, 0, w, h); x.save();
    if (this.round) { x.beginPath(); x.arc(w / 2, h / 2, this.B, 0, 7); x.fillStyle = c.soft; x.fill(); x.clip(); }
    const span = Math.ceil((h / 2 + this.r * 2 + this.R * .2) / this.turnH * 6.28319 / Spiral.STEP), H = Math.max(6, this.r * .3), Q = 9, first = Math.floor(this.pos * Q) / Q; // Teilstriche wandern mit
    const edge = y => this.round ? 1 : Math.max(0, Math.min(1, Math.min(y, h - y) / (h * .13)));
    const band = front => { x.lineJoin = 'round';
      for (let i = -span * Q; i < span * Q; i++) { const u0 = first + i / Q - this.pos, A = this.spot(u0), z = Math.cos((u0 + .5 / Q) * Spiral.STEP); if (z > 0 !== front) continue; const e = edge(A.y); if (!e || A.y < -H || A.y > h + H) continue; const C = this.spot(u0 + 1.06 / Q), a = H * A.k, b = H * C.k;
        x.globalAlpha = e; x.fillStyle = front ? c.sea : c.back; x.beginPath(); x.moveTo(A.x, A.y - a); x.lineTo(C.x, C.y - b); x.lineTo(C.x, C.y + b); x.lineTo(A.x, A.y + a); x.fill();
        if (front && z < .55) { x.globalAlpha = e * (.55 - z) * .9; x.fillStyle = c.fold; x.fill(); }
        x.globalAlpha = e * (front ? 1 : .4); x.strokeStyle = c.rim; x.lineWidth = front ? 1.6 : 1; x.beginPath(); x.moveTo(A.x, A.y - a); x.lineTo(C.x, C.y - b); x.moveTo(A.x, A.y + a); x.lineTo(C.x, C.y + b); x.stroke();
        const n = Math.round(first * Q + i); x.lineWidth = 1.2; x.beginPath(); x.moveTo(A.x, A.y + a); x.lineTo(A.x, A.y + a * (n % 3 ? .45 : -.05)); x.stroke(); } };
    const N = this.items.length, list = age < .2 ? this.old : this.items, L = list.length, at = age < .2 ? this.was ?? 0 : this.pos, all = []; if (age < 1.1) busy = true;
    if (L) for (let i = Math.ceil(at - span); i <= at + span; i++) { const p = this.spot(i - at); if (p.y < -this.r * 1.4 || p.y > h + this.r * 1.4) continue; const g = age < .2 ? 1 - age / .2 : Math.max(0, Math.min(1, (age - .2 - Math.abs(i - at) * .025) / .4)); all.push({ ...p, m: list[((i % L) + L) % L], g: age < .2 ? g : 1 - (1 - g) ** 3 * (1 - g * 1.3) }); }
    all.sort((a, b) => a.z - b.z); this.at = []; band(false); for (const o of all) if (o.z <= 0) this.medal(o, edge(o.y)); band(true); for (const o of all) if (o.z > 0) this.medal(o, edge(o.y));
    if (this.ex && !this.round && !this.calm) { for (const [i, [a, y, s, f]] of this.dust.entries()) { const t = now / 1000, Y = (y - t * .035 * s + 99) % 1, A = a + t * .22 * s; x.globalAlpha = Math.max(0, .35 + .65 * Math.sin(t * 2 * s + f * 6)) * Math.min(1, Y * 6, (1 - Y) * 6); x.fillStyle = this.ex[i % this.ex.length]; const X = w / 2 + Math.cos(A) * this.R * 1.18, q = 1.6 + 2.4 * s, yy = Y * h; x.beginPath(); x.moveTo(X, yy - q * 1.7); x.quadraticCurveTo(X, yy, X + q * 1.7, yy); x.quadraticCurveTo(X, yy, X, yy + q * 1.7); x.quadraticCurveTo(X, yy, X - q * 1.7, yy); x.quadraticCurveTo(X, yy, X, yy - q * 1.7); x.fill(); } }
    x.restore(); if (busy) this.ask();
  }
  medal({ x: X, y: Y, z, k, m, g }, edge) {
    const { cx: x, c, atlas: A } = this, r = this.r * k ** 1.9 * g; if (r < 5 || edge <= 0) return; const rim = Math.max(2, r * .075), dim = z > 0 ? 1 : Math.max(.16, .62 + z * .46);
    if (z > .1) { x.globalAlpha = edge * .22 * z; x.fillStyle = '#1a0a0c'; x.beginPath(); x.ellipse(X, Y + r * .16, r * 1.03, r, 0, 0, 7); x.fill(); }
    x.globalAlpha = edge; x.beginPath(); x.arc(X, Y, r, 0, 7); if (m.ring) x.fillStyle = m.ring; else { const G = x.createLinearGradient(X - r * .7, Y - r, X + r * .7, Y + r); G.addColorStop(0, c.hi); G.addColorStop(.45, c.rim); G.addColorStop(1, c.lo); x.fillStyle = G; } x.fill();
    x.beginPath(); x.arc(X, Y, r - rim, 0, 7); x.fillStyle = c.bg; x.fill(); const b = r - rim * (m.ring ? 1.5 : 1.75); x.save(); x.beginPath(); x.arc(X, Y, b, 0, 7);
    if (m.t === undefined) { x.fillStyle = c.sea; x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; const [t, ...o] = m.text.split(' '), f = (s, v, y) => { x.font = `900 ${r * s}px Nunito, system-ui, sans-serif`; x.fillText(v, X, Y + y * r); }; if (o.length) { f(.56, t, -.1); f(.28, o.join(' '), .36); } else f(.56, t, .04); }
    else { x.clip(); x.drawImage(A.im, m.t % A.n * A.s, (m.t / A.n | 0) * A.s, A.s, A.s, X - b, Y - b, b * 2, b * 2); } x.restore();
    if (dim < 1) { x.globalAlpha = edge * (1 - dim); x.fillStyle = this.round ? c.soft : c.bg; x.beginPath(); x.arc(X, Y, r + .5, 0, 7); x.fill(); }
    if (m.y && z > .35 && !this.round) { const s = Math.max(12, Math.min(16, r * .27)); x.globalAlpha = edge * Math.min(1, (z - .35) * 3) * g; x.font = `800 ${s}px Nunito, system-ui, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; const tw = x.measureText(m.y).width + s * 1.1, ty = Y + r * .98; x.fillStyle = c.bg; x.beginPath(); x.roundRect(X - tw / 2, ty - s * .8, tw, s * 1.6, s * .8); x.fill(); x.fillStyle = c.ink; x.fillText(m.y, X, ty + 1); }
    if (z > 0) this.at.push([X, Y, r, m]);
  }
  bind() {
    const cv = this.cv; let id = null, a, moved = 0, t = 0, v = 0;
    cv.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; cv.setPointerCapture(id); this.down = true; a = [e.clientX, e.clientY]; this.fly = null; this.v = 0; this.pace = 0; moved = 0; t = e.timeStamp; v = 0; });
    cv.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const dx = e.clientX - a[0], dy = e.clientY - a[1], dt = Math.max(1, e.timeStamp - t), d = -dx / (this.R * Spiral.STEP) + dy / this.turnH * 6.28319 / Spiral.STEP * .6; a = [e.clientX, e.clientY]; t = e.timeStamp; moved += Math.hypot(dx, dy); if (moved > 7) { this.pos += d; v = v * .5 + d / dt * .5; } this.ask(); });
    const up = e => { if (e.pointerId !== id) return; id = null; this.down = false; if (moved > 7 && !this.calm && e.timeStamp - t < 60) this.v = Math.max(-.02, Math.min(.02, v)); this.lt = performance.now(); this.ask();
      if (e.type === 'pointerup' && moved <= 7 && this.onTap) { const b = cv.getBoundingClientRect(), X = e.clientX - b.left, Y = e.clientY - b.top, hit = this.at.findLast(m => Math.hypot(m[0] - X, m[1] - Y) < m[2]); if (hit) this.onTap(hit[3].id); } };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  }
}
// Startanimation: auf dem Zahlenstrahl von heute zurück bis zu den Pyramiden
class Rewind {
  constructor(cv, year, atlas, list, c) { this.cv = cv; this.year = year; this.c = c; this.atlas = atlas; this.x = cv.getContext('2d'); const d = Math.min(devicePixelRatio || 1, 2); this.w = innerWidth; this.h = innerHeight; cv.width = this.w * d; cv.height = this.h * d; this.x.scale(d, d); this.list = list.map((m, i) => ({ ...m, up: i % 2 ? 1 : -1, r: 32 + i * 37 % 18, gap: 14 + i * 53 % 42 })); }
  run(ms) { return new Promise(done => { const t0 = performance.now(), f = t => { const u = this.stop ? 1 : Math.min(1, Math.max(0, t - t0) / ms), e = u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2; this.draw(e, Math.sin(u * Math.PI)); u < 1 ? requestAnimationFrame(f) : done(); }; requestAnimationFrame(f); }); }
  draw(e, speed) {
    const { x, w, h, c, atlas: A } = this, K = Math.max(.34, w / 2600), from = Line.pos(2026), p = from * (1 - e), base = h * .56, at = q => w / 2 + (q - p) * K; x.clearRect(0, 0, w, h); const y = Math.round(Line.year(p)); this.year.textContent = YEAR(y || 1);
    x.lineCap = 'round'; x.strokeStyle = c.rim; x.lineWidth = 4; x.beginPath(); x.moveTo(Math.max(-9, at(0)), base); x.lineTo(Math.min(w + 9, at(from)), base); x.stroke();
    const s = 32, a = Math.max(0, Math.ceil((p - w / 2 / K) / s)), b = Math.min(from / s, (p + w / 2 / K) / s); for (let i = a; i <= b; i++) { const X = at(i * s), l = i % 5 ? 11 : 24; x.globalAlpha = i % 5 ? .55 : 1; x.lineWidth = i % 5 ? 1.8 : 3; x.beginPath(); x.moveTo(X, base); x.lineTo(X, base - l); x.stroke(); if (speed > .25) { x.globalAlpha = .12 * speed; x.lineWidth = l; x.beginPath(); x.moveTo(X, base - l / 2); x.lineTo(X + 60 * speed, base - l / 2); x.stroke(); } }
    x.globalAlpha = 1; for (const m of this.list) { const X = at(Line.pos(m.at)); if (X < -60 || X > w + 60) continue; const Y = base + (m.up < 0 ? -(44 + m.gap + m.r) : 30 + m.gap + m.r); x.strokeStyle = c.rim; x.lineWidth = 1.6; x.beginPath(); x.moveTo(X, base); x.lineTo(X, Y); x.stroke(); x.beginPath(); x.arc(X, Y, m.r, 0, 7); x.fillStyle = c.rim; x.fill(); x.save(); x.beginPath(); x.arc(X, Y, m.r - 2.5, 0, 7); x.clip(); x.drawImage(A.im, m.t % A.n * A.s, (m.t / A.n | 0) * A.s, A.s, A.s, X - m.r, Y - m.r, m.r * 2, m.r * 2); x.restore(); }
    x.fillStyle = c.ink; x.beginPath(); x.moveTo(w / 2, base + 8); x.lineTo(w / 2 - 9, base + 23); x.lineTo(w / 2 + 9, base + 23); x.fill();
  }
}
