// Basen uppe på hyllan: husen, plattan, besättningen som går omkring och helikoptern som väntar.
import { T, Form, rita, led, blanda, slang, TAU } from './form.js';
import { helikopter } from './hangar.js';
import { varelse, ror } from './levande.js';
import { hus, husRor, tomt, stallning } from './bygd.js';
import * as L from './landskap.js';
import { Smul } from './luft.js';
import { slump } from './bana.js';
export const TOMT = { beacon: [-8.2, -27], observatory: [0.4, -28.5], tower: [8.6, -26], weather: [-8.8, -17.5], cabin: [0, -19], radio: [8, -16.5], hangar: [-8, -7.5], medbay: [8.4, -7.5], workshop: [-8, 2.5], kitchen: [8, 2.5], goatpen: [0, 9.5] };
const HOJD = { beacon: 7, observatory: 4.5, tower: 7, weather: 4.6, cabin: 4, radio: 5, hangar: 3.8, medbay: 4, workshop: 3.4, kitchen: 4.4, goatpen: 2.6 }, PLATTA = [0, -4.4], V3 = new T.Vector3(), mot = (a, b, k) => a + (b - a) * Math.min(1, k);
const STIG = [[-4.6, -4], [4.6, -4], [4.4, 3.4], [0, 4.4], [-4.4, 3.4], [-4.4, -12], [4.4, -12], [0, -12.6], [-4, -22], [4.4, -22]];

