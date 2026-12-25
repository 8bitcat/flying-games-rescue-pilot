// Flygningen: helikoptern, vajern som en pendel, kroken, lasten och farorna. Ritar inget. Kör med steg(dt).
// Styrning: hall (tummen nere = stig), sid -1..1 (dra i sidled), knapp() (vinschen eller vattnet).
import * as B from './balans.js';
import { byggBana, markVid, arPassagerare } from './bana.js';
const G = 22, klamp = (v, a, b) => Math.max(a, Math.min(b, v)), TAK = 62;
export const VINSCHFART = 18;                      // så mycket av farten används när vinschen är ute: en starkare motor ska inte göra kroken ryckig
const SLAPP = 0.3;                                  // kroken lämnar trumman nästan rakt ner, även efter en hård inbromsning
export const FOT = 1.5, KROPP = 2.1, HANG = 5;     // från mitten till medarna, kroppens halva längd, lastens vajer

// egenskaper ur helikoptern, delarna och den som följer med
export function egenskaper(heli = 'bumble', niva = {}, gava = null, kraft = 1) {
  const h = B.HELIKOPTRAR[heli], n = (k) => Math.max(0, (niva[k] || 0) - (B.FRAN_BORJAN[k] || 0)), g = (k) => (gava === k ? kraft : 0);
  return {
    heli,
    fart: 15 * h.fart * (1 + n('engine') * 0.018),
    lyft: 9.5 * h.lyft * (1 + n('engine') * 0.015),
    vajer: 15 + n('winch') * 0.7,
    vinsch: 7 * h.vinsch * (1 + n('winch') * 0.035) * (1 + B.GAVOR.vinsch * g('vinsch')),
    krok: 1.9 + n('hook') * 0.09 + 0.25 * g('vinsch'),
    dampning: 0.8 + n('hook') * 0.09,
    stotar: B.SVARIGT.stotar + h.skrov + Math.floor(n('hull') / 2) + B.hjartan(g('stotar')),
    mjuk: 1 + B.GAVOR.mjuk * g('mjuk') + (g('stotar') > 1 ? (g('stotar') - 1) * B.GAVOR.hjartmjuk : 0) + n('hull') * 0.015,
    tid: 1 + B.GAVOR.tid * g('tid'),
    getter: g('getter'),
    lon: 1 + B.GAVOR.lon * g('lon'),
  };
}

export class Flygning {
  constructor(o, e = egenskaper(), sag = () => {}) {
    this.b = o.hojd ? o : byggBana(o); this.e = e; this.sag = sag; this.t = 0; this.klar = null; this.par = null;
    this.x = 0; this.y = FOT; this.vx = 0; this.vy = 0; this.lut = 0; this.hall = false; this.sid = 0;
    this.lyftat = false; this.uppe = false; this.stotar = 0; this.skydd = 0; this.landning = null;
    this.L = 1; this.vinkel = 0; this.vv = 0; this.lage = 'inne'; this.last = null; this.nara = 0; this.narM = null; this.hojdVal = 0;
    this.ombord = []; this.getter = 0; this.tagna = 0; this.vatten = 0; this.droppar = [];
    if (this.b.typ === 'water') { this.L = HANG; this.lage = 'hink'; }
    this.tank = this.b.typ === 'long' ? B.LANG.tank : null;
    this.paket = this.fulltPaket = this.b.typ === 'drop' ? this.b.mal.length + 2 : 0;
  }
  get krok() { return { x: this.x + Math.sin(this.vinkel) * this.L, y: this.y - 1.4 - Math.cos(this.vinkel) * this.L }; }
  malX(m) { return m.bat ? m.x + Math.sin(this.t * 0.7 + m.fas) * m.gung : m.x; }
  malY(m) { return m.bat ? m.y + Math.sin(this.t * 1.5 + m.fas) * m.gung * 0.6 : m.y; }
  kvar() { return this.b.mal.filter((m) => m.lage !== 'klar').length; }
  allaMed() { return this.b.mal.every((m) => m.lage !== 'vantar') && !this.last; }
  vinschar() { return this.lage === 'ner' || (this.lage === 'upp' && this.L > 2.5); }
  malNu() {                                        // dit pilen pekar
    const { b } = this;
    if (b.typ === 'cargo' && this.last?.vem === 'crate') return { x: b.plats.x, y: b.plats.y, vad: 'plats' };
    if (b.typ === 'water' && this.vatten < 1 && this.kvar()) return { x: b.sjo.x, y: 0, vad: 'sjo' };
    const l = b.mal.filter((m) => m.lage === 'vantar');
    if (!l.length || (b.typ === 'drop' && !this.paket && !this.droppar.length)) return { x: 0, y: 0, vad: 'hem' };
    const n = b.typ === 'show' ? l[0] : l.reduce((a, m) => (Math.abs(m.x - this.x) < Math.abs(a.x - this.x) ? m : a));
    return { x: this.malX(n), y: this.malY(n), vad: n.vem };
  }
  vinden() { return (this.b.vind || 0) * (1 + 0.5 * Math.sin(this.t * 0.9) + 0.25 * Math.sin(this.t * 2.3)); }
  markY(x) { const s = this.b.sjo, m = markVid(this.b, x); return s && Math.abs(x - s.x) < s.r ? Math.max(0, m) : m; }

