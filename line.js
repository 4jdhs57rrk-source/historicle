// Zeitstrahl zum Ziehen. Je näher an heute, desto mehr Platz bekommt ein Jahr.
const YEAR = y => y < 0 ? `${-y} v. Chr.` : y < 500 ? `${y} n. Chr.` : String(y);
class Line {
  static STOP = [[-3000, 0], [-500, 130], [500, 290], [1500, 510], [1800, 690], [2026, 1000]];
  static pos(y) { const s = Line.STOP; let i = 1; while (i < s.length - 1 && y > s[i][0]) i++; const [a, p] = s[i - 1], [b, q] = s[i]; return (p + (y - a) / (b - a) * (q - p)) * 9; }
  static year(x) { x /= 9; const s = Line.STOP; let i = 1; while (i < s.length - 1 && x > s[i][1]) i++; const [a, p] = s[i - 1], [b, q] = s[i]; return a + (x - p) / (q - p) * (b - a); }
  static ERA = [['Altertum', -3000, 500], ['Mittelalter', 500, 1500], ['Frühe Neuzeit', 1500, 1800], ['19. Jahrhundert', 1800, 1900], ['20. Jahrhundert', 1900, 2000], ['Heute', 2000, 2060]];
  constructor() {
    this.cv = document.createElement('canvas'); this.cx = this.cv.getContext('2d'); this.cv.setAttribute('role', 'slider'); this.cv.setAttribute('aria-label', 'Jahr auf dem Zeitstrahl'); this.cv.tabIndex = 0;
    this.x = Line.pos(1500); this.pins = []; this.live = false; this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches; new ResizeObserver(() => this.size()).observe(this.cv); this.bind();
  }
  get val() { let y = Math.round(Line.year(this.x)); if (y === 0) y = 1; return Math.max(-3000, Math.min(2026, y)); }
  mount(el) { el.prepend(this.cv); this.size(); }
  size() { const w = this.cv.clientWidth, h = this.cv.clientHeight; if (!w || !h) return; const d = Math.min(devicePixelRatio || 1, 2.5); this.w = w; this.h = h; this.cv.width = w * d; this.cv.height = h * d; this.cx.setTransform(d, 0, 0, d, 0, 0); this.draw(); }
  set(o) { this.v = 0; this.fly = null; Object.assign(this, { pins: [], live: false, onYear: null }, o); this.ask(); }
  go(y, ms = 900) { const b = Line.pos(y); this.v = 0; if (this.calm || !ms) { this.fly = null; this.x = b; this.tell(); return this.ask(); } this.fly = { a: this.x, b, ms }; this.ask(); }
  step(n) { let y = this.val + n; if (this.val < 0 !== y < 0 && y >= 0 && n > 0) y++; if (y === 0) y = n > 0 ? 1 : -1; this.go(Math.max(-3000, Math.min(2026, y)), 0); }
  tell() { const y = this.val; if (y !== this.last) { this.last = y; this.cv.setAttribute('aria-valuetext', YEAR(y)); this.cv.setAttribute('aria-valuenow', y); this.onYear?.(y); } }
  ask() { this.raf ||= requestAnimationFrame(t => { this.raf = 0; const dt = Math.max(0, Math.min(40, t - (this.lt || t))); this.lt = t;
    if (this.fly) { const f = this.fly; f.t0 ??= t; const u = Math.min(1, (t - f.t0) / f.ms), e = u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2; this.x = f.a + (f.b - f.a) * e; if (u >= 1) this.fly = null; this.ask(); this.tell(); }
    else if (this.v && !this.down) { // Schwung: rollt lange aus und rastet auf einem ganzen Jahr ein
      this.shift(this.v * dt); const n = Math.abs(this.v) * Math.exp(-dt / 700) - .0005 * dt; this.v = n > .02 ? Math.sign(this.v) * n : 0; if (this.v) this.ask(); else this.snap(); }
    this.draw(); }); }
  snap() { const b = Line.pos(this.val); if (Math.abs(b - this.x) > .3) { this.fly = { a: this.x, b, ms: 180 }; this.ask(); } }
  halt() { if (this.v) { this.v = 0; this.snap(); } }
  shift(d) { const x = Math.max(0, Math.min(Line.pos(2026), this.x + d)); if (d && x === this.x) this.v = 0; this.x = x; this.tell(); }
  draw() {
    if (!this.w) return; const { cx: c, w, h } = this, C = this.pal(), m = w / 2, at = y => m + Line.pos(y) - this.x, base = h - 34, f = (s, b = 800) => { c.font = `${b} ${s}px Nunito, system-ui, sans-serif`; };
    c.clearRect(0, 0, w, h); c.textAlign = 'center'; c.textBaseline = 'middle';
    Line.ERA.forEach(([n, a, b], i) => { const x0 = Math.max(-1, at(a)), x1 = Math.min(w + 1, a >= 2000 ? w + 1 : at(b)); if (x1 <= x0) return; c.globalAlpha = i % 2 ? .13 : .05; c.fillStyle = C.sea; c.fillRect(x0, 0, x1 - x0, h); c.globalAlpha = 1; f(13); const tw = c.measureText(n).width / 2 + 12; if (x1 - x0 > tw * 2) { c.fillStyle = C.mute; c.fillText(n, Math.max(x0 + tw, Math.min(x1 - tw, m)), 18); } });
    // Striche: Abstand passt sich der Dichte an
    const y0 = Line.year(Math.max(0, this.x - m)), y1 = Line.year(Math.min(Line.pos(2026), this.x + m)), gap = y => { const p = Line.pos(y + 1) - Line.pos(y); return p > 9 ? [1, 5, 10] : p > 4 ? [2, 10, 20] : p > 1.5 ? [5, 25, 50] : p > .7 ? [10, 50, 100] : [50, 250, 500]; };
    c.strokeStyle = C.mute; c.lineCap = 'round'; let edge = -99;
    for (let y = Math.floor(y0 / 500) * 500; y <= y1 + 1;) { const [s, mid, big] = gap(y), x = at(y); if (y >= y0 - 1 && y >= -3000) { const l = y % big === 0 ? 26 : y % mid === 0 ? 17 : 9; c.globalAlpha = l > 20 ? 1 : .5; c.lineWidth = l > 20 ? 2.4 : 1.6; c.beginPath(); c.moveTo(x, base); c.lineTo(x, base - l); c.stroke();
        if (l > 20 && x - edge > 58) { c.globalAlpha = 1; c.fillStyle = C.ink; f(14, 700); c.fillText(y === 0 ? '0' : y < 0 ? `−${-y}` : y, x, base + 17); edge = x; } } y += s; }
    c.globalAlpha = 1;
    // Fähnchen: frühere Schätzungen und die Lösung; Beschriftungen weichen sich aus
    const rows = [], tags = []; for (const p of this.pins) { const x = at(p.y); if (x < -20 || x > w + 20) { if (!p.main) continue; } f(14); const tw = c.measureText(p.text).width + 22, lx = Math.max(tw / 2 + 6, Math.min(w - tw / 2 - 6, x)); let r = 0; while (rows.some(q => q.r === r && Math.abs(q.lx - lx) < (q.tw + tw) / 2 + 4)) r++; rows.push({ r, lx, tw }); const top = 38 + r * 31; if (top > base - 34) continue;
      c.strokeStyle = p.col; c.lineWidth = 3; c.beginPath(); c.moveTo(x, base); c.lineTo(x, top + 14); c.stroke(); tags.push(() => { f(14); c.beginPath(); c.roundRect(lx - tw / 2, top, tw, 28, 14); c.fillStyle = p.col; c.fill(); c.fillStyle = p.ink || '#fff'; c.fillText(p.text, lx, top + 15); }); }
    tags.forEach(t => t());
    if (this.live) { c.strokeStyle = C.ink; c.lineWidth = 4; c.beginPath(); c.moveTo(m, base + 2); c.lineTo(m, base - 48); c.stroke(); c.beginPath(); c.arc(m, base - 50, 8, 0, 7); c.fillStyle = C.sun; c.fill(); c.lineWidth = 3; c.stroke(); }
  }
  bind() {
    const cv = this.cv; let id = null, a = 0, t0 = 0, was = 0, track = [];
    cv.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; cv.setPointerCapture(id); this.down = true; this.fly = null; was = this.v || 0; this.v = 0; a = e.clientX; t0 = e.timeStamp; track = [[t0, a]]; });
    cv.addEventListener('pointermove', e => { if (e.pointerId !== id) return; const d = a - e.clientX; a = e.clientX; track.push([e.timeStamp, a]); while (track.length > 2 && e.timeStamp - track[0][0] > 110) track.shift(); this.shift(d); this.ask(); });
    const up = e => {
      if (e.pointerId !== id) return; id = null; this.down = false; this.lt = performance.now();
      // Tempo über die letzten Augenblicke messen: ein kurzes Zögern beim Loslassen bremst nicht aus
      const [p, q] = [track[0], track.at(-1)], dt = q[0] - p[0]; let v = e.type === 'pointerup' && dt > 0 && e.timeStamp - q[0] < 120 ? (p[1] - q[1]) / Math.max(16, dt) : 0;
      if (Math.abs(v) < .12) v = 0; else { v *= 1 + Math.min(1.5, Math.abs(v) * .5); if (was * v > 0 && e.timeStamp - t0 < 350) v += was * .8; } // kräftig oder mehrmals schubsen rollt weiter
      this.v = Math.max(-9, Math.min(9, v)); if (this.v) this.ask(); else this.snap(); };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', e => { if (e.ctrlKey) return; e.preventDefault(); this.fly = null; this.shift((Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * .6); this.ask(); }, { passive: false });
    cv.addEventListener('keydown', e => { const n = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -10, PageUp: 10 }[e.key]; if (n && this.live) { e.preventDefault(); this.step(n); } });
  }
}