export class Hemvy {
  constructor(bas) {
    const tim = new Date().getHours(), natt = globalThis.kvall == null ? tim >= 21 || tim < 6 : globalThis.kvall, b = this.b = { omr: 'meadows', fran: -60, till: 60, fro: 4, typ: 'hem', hojd: [0, 0] }, H = this.H = L.stamning({ omr: 'meadows', natt }), s = this.scen = new T.Scene(); this.bas = bas; this.t = 0; this.zoom = null;
    s.background = L.himmel(H); s.fog = new T.Fog(H.c, 130, 420); this.kam = new T.PerspectiveCamera(30, 0.5, 1, 460); this.ljus = L.belys(s, H, 27); this.ljus.sol.position.set(-20, 30, 20); this.ljus.sol.target.position.set(0, 0, -9);
    s.add(this.hyllan(H)); s.add(L.dalen(H)); this.moln = L.moln(b, H, 9); this.moln.children.forEach((m, i) => { m.position.set((i - 4) * 15, -13 - (i % 3) * 2, -48 - (i % 4) * 22); }); s.add(this.moln); if (natt) for (const [x, z] of [[-3, 4], [4, -13]]) { const l = new T.PointLight('#ffca7a', 110, 26, 1.5); l.position.set(x, 6, z); s.add(l); }
    const p = L.plattan(); p.scale.set(0.5, 1, 0.5); p.position.set(PLATTA[0], 0.02, PLATTA[1]); s.add(p); this.strut = L.strut(); this.strut.scale.setScalar(0.9); this.strut.position.set(-4.6, 0, -9.4); s.add(this.strut);
    this.flagg = led(4.7, 0, -9.6, rita((q) => q.ror(0, 0, 0, 0.11, 0.08, 5.4, 6, '#fbe9cb').boll(0, 5.45, 0, 0.16, 0.16, 0.16, '#f2b632', 6, 4))); s.add(this.flagg); this.smul = new Smul(s, 120); this.husen = {}; this.folk = []; this.uppdatera();
  }
  hyllan(H) {
    const f = new Form(0.05), R = slump(9), G = L.LAND.meadows, y0 = (x, z) => { const u = x / 15.5, v = (z + 9) / 24, r = Math.sqrt(u * u + v * v) + Math.sin(Math.atan2(v, u) * 5) * 0.045; return r < 1 ? 0 : -Math.min(26, (r - 1) * (r > 1.12 ? 95 : 34)) + Math.sin(x * 1.3 + z) * 0.5; }, n = 30, P = [];
    for (let j = 0; j <= n; j++) { const rad = []; for (let i = 0; i <= n; i++) { const x = -25 + i * 50 / n + (R() - 0.5) * 0.9, z = -44 + j * 72 / n + (R() - 0.5) * 1.1; rad.push([x, y0(x, z), z]); } P.push(rad); }
    const stig = (x, z) => Math.hypot(x, z + 4.4) < 6.4 || (Math.abs(x) < 1.3 && z > -24 && z < 8) || (Math.abs(z - 3) < 1.1 && Math.abs(x) < 6) || (Math.abs(z + 12.4) < 1.1 && Math.abs(x) < 7), farg = (a, b, c) => { const y = (a[1] + b[1] + c[1]) / 3, x = (a[0] + b[0] + c[0]) / 3, z = (a[2] + b[2] + c[2]) / 3; if (y < -1.2) return (Math.floor(x * 3 + z) & 1) ? G.k : blanda(G.k, '#2b2f45', 0.14); if (stig(x, z)) return (Math.floor(x + z * 2) & 1) ? '#dcc79a' : '#d3bb8b'; return G.g[Math.abs(Math.floor(x * 5 + z * 3)) % 3]; };
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = P[j][i], b = P[j][i + 1], c = P[j + 1][i + 1], d = P[j + 1][i]; if ((i + j) & 1) { f.yta(farg(a, d, c), a, d, c); f.yta(farg(a, c, b), a, c, b); } else { f.yta(farg(a, d, b), a, d, b); f.yta(farg(b, d, c), b, d, c); } }
    for (let i = 0; i < 46; i++) { const a = R() * TAU, r = 0.9 + R() * 0.06, x = Math.cos(a) * 15.5 * r, z = Math.sin(a) * 24 * r - 9; if (z > 9 && Math.abs(x) < 9) continue; if (i % 5 === 0) L.sten(f, x, 0, z, 0.5 + R() * 0.6, G.k); else L.trad(f, 'meadows', x, 0, z, 2 + R() * 2.2, i); }
    for (let i = 0; i < 60; i++) { const x = (R() - 0.5) * 27, z = -31 + R() * 44; if (stig(x, z) || y0(x, z) < 0 || Object.values(TOMT).some(([hx, hz]) => Math.hypot(hx - x, hz - z) < 3.4)) continue; f.vid(x, 0, z, () => f.lada(0, 0, 0, 0.13, 0.32, 0.13, ['#e8688a', '#fff3df', '#f2b632', '#a8cc78'][i % 4], 0.4)); }
    void H; return f.del();
  }
  // läs av basen: nya hus, ny helikopter, nya i laget
  uppdatera() {
    const { bas } = this, S = bas.S, s = this.scen;
    for (const k in TOMT) { const n = bas.nv(k), bygg = S.byggs.some((q) => q.k === k), vet = `${n}|${bygg}`, h = this.husen[k]; if (h?.vet === vet) continue; const nytt = h && n > 0; if (h) { s.remove(h.g); slang(h.g); } const g = n ? hus(k, n) : bygg ? led(0, 0, 0, stallning()) : bas.finns(k) ? led(0, 0, 0, tomt(k === 'goatpen' ? 5 : 3.6)) : new T.Group(); if (!g.userData.snurr) g.userData = { snurr: [], djur: [], gunga: [] }; g.position.set(TOMT[k][0], 0.02, TOMT[k][1]); s.add(g); this.husen[k] = { g, vet, bygg }; if (nytt) this.fira(k); }
    const hv = [S.heli, S.lack, S.hjalm, S.ager.includes('goldhook')].join(); if (hv !== this.hv) { if (this.helin) { s.remove(this.helin); slang(this.helin); } this.hv = hv; const g = this.helin = helikopter(bas.nv(S.heli) ? S.heli : 'bumble', { lack: S.lack, hjalmar: S.hjalm, krok: S.ager.includes('goldhook') ? 'gold' : 'stal' }); g.scale.setScalar(0.92); g.position.set(PLATTA[0], 1.6, PLATTA[1]); g.rotation.y = -0.62; s.add(g); }
    if (this.fv !== S.vimpel) { this.fv = S.vimpel; if (this.duk) this.flagg.remove(this.duk); this.duk = led(0, 5.2, 0, vimpeln(S.vimpel)); this.flagg.add(this.duk); }
    const vill = bas.folk().filter((k) => !bas.ute(k)); this.folk = this.folk.filter((q) => { if (vill.includes(q.k)) return true; s.remove(q.g); slang(q.g); return false; }); vill.forEach((k, i) => { if (this.folk.some((q) => q.k === k)) return; const g = varelse(k), p = STIG[(i * 3 + 1) % STIG.length]; g.position.set(p[0], 0.03, p[1]); g.scale.multiplyScalar(0.95); s.add(g); this.folk.push({ k, g, vila: 1 + i, till: null }); });
  }
  fira(k) { const [x, z] = TOMT[k]; this.pop = { k, t: 0 }; this.smul.skur(18, x, 0.4, z + 1, 6, ['#e6d6b4', '#d8c9a4'], { upp: 0.4, vax: 1.8, s: 0.6, broms: 2 }); this.smul.skur(34, x, HOJD[k], z, 7, ['#d9533b', '#f2b632', '#5fa8a0', '#fbe9cb', '#e98aa0'], { g: 7, s: 0.2, liv: 1.8, golv: 0.2 }); }
  // kameran åker till ett hus (eller helikoptern) och tillbaka
  titta(k) { this.zoom = k; }
  steg(dt) {
    this.t += dt; const t = this.t; for (const k in this.husen) { const h = this.husen[k]; husRor(h.g, t, dt); if (h.bygg && Math.random() < dt * 3) this.smul.ny(TOMT[k][0] + (Math.random() - 0.5) * 3, 1.4, TOMT[k][1] + 1.5, 0, 1.5, 0, 0.8, 0.3, '#e6d6b4', { vax: 1.6 }); if (this.pop?.k === k) { this.pop.t += dt; const q = Math.min(1, this.pop.t * 2.2); h.g.scale.set(1, 0.3 + 0.7 * (q < 1 ? 1 + Math.sin(q * Math.PI) * 0.35 - (1 - q) * 0.6 : 1), 1); if (q >= 1) { h.g.scale.setScalar(1); this.pop = null; } } }
    this.helin.userData.snurra(dt, 0.12); this.strut.userData.strut.rotation.set(0, 0.5 + Math.sin(t * 0.4) * 0.3, -0.55 + Math.sin(t * 3) * 0.08); this.duk.rotation.y = 0.3 + Math.sin(t * 1.9) * 0.25; this.moln.children.forEach((m) => { m.position.x += m.userData.v * dt * 0.7; if (m.position.x > 66) m.position.x = -66; });
    for (const q of this.folk) { const { g } = q; if (q.till) { const ex = q.till[0] - g.position.x, ez = q.till[1] - g.position.z, l = Math.hypot(ex, ez); if (l < 0.2) { q.till = null; q.vila = 2 + Math.random() * 5; q.gor = Math.random() < 0.4 ? 'vinka' : Math.random() < 0.4 ? 'jobba' : 'sta'; } else { const v = Math.min(l, dt * 1.9); g.position.x += ex / l * v; g.position.z += ez / l * v; const a = Math.atan2(ex, ez), d = ((a - g.rotation.y + Math.PI * 3) % TAU) - Math.PI; g.rotation.y += d * Math.min(1, dt * 7); ror(g, 'ga', t); } } else { ror(g, q.gor || 'sta', t); g.rotation.y = mot(g.rotation.y, 0.1, dt * 2); if ((q.vila -= dt) < 0) { const n = STIG[Math.floor(Math.random() * STIG.length)]; q.till = [n[0] + (Math.random() - 0.5) * 1.6, n[1] + (Math.random() - 0.5) * 1.2]; } } }
    this.smul.steg(dt); this.kamera(dt);
  }
  kamera(dt) {
    const z = this.zoom, p = z === 'heli' ? [PLATTA[0], 1.6, PLATTA[1]] : z ? [TOMT[z][0], HOJD[z] * 0.42, TOMT[z][1]] : null, V = z ? (z === 'heli' ? 15 : 17) : Math.max(53, 25.5 / this.kam.aspect), mal = z ? [p[0], p[1] - V * 0.17, p[2]] : [0, -1.5, -9.5]; const k = this.K ||= { x: mal[0], y: mal[1], z: mal[2], V }, q = dt * 3.6; k.x = mot(k.x, mal[0], q); k.y = mot(k.y, mal[1], q); k.z = mot(k.z, mal[2], q); k.V = mot(k.V, V, q);
    const D = k.V / 2 / Math.tan(15 * Math.PI / 180), lu = z === 'heli' ? 0.3 : 0.6; this.lu = mot(this.lu ?? lu, lu, q); const sv = Math.sin(this.t * 0.16) * 0.045; this.kam.position.set(k.x + Math.sin(sv) * D, k.y + Math.sin(this.lu) * D, k.z + Math.cos(this.lu) * D); this.kam.lookAt(k.x, k.y, k.z);
  }
  plats(x, y, z) { V3.set(x, y, z).project(this.kam); return { x: (V3.x + 1) / 2 * innerWidth, y: (1 - V3.y) / 2 * innerHeight }; }
  over(k) { return k === 'heli' ? this.plats(PLATTA[0], 4.2, PLATTA[1]) : this.plats(TOMT[k][0], this.bas.nv(k) ? HOJD[k] : 1.9, TOMT[k][1]); }
  // vad finns under fingret?
  traff(x, y) { let b = null, bast = 62; const prov = (k, px, py, pz, r = 1) => { const p = this.plats(px, py, pz), d = Math.hypot(p.x - x, p.y - y) / r; if (d < bast) { bast = d; b = k; } }; for (const k in TOMT) if (this.bas.finns(k)) prov(k, TOMT[k][0], HOJD[k] * 0.35, TOMT[k][1]); prov('heli', PLATTA[0], 1.6, PLATTA[1], 1.2); return b; }
}
export const vimpeln = (sort) => rita((f) => { const [a, b, c] = { classic: ['#d9533b', '#fbe9cb', '#f2b632'], goat: ['#5f8a5a', '#fbe9cb', '#fbe9cb'], wave: ['#3f7fb0', '#fbe9cb', '#8fdcf0'], sun: ['#f2b632', '#d9533b', '#fff2b8'], crown: ['#6b3f6d', '#f2b632', '#f2b632'] }[sort] || ['#d9533b', '#fbe9cb', '#f2b632']; f.skiva([[0.05, 0], [2.7, -0.75], [0.05, -1.5]], 0.07, a, b); if (sort === 'goat') f.vid(0.75, -0.75, 0, () => f.boll(0, 0, 0, 0.32, 0.3, 0.12, c, 7, 4).lada(-0.16, 0.22, 0, 0.07, 0.3, 0.1, c).lada(0.16, 0.22, 0, 0.07, 0.3, 0.1, c)); else if (sort === 'wave') for (let i = 0; i < 3; i++) f.lada(0.45 + i * 0.5, -0.85 + (i % 2) * 0.16, 0, 0.42, 0.2, 0.12, i % 2 ? b : c); else if (sort === 'crown') f.vid(0.8, -0.95, 0, () => f.skiva([[-0.45, 0], [0.45, 0], [0.5, 0.5], [0.22, 0.22], [0, 0.55], [-0.22, 0.22], [-0.5, 0.5]], 0.12, c)); else { f.boll(0.8, -0.75, 0, 0.34, 0.34, 0.12, c, 9, 4); if (sort === 'sun') for (let i = 0; i < 8; i++) f.vid(0.8, -0.75, 0, () => f.lada(0, 0.42, 0, 0.09, 0.16, 0.1, c), 0, 0, i / 8 * TAU); else f.lada(0.8, -0.95, 0, 0.12, 0.4, 0.14, a).lada(0.8, -0.81, 0, 0.4, 0.12, 0.14, a); } });