  knapp() {
    if (this.klar || !this.lyftat || this.b.typ === 'show') return;
    if (this.b.typ === 'water') {
      if (this.vatten < 1) return;
      const k = this.krok; this.vatten = 0;
      for (let i = 0; i < 6; i++) this.droppar.push({ x: k.x + (i - 2.5) * 0.5, y: k.y, vx: this.vx * 0.55, vy: -2 });
      this.sag('slapp', k); return;
    }
    if (this.b.typ === 'drop') {
      if (this.paket < 1 || this.droppar.length > 1) return;
      this.paket--; this.droppar.push({ x: this.x, y: this.y - 2, vx: this.vx * 0.6, vy: 0, skarm: true }); this.sag('paket', { x: this.x, y: this.y - 2 }); return;
    }
    if (this.lage === 'inne' || this.lage === 'bar') { if (this.lage === 'inne') { this.vinkel = klamp(this.vinkel, -SLAPP, SLAPP); this.vv *= 0.3; } this.lage = 'ner'; this.hojdVal = this.y; this.sag('ner'); } else if (this.lage === 'ner') { this.lage = 'upp'; this.sag('upp'); }
  }

  steg(dt) {
    if (this.klar) return;
    if (this.tank != null && this.lyftat) { const f = this.tank; this.tank = Math.max(0, f - dt); if (f > 20 && this.tank <= 20) this.sag('lagtank'); if (!this.tank) { const m = this.last; if (m) { m.lage = 'ombord'; this.last = null; this.ombord.push(m); if (m.gomd) this.getter++; else this.tagna++; } this.avsluta(true); return; } }
    this.t += dt; this.skydd = Math.max(0, this.skydd - dt);
    if (this.hall && !this.lyftat) { this.lyftat = true; this.vy = 4; this.sag('lyft'); }
    const v0 = this.vx, vind = this.vinden();
    if (this.lyftat) this.flyg(dt, vind);
    this.pendel(dt, (this.vx - v0) / dt, vind);
    this.krockar(); if (this.klar) return;
    this.vinschen(dt); this.vattnet(dt); this.ringar(); this.landa();
  }
  flyg(dt, vind) {
    const { e, b } = this, tung = this.last?.vem === 'crate' ? 0.8 : 1, haller = this.vinschar(), under = this.y - FOT - this.markY(this.x);
    const mv = this.sid * (haller ? Math.min(e.fart, VINSCHFART) * 0.5 : e.fart) * tung + vind * (haller ? 0.55 : 0.8);
    let ms;
    if (haller) { if (this.hall && this.hojdVal < TAK - 4) this.hojdVal += 2.4 * Math.max(0, 1 - Math.abs(this.sid) * 2) * dt; ms = klamp((this.hojdVal - this.y) * 2.5, -4, 4); }      // vinschen ute: helikoptern håller höjden själv
    else ms = this.hall ? e.lyft * tung : under < 6 ? -Math.max(4.1, 6.4 * under / 6) : -6.4;                                               // luftkudden nära marken
    if (this.y > TAK - 6 && ms > 0) ms *= Math.max(0, (TAK - this.y) / 6);
    this.vx += klamp(mv - this.vx, -24 * dt, 24 * dt); this.vy += klamp((ms - this.vy) * 3.2, -26, 26) * dt;
    this.x += this.vx * dt; this.y += this.vy * dt;
    if (this.x < -26) { this.x = -26; this.vx = Math.max(0, this.vx); }
    if (this.x > b.till - 8) { this.x = b.till - 8; this.vx = Math.min(0, this.vx); }
    this.lut += ((this.vx - vind * 0.5) * -0.022 - this.lut) * Math.min(1, dt * 5);
  }
  pendel(dt, ax, vind) {
    const L = Math.max(1.2, this.L), tung = this.last ? 0.5 : 1;
    this.vv += (-(G / L) * Math.sin(this.vinkel) - (ax * 0.55 - vind * 0.28 * tung * Math.min(1, this.L / 4)) / L) * dt;
    this.vv *= Math.exp(-this.e.dampning * dt); this.vinkel = klamp(this.vinkel + this.vv * dt, -1.1, 1.1);
  }

  // ---- stötar: ingen kraschar, men efter för många bogserar Juniper hem helikoptern ----
  stot(vad, dx, dy) {
    if (this.skydd > 0) return;
    this.stotar++; this.skydd = 1.3; this.vx = dx * 7; this.vy = dy * 7;
    this.sag('stot', { vad, kvar: this.e.stotar - this.stotar });
    if (this.stotar >= this.e.stotar) this.avsluta(this.b.typ === 'long');
  }
  faraNu(f) {                                       // var faran är just nu, och om den biter
    const t = this.t + f.fas;
    if (f.typ === 'birds' || f.typ === 'gulls') return { x: f.x + Math.sin(t * 0.5) * 9, y: f.y0 + Math.sin(t * 1.3) * 2.2, pa: true };
    if (f.typ === 'balloon') return { x: f.x + Math.sin(t * 0.22) * 5, y: f.y0 + Math.sin(t * 0.4) * 3, pa: true };
    const q = (t % f.per) / f.per;
    if (f.typ === 'geyser') return { x: f.x, y: f.y + 5, pa: q > 0.72, q, h: 11 };
    return { x: f.x, y: f.y + 26 * (1 - Math.max(0, q - 0.6) / 0.4), pa: q > 0.6, q };             // snöblocket faller på slutet, skuggan syns före
  }
  krockar() {
    if (!this.lyftat) return;
    const { b } = this, hemma = Math.abs(this.x) < 8.5;
    if (!hemma) {
      const m = this.markY(this.x);
      if (this.y - FOT < m) { this.y = m + FOT; this.stot('mark', 0, 1); return; }
      for (const s of [-KROPP, KROPP]) if (this.markY(this.x + s) > this.y - 0.3) { this.x -= Math.sign(s) * 0.4; this.stot('mark', -Math.sign(s), 0.6); return; }
    }
    for (const t of b.trad) if (Math.abs(t.x - this.x) < 2.3 && this.y - FOT < t.y + t.h - 0.5) { this.stot('trad', Math.sign(this.x - t.x) * 0.5 || 0.5, 1); return; }
    for (const f of b.faror) {
      const p = this.faraNu(f); if (!p.pa) continue;
      const tr = f.typ === 'geyser' ? Math.abs(this.x - p.x) < 2.6 && this.y < f.y + p.h : Math.hypot(this.x - p.x, this.y - p.y) < KROPP * 0.8 + f.r;
      if (tr) { this.stot(f.typ, Math.sign(this.x - p.x) || 1, 0.5); return; }
    }
  }

  // ---- vinschen: ner till den som väntar, upp av sig själv när kroken fäst ----
  kanTa() { const l = this.b.mal.filter((m) => m.lage === 'vantar' && !['fire', 'ring', 'flag'].includes(m.vem)); if (this.b.get?.lage === 'vantar') l.push(this.b.get); return l; }
  vinschen(dt) {
    const { e } = this;
    if (this.lage === 'inne' || this.lage === 'hink') return;
    if (this.lage === 'bar') { this.L += (HANG - this.L) * Math.min(1, dt * 2); return; }
    if (this.lage === 'upp') { this.hissa(dt); return; }
    const k = this.krok, mark = this.markY(k.x);
    if (this.last) {                                 // lådan sänks mot platsen
      if (k.y - 1.3 > mark) { if (this.L < e.vajer) this.L = Math.min(e.vajer, this.L + e.vinsch * 0.8 * dt); return; }
      const p = this.b.plats, m = this.last, ratt = Math.abs(k.x - p.x) < 4.5;
      this.last = null; this.lage = 'upp'; m.lage = ratt ? 'klar' : 'vantar';
      m.x = ratt ? p.x - 3 + p.n * 3 : klamp(k.x, 14, this.b.till - 12); m.y = this.markY(m.x);
      if (ratt) { p.n++; this.tagna++; this.sag('lada', m); } else this.sag('fel', m);
      return;
    }
    if (k.y - 0.3 <= mark) this.L = Math.max(1, this.L - 5 * dt); else if (this.L < e.vajer) this.L = Math.min(e.vajer, this.L + e.vinsch * dt);
    const m = this.kanTa().find((q) => Math.hypot(this.malX(q) - k.x, this.malY(q) + 1.3 - k.y) < e.krok);
    this.narM = m || null; this.nara = m ? this.nara + dt : Math.max(0, this.nara - dt * 2);
    if (m && this.nara > 0.3) { this.last = m; m.lage = 'hanger'; this.nara = 0; this.narM = null; this.lage = 'upp'; this.sag('fast', m); }
  }
  hissa(dt) {
    const m = this.last, slut = m?.vem === 'crate' ? HANG : 1;
    this.L = Math.max(slut, this.L - this.e.vinsch * 1.15 * dt);
    if (this.L > slut + 0.01) return;
    if (m?.vem === 'crate') { this.lage = 'bar'; return; }
    if (m) { m.lage = 'ombord'; this.last = null; this.ombord.push(m); if (m.gomd) this.getter++; else this.tagna++; this.sag('ombord', m); }
    this.lage = 'inne';
  }

  // ---- vatten mot bränder, ringar vid uppvisningen ----
  vattnet(dt) {
    const k = this.krok, s = this.b.sjo;
    if (this.b.typ === 'water' && this.vatten < 1 && Math.abs(k.x - s.x) < s.r && k.y < 0.5) { this.vatten = Math.min(1, this.vatten + dt * 1.8); if (this.vatten >= 1) this.sag('full', k); }
    if (!this.droppar.length) return;
    for (const d of this.droppar) {
      if (d.skarm) { d.vy = Math.max(-7, d.vy - G * dt); d.vx += (this.vinden() * 0.35 - d.vx) * Math.min(1, dt * 1.6); } else d.vy -= G * dt;
      d.x += d.vx * dt; d.y += d.vy * dt;
      const m = this.markY(d.x); if (d.y > m) continue;
      d.dod = true; const forr = this.tagna;
      for (const q of this.b.mal) if (q.lage === 'vantar' && Math.abs(q.x - d.x) < (d.skarm ? 3.6 : 4.2)) { q.lage = 'klar'; this.tagna++; if (d.skarm) q.lx = d.x; this.sag(d.skarm ? 'levererat' : 'slackt', q); break; }
      this.sag('plask', { x: d.x, y: m, skarm: d.skarm, ratt: this.tagna > forr });
    }
    this.droppar = this.droppar.filter((d) => !d.dod);
  }
  ringar() {
    if (this.b.typ !== 'show') return;
    for (const m of this.b.mal) if (m.lage === 'vantar' && Math.abs(m.x - this.x) < 1.4) { m.lage = 'klar'; if (Math.abs(m.y - this.y) < 4) { this.tagna++; this.sag('ring', m); } else { m.miss = true; this.sag('miss', m); } }
  }

  // ---- landa hemma ----
  landa() {
    if (!this.lyftat) return;
    const under = this.y - FOT - this.markY(this.x);
    if (under > 1) this.uppe = true;
    if (Math.abs(this.x) > 8.5 || under > 0.02) return;
    const fart = -this.vy; this.y = FOT; this.vy = Math.max(0, this.vy);
    if (this.uppe) {
      this.uppe = false;
      const grans = (this.b.typ === 'stretcher' ? B.SVARIGT.bar : B.SVARIGT.mjuk) * this.e.mjuk;
      this.landning = { fart, mjuk: fart <= grans && Math.abs(this.vx) < 9 }; this.sag('land', this.landning);
      this.paket = this.fulltPaket;
      if (this.lage !== 'ner' && (this.b.typ === 'show' ? this.kvar() === 0 : this.allaMed())) { for (const m of this.ombord) m.lage = 'klar'; this.avsluta(true); return; }
    }
    if (!this.hall) { this.vx = 0; this.lyftat = false; }
  }
  avsluta(ok) {
    const show = this.b.typ === 'show', T = B.LANG.stj, n = this.tagna;
    const s = this.b.typ === 'long' ? { klarat: n >= T[0], mjuk: n >= T[1], snabb: n >= T[2] } : show ? { klarat: ok, mjuk: ok && this.tagna >= 7, snabb: ok && this.tagna >= 9 }
      : { klarat: ok, mjuk: ok && this.stotar === 0 && !!this.landning?.mjuk, snabb: ok && (this.par == null || this.t <= this.par * this.e.tid) };
    this.klar = { ok, s, st: this.b.typ === 'long' ? T.filter((q) => n >= q).length : ok ? 1 + (s.mjuk ? 1 : 0) + (s.snabb ? 1 : 0) : 0, t: this.t, vilka: this.ombord.map((m) => m.vem), raddade: this.ombord.filter((m) => arPassagerare(m.vem)).length, getter: this.getter, tagna: this.tagna, stotar: this.stotar, landning: this.landning };
    this.sag('klar', this.klar);
  }
}

// ---- autopiloten: ger partiderna, provar att varje bana går att klara och spelar åt balansagenten ----
export function pilot(f, skick = 1, R = () => 0.5) {
  const { b, e } = f, M = (f.minne ||= { nasta: 0, fel: 0, get: skick > 0.8 && !!b.get && R() > 0.5 });
  if (f.t > M.nasta) { M.nasta = f.t + 0.4 + R() * 0.5; M.fel = (R() - 0.5) * 2 * (1 - skick); }
  const get = M.get && b.get.lage === 'vantar' && f.lage !== 'bar', till = get ? { x: b.get.x, y: b.get.y, vad: 'goat' } : f.malNu();
  const dx = till.x - f.x, r = Math.sign(dx) || 1;
  // vinschen ute: håll kroken över målet
  if (f.vinschar()) {
    const k = f.krok; f.hall = false;
    f.sid = klamp((till.x - (k.x * 0.35 + f.x * 0.65)) * 0.28 - f.vx * 0.06 - f.vinden() * 0.55 / (Math.min(e.fart, VINSCHFART) * 0.5) + M.fel * 0.35, -1, 1);
    if (f.lage === 'ner' && f.L >= e.vajer - 0.1) f.hall = f.krok.y < till.y + 1;
    return;
  }
  // högsta hindret framför
  let hogt = 0, gas = 1; const slut = Math.min(22, Math.abs(dx)), hinder = (q, h) => {       // hinder q enheter fram, h högt: stig i tid eller sakta in
    hogt = Math.max(hogt, h); const upp = h + 3.2 - f.y;
    if (q > 0 && upp > 0) gas = Math.min(gas, Math.max(0, q - 4.2) / (upp / (e.lyft * 0.8) + 0.25) / e.fart);
  };
  for (let q = -3; q <= slut + 1; q++) hinder(q, f.markY(f.x + q * r));
  for (const t of b.trad) { const q = (t.x - f.x) * r; if (q > -4 && q < Math.min(22, slut + 4)) hinder(q, t.y + t.h - 1); }
  const hang = f.lage === 'bar' || f.lage === 'hink' ? 5 : 0;
  let y = hogt + 5.5 + hang + M.fel * 2.5, broms = 1;
  for (const q of b.faror) {
    const p = f.faraNu(q), d = ((q.per ? q.x : p.x) - f.x) * r; if (d < -5 || d > 20) continue;
    if (q.typ === 'geyser') y = Math.max(y, q.y + 15); else if (q.typ === 'snow') { if (d > 3.5 && d < 12 && p.q > 0.25 && R() < 0.4 + skick) broms = -0.1; } else if (q.y0 - f.y > 3.5 && q.y0 - hogt > 13.5 + hang) y = Math.min(y, q.y0 - 9.5); else { y = Math.max(y, q.y0 + 9.5); if (d > 1 && f.y < q.y0 + 6) gas = Math.min(gas, Math.max(0, d - 7) / 12); }
  }
  let sid = klamp(dx / (7 * Math.max(1, e.fart / 16)), -1, 1) * Math.min(broms, gas);
  if (b.typ === 'show') { if (till.vad !== 'hem') y = Math.max(till.y + M.fel * 5, gas < 1 ? hogt + 4.5 : 0); sid = klamp(dx / 6, -1, 1); if (till.vad !== 'hem' && Math.abs(till.y - f.y) > Math.abs(dx) * 0.6 + 1.5) sid *= 0.25; if (sid * r > gas) sid = gas * r; }
  if (till.vad === 'hem') { if (Math.abs(dx) < 6.5 && Math.abs(f.vx) < 6) y = -5; }
  else if (till.vad === 'sjo') { if (Math.abs(dx) < b.sjo.r - 2.5) y = f.krok.y < 0.2 ? 6.6 : 5; }
  else if (till.vad === 'fire') { const fall = Math.sqrt(2 * Math.max(1, f.krok.y - till.y) / G) * 0.8; if (Math.abs(f.krok.x + f.vx * 0.55 * fall - till.x) < 1.6 + (1 - skick) * 2.5) f.knapp(); }
  else if (till.vad === 'flag') {
    const fall = Math.max(0, f.y - 2 - till.y) / 7, lander = f.x + f.vx * 0.36 + f.vinden() * 0.35 * Math.max(0, fall - 0.6);
    if (Math.abs(dx) < 9) sid *= 0.45;
    if (Math.abs(lander - till.x) < 1.2 + (1 - skick) * 3 && !f.droppar.length) f.knapp();
  } else if (b.typ !== 'show') {
    const over = till.y + (till.vad === 'plats' ? 12 : 11); y = Math.abs(dx) > 7 ? Math.max(y, over) : over;
    if (Math.abs(dx) < 2.2 + (1 - skick) && Math.abs(f.vx) < 3.5 && Math.abs(f.y - y) < 3.5) f.knapp();
  }
  f.sid = klamp(sid - f.vinden() * 0.8 / e.fart, -1, 1); f.hall = !f.lyftat || f.y + f.vy * 0.25 < y;
  if (y < 0 && b.typ === 'stretcher' && f.y - FOT < 4.5 && skick > 0.5) f.hall = f.vy < -3.1;                 // sätt ner båren varsamt
}
export function flygSjalv(o, e = egenskaper(), skick = 1, R = () => 0.5, max = 240) {
  const f = new Flygning(o, e); f.par = o.par ?? null;
  for (let n = 0; !f.klar && f.t < max; n++) { if (n % 3 === 0) pilot(f, skick, R); f.steg(1 / 30); }
  if (!f.klar) { f.fast = true; f.avsluta(false); }
  return f;
}
const parer = new Map();
export function partid(o) { const n = [o.omr, o.typ, o.fro, o.svar, o.antal].join(); if (!parer.has(n)) parer.set(n, Math.ceil(flygSjalv(o).t * B.SVARIGT.partid + 4)); return parer.get(n); }
