// Bergen: färger per område, terrängen runt flygstråket, skog, vatten, himmel och det som väntar där ute.
import { T, Form, rita, led, blanda, LJUS, MATT, TAU } from './form.js';
import { markVid, slump } from './bana.js';

// g = gräs (3 toner), k = klippa, t = topp/snö, h = himmel uppifrån och ner, f = fjärran berg, v = vatten, s = sol, sk = skugga
export const LAND = {
  meadows: { g: ['#8db866', '#7aa95a', '#6b9a52'], k: '#b89a78', t: '#e9d9a8', h: ['#6fa9bd', '#f5dcae', '#f6b285'], f: ['#8a9fae', '#b7a6ac', '#dcb4a0'], v: '#5fa8b8', s: '#ffe0a8', sk: '#7a86a8' },
  forest: { g: ['#6b9450', '#5b8547', '#4c7640'], k: '#8f7a62', t: '#7a9a58', h: ['#5d95a0', '#f0d79c', '#f0a267'], f: ['#6d8f86', '#94a08a', '#cfab86'], v: '#4f97a0', s: '#ffd694', sk: '#66789a' },
  lake: { g: ['#92b574', '#7da667', '#6b965c'], k: '#a99c90', t: '#d8cfa8', h: ['#5c9cc0', '#f3e3c4', '#f7c09a'], f: ['#7c9ab8', '#a9a9bf', '#d9b7b0'], v: '#3f93ad', s: '#ffe6bb', sk: '#7488b0' },
  glacier: { g: ['#f4f1ee', '#e4eaf0', '#d5e0ea'], k: '#8a95ab', t: '#ffffff', h: ['#6d9ccb', '#e3dbe8', '#f8c3b0'], f: ['#8aa4c8', '#b3b4d2', '#e0bfc8'], v: '#66b4cc', s: '#ffe8d6', sk: '#7d8cc0' },
  volcano: { g: ['#8a7a58', '#7a6b50', '#6b5d4a'], k: '#5b4d50', t: '#9a5a48', h: ['#6d6a94', '#f0b27a', '#ee7f55'], f: ['#6a5f7e', '#96707c', '#c98068'], v: '#5fb0a0', s: '#ffc58a', sk: '#6a5a88' },
  coast: { g: ['#a3b86c', '#90a861', '#7d9756'], k: '#cbb9a0', t: '#ece0c4', h: ['#4f9fc8', '#e6eee0', '#fbd2a4'], f: ['#7fa8c4', '#a8bccb', '#dcccc0'], v: '#2f94b4', s: '#fff0cc', sk: '#6f8ab4' },
};
export function stamning({ omr, natt, storm, dimma }) {
  const L = LAND[omr]; let [a, b, c] = L.h, sol = L.s, ljus = 1; const sk = L.sk;
  if (storm) { a = blanda(a, '#3c4358', 0.72); b = blanda(b, '#7a7f90', 0.7); c = blanda(c, '#a79a94', 0.6); sol = '#dcd8e0'; ljus = 0.72; }
  if (natt) { a = '#171d3c'; b = '#36406e'; c = '#7a6187'; sol = '#b9c8f4'; ljus = 0.62; }
  if (dimma) { a = blanda(a, '#e6ded2', 0.55); b = blanda(b, '#e6ded2', 0.7); c = blanda(c, '#eadfd0', 0.7); if (natt) { a = '#39415f'; b = '#5b6285'; c = '#807a98'; } }
  return { a, b, c, sol, ljus, sk, dimma, natt };
}
export function himmel(H) {
  const d = document.createElement('canvas'); d.width = 4; d.height = 256; const x = d.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, H.a); g.addColorStop(0.42, H.b); g.addColorStop(0.7, H.c); g.addColorStop(1, H.c); x.fillStyle = g; x.fillRect(0, 0, 4, 256);
  const t = new T.CanvasTexture(d); t.colorSpace = T.SRGBColorSpace; return t;
}
// Ljuset i en scen. skugg = halva sidan på skuggkartans ruta
export function belys(scen, H, skugg = 34) {
  const hemi = new T.HemisphereLight(blanda('#fff3df', H.natt ? '#7d8cd0' : '#fff3df', 0.7), H.sk, 1.75 * (H.natt ? 1.15 : 0.8 + H.ljus * 0.2)), sol = new T.DirectionalLight(H.sol, 2.5 * H.ljus);
  sol.position.set(-16, 26, 22); sol.castShadow = true; sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -skugg, right: skugg, top: skugg, bottom: -skugg, near: 1, far: 110 }); sol.shadow.bias = -0.0015; sol.shadow.normalBias = 0.05; scen.add(hemi, sol, sol.target); return { hemi, sol };
}

// ---- växter och sten ----
const gran = (f, x, y, z, h, c, sno) => f.vid(x, y, z, () => { f.ror(0, -0.3, 0, h * 0.05, h * 0.04, h * 0.3, 5, '#7a5238'); for (let i = 0; i < 3; i++) { const r = h * (0.27 - i * 0.065), y0 = h * (0.16 + i * 0.25); f.ror(0, y0, 0, r, i === 2 ? 0 : r * 0.25, h * 0.36, 6, blanda(c, '#ffe9a8', i * 0.09), c, i); if (sno) f.ror(0, y0 + h * 0.18, 0, r * 0.62, i === 2 ? 0 : r * 0.24, h * 0.185, 6, '#f7f6f4', '#f7f6f4', i); } }, 0, x, 0);
const lov = (f, x, y, z, h, c) => f.vid(x, y, z, () => f.ror(0, -0.3, 0, h * 0.07, h * 0.05, h * 0.5, 5, '#8a5f40').boll(0, h * 0.62, 0, h * 0.32, h * 0.36, h * 0.32, c, 7, 5).boll(h * 0.17, h * 0.45, h * 0.06, h * 0.2, h * 0.2, h * 0.2, blanda(c, '#2b2f45', 0.12), 6, 4), 0, x, 0);
const torr = (f, x, y, z, h) => f.vid(x, y, z, () => { f.ror(0, -0.3, 0, h * 0.07, h * 0.02, h, 5, '#4a3c40'); for (const [a, s, q] of [[0.9, 0.5, 0.45], [-0.8, 0.62, 0.4], [0.6, 0.76, 0.25]]) f.vid(0, h * s, 0, () => f.ror(0, 0, 0, h * 0.035, 0.01, h * q, 4, '#5b484c'), 0, 0, a); }, 0, x, 0);
const sten = (f, x, y, z, s, c) => f.boll(x, y + s * 0.2, z, s, s * 0.7, s * 0.85, c, 6, 4);
const trad = (f, omr, x, y, z, h, i = 0) => { const L = LAND[omr]; if (omr === 'meadows') (i % 3 ? lov : gran)(f, x, y, z, h, i % 3 ? ['#7fae4c', '#d99a3c', '#93b850'][i % 3] : '#4f8a5a'); else if (omr === 'forest') gran(f, x, y, z, h, ['#3f7a4c', '#4c8a4a', '#35694a'][i % 3]); else if (omr === 'lake') (i % 2 ? gran : lov)(f, x, y, z, h, i % 2 ? '#4a8a62' : '#c98a3c'); else if (omr === 'glacier') gran(f, x, y, z, h, '#4a7f78', true); else if (omr === 'volcano') (i % 3 === 0 ? gran : torr)(f, x, y, z, h, '#5b7a48'); else gran(f, x, y, z, h, '#5a8a52'); void L; };

// ---- terrängen ----
const RADER = [26, 17, 10, 5.5, 2.2, -2.2, -5, -9, -14, -20, -28, -38, -50, -66];
const mjuk = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const vagor = (x, z, f) => (Math.sin(x * 0.083 + z * 0.05 + f) + Math.sin(x * 0.19 - z * 0.12 + f * 2.1) * 0.5 + Math.sin(x * 0.041 + z * 0.17 + f * 0.7) * 0.8) / 2.3;
export function hojd(b, x, z) {
  const m = markVid(b, x), f = b.fro % 17, s = b.sjo, iSjo = s ? 1 - mjuk(s.r - 1, s.r + 4, Math.abs(x - s.x)) : 0;
  if (Math.abs(z) <= 2.3) return m;
  const bas = 1 - mjuk(9, 24, Math.abs(x));
  if (z > 0) return m - (z - 2) * (0.42 + 0.1 * vagor(x, z, f)) * (1 - iSjo) * (1 - bas * 0.8) - bas * mjuk(9, 20, z) * (b.omr === 'coast' ? 2 : 5);
  const d = -z - 2.2, hav = b.omr === 'coast' || (b.omr === 'lake' && b.typ === 'boat'), hog = { meadows: 0.3, forest: 0.34, lake: 0.12, glacier: 0.62, volcano: 0.42, coast: 0 }[b.omr];
  const flat = Math.max(bas, iSjo) * (1 - mjuk(12, 34, d)), inat = m + (vagor(x, z, f) * 5 + d * hog) * mjuk(0, 16, d) * (1 - flat);
  if (hav) return inat + (-9 - inat) * mjuk(12 + bas * 24, 30 + bas * 24, d); return iSjo ? inat + (-3 - inat) * iSjo * (1 - mjuk(20, 40, d)) : inat;
}
export function terrang(b) {
  const L = LAND[b.omr], f = new Form(0.05), R = slump(b.fro + 5), x0 = b.fran - 34, n = Math.ceil((b.till + 60 - x0) / 2.4), rutnat = [], blott = b.sjo || b.omr === 'coast';
  for (let j = 0; j < RADER.length; j++) { const rad = []; for (let i = 0; i <= n; i++) { const x = x0 + i * 2.4 + (R() - 0.5) * 1.2, z = RADER[j] + (Math.abs(RADER[j]) > 3 ? (R() - 0.5) * 2 : 0); rad.push([x, hojd(b, x, z), z]); } rutnat.push(rad); }
  const farg = (p, q, r) => { const ux = q[0] - p[0], uy = q[1] - p[1], uz = q[2] - p[2], vx = r[0] - p[0], vy = r[1] - p[1], vz = r[2] - p[2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = ny / Math.hypot(nx, ny, nz), y = (p[1] + q[1] + r[1]) / 3, h = Math.floor(Math.abs(p[0] * 7 + p[2] * 13)) % 3; if (blott && y < 0.05) return blanda(L.t, L.v, y < -1 ? 0.6 : 0.2); if (b.omr === 'glacier') return l < 0.72 ? L.k : L.g[h]; if (l < 0.74) return h ? L.k : blanda(L.k, '#2b2f45', 0.12); if (y > 19) return L.t; return L.g[h]; };
  for (let j = 0; j < rutnat.length - 1; j++) for (let i = 0; i < n; i++) { const a = rutnat[j][i], c = rutnat[j][i + 1], d = rutnat[j + 1][i + 1], e = rutnat[j + 1][i]; if ((i + j) % 2) { f.yta(farg(a, c, d), a, c, d); f.yta(farg(a, d, e), a, d, e); } else { f.yta(farg(a, c, e), a, c, e); f.yta(farg(c, d, e), c, d, e); } }
  const rad = rutnat[0]; for (let i = 0; i < n; i++) f.yta(blanda(L.k, '#2b2f45', 0.2), [rad[i][0], -30, rad[i][2]], [rad[i + 1][0], -30, rad[i + 1][2]], rad[i + 1], rad[i]);
  // växtligheten: glest framför, tätt bakom. Träden man kan slå i står på stråket och är ljusare
  const tat = { meadows: 90, forest: 230, lake: 110, glacier: 80, volcano: 60, coast: 50 }[b.omr], langd = b.till - b.fran + 60;
  for (let i = 0; i < tat * langd / 160; i++) { const x = b.fran - 26 + R() * (langd + 10), z = i % 7 === 0 ? 7 + R() * 7 : -6 - R() ** 1.3 * 42, y = hojd(b, x, z), pa = Math.abs(x) < 19 && z > -19; if (y < 0.5 || pa) continue; if (z > 0) { if (i % 2) sten(f, x, y, z, 0.5 + R() * 0.9, L.k); else f.boll(x, y + 0.3, z, 0.9, 0.7, 0.9, blanda(L.g[2], '#2b2f45', 0.1), 6, 4); } else if (i % 9 === 0) sten(f, x, y, z, 0.8 + R() * 1.8, L.k); else trad(f, b.omr, x, y - 0.1, z, 3 + R() * 4 - z * 0.03, i); }
  if (b.omr !== 'glacier') for (let i = 0; i < langd * 0.5; i++) { const x = b.fran + R() * langd, z = 2 + R() * 5, y = hojd(b, x, z); if (y > 0.4) f.vid(x, y, z, () => f.lada(0, -0.05, 0, 0.12, 0.35 + R() * 0.3, 0.12, i % 5 ? blanda(L.g[0], '#ffe9a8', 0.25) : [`#e8688a`, '#fff3df', '#f2b632'][i % 3], 0.3), 0, i, 0); }
  b.trad.forEach((t, i) => { trad(f, b.omr, t.x, t.y - 0.05, 0, t.h, i); });
  return f.del();
}
// bergskedjorna långt bort
export function fjarran(b, H) {
  const L = LAND[b.omr], g = new T.Group(), R = slump(b.fro + 11), m = (b.fran + b.till) / 2;
  [[-92, 26, 24], [-135, 46, 34], [-190, 74, 50]].forEach(([z, hog, bred], n) => { const f = new Form(0.03), c = blanda(L.f[n], H.natt ? '#2c3560' : H.c, H.natt ? 0.65 : 0.12), sno = blanda('#fff6ea', c, 0.25 + n * 0.15); for (let x = m - 330; x < m + 330; x += bred * (0.45 + R() * 0.3)) { const h = hog * (0.55 + R() * 0.75), w = bred * (0.75 + R() * 0.5), lx = x - w, hx = x + w, tx = x + (R() - 0.5) * w * 0.4, y = -14; f.yta(blanda(c, '#ffe2b0', 0.2), [lx, y, z], [tx, y, z + 9], [tx, y + h + 14, z]).yta(blanda(c, '#2b2f45', 0.13), [tx, y, z + 9], [hx, y, z], [tx, y + h + 14, z]); if (h > hog * 0.75 && b.omr !== 'volcano') { const s = 0.3, P = (q) => q.map((v, i) => [tx, y + h + 14.1, z + 0.1][i] + (v - [tx, y + h + 14, z][i]) * s); f.yta(sno, P([lx, y, z + 0.4]), P([tx, y, z + 9.6]), [tx, y + h + 14.1, z + 0.1]).yta(blanda(sno, c, 0.35), P([tx, y, z + 9.6]), P([hx, y, z + 0.4]), [tx, y + h + 14.1, z + 0.1]); } } const M = new T.Mesh(f.klipp(), new T.MeshBasicMaterial({ vertexColors: true, fog: false })); g.add(M); });
  if (b.omr === 'volcano') { const x = m + 26, z = -88; g.add(rita((f) => { f.ror(x, -8, z, 46, 11, 50, 11, '#5f4a55', '#ff8a3c').ror(x, 38, z, 14, 11.5, 4.5, 11, '#e2563a', '#ffb347'); for (let i = 0; i < 4; i++) f.vid(x, 40, z, () => f.vid(0, 0, 11.5, () => f.lada(0, -20 - i * 4, 7.6, 2.2, 22 + i * 4, 0.6, '#ff7a34'), -0.77), 0, -0.6 + i * 0.42); }, new T.MeshBasicMaterial({ vertexColors: true, fog: false }), false)); }
  return g;
}
export function solen(b, H) {
  const d = document.createElement('canvas'); d.width = d.height = 128; const x = d.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, H.natt ? '#f4f0dc' : '#fffbe8'); g.addColorStop(0.24, H.natt ? '#eee8d0' : '#fff2c2'); g.addColorStop(0.27, H.natt ? 'rgba(200,210,255,.35)' : 'rgba(255,226,150,.55)'); g.addColorStop(1, 'rgba(255,220,150,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const s = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(d), fog: false, depthWrite: false, transparent: true })); s.scale.setScalar(H.natt ? 48 : 90); return s;
}
export function moln(b, H, n = 9) {
  const g = new T.Group(), R = slump(b.fro + 21), c = H.natt ? '#4a5280' : blanda('#fff8ec', H.c, 0.18); for (let i = 0; i < n; i++) { const m = rita((f) => { const k = 3 + Math.floor(R() * 3); for (let j = 0; j < k; j++) f.boll((j - k / 2) * 2.6, R() * 0.8, R() * 1.5, 1.6 + R() * 1.8, 1 + R() * 1.2, 1.6, c, 7, 5); }, MATT, false); m.position.set(b.fran - 30 + (i + R()) * (b.till - b.fran + 90) / n, 34 + R() * 26, -34 - R() * 34); m.userData.v = 0.4 + R() * 0.6; g.add(m); } return g;
}
// vattnet: kantiga vågor
export function vatten(b, x1, x2, z1, z2, farg) {
  const nx = Math.max(6, Math.round((x2 - x1) / 3.2)), nz = Math.max(4, Math.round((z1 - z2) / 4)), g = new T.PlaneGeometry(x2 - x1, z1 - z2, nx, nz).toNonIndexed(); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, new T.MeshLambertMaterial({ color: farg, flatShading: true, transparent: true, opacity: 0.9, emissive: farg, emissiveIntensity: 0.18 })); m.position.set((x1 + x2) / 2, 0, (z1 + z2) / 2); m.receiveShadow = false; const P = g.attributes.position; m.userData.vag = (t, s = 1) => { for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i); P.setY(i, (Math.sin(x * 0.5 + t * 1.6) + Math.sin(z * 0.7 - t * 1.1 + x * 0.2)) * 0.13 * s); } P.needsUpdate = true; }; return m;
}

// ---- sakerna ute i terrängen ----
const KRAM = '#fbe9cb', ROD = '#d9533b', GUL = '#f2b632', TRA = '#b98252', NATT = '#2b2f45';
export const lada3 = () => rita((f) => { f.lada(0, 0, 0, 1.7, 1.4, 1.5, '#c9935a'); for (const y of [0, 1.22]) f.lada(0, y, 0, 1.8, 0.18, 1.6, '#8a5a38'); for (const x of [-0.8, 0.8]) f.lada(x, 0, 0.72, 0.18, 1.4, 0.1, '#8a5a38'); f.vid(0, 0.7, 0.78, () => f.lada(0, -0.08, 0, 1.7, 0.16, 0.06, '#8a5a38'), 0, 0, 0.62).lada(0, 1.4, 0, 0.16, 0.24, 0.16, NATT); });
export const paket3 = () => { const g = new T.Group(); g.add(rita((f) => f.lada(0, -0.4, 0, 0.9, 0.7, 0.8, '#c9935a').lada(0, -0.41, 0, 0.2, 0.73, 0.83, ROD).lada(0, -0.41, 0, 0.93, 0.73, 0.18, ROD))); const s = rita((f) => { f.ror(0, 2, 0, 1.5, 0.25, 0.75, 8, ROD, KRAM); for (let i = 0; i < 8; i += 2) f.vid(0, 2.02, 0, () => f.yta(KRAM, [1.5, 0, 0], [1.06, 0, -1.06], [0.18, 0.75, -0.18], [0.25, 0.75, 0]), 0, i / 8 * TAU); for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) f.vid(0, 0.3, 0, () => f.lada(0, 0, 0, 0.04, 2, 0.04, KRAM), z * 0.5, 0, -x * 0.5); }); g.add(s); g.userData.skarm = s; return g; };
export const lager = () => rita((f) => { f.ror(0, 0.02, 0, 2.6, 2.6, 0.05, 14, KRAM).ror(0, 0.05, 0, 1.9, 1.9, 0.05, 14, ROD).ror(0, 0.08, 0, 1.1, 1.1, 0.05, 14, KRAM).ror(0, 0.11, 0, 0.45, 0.45, 0.05, 10, ROD); f.vid(-2.6, 0, -2.6, () => { f.yta(GUL, [-1.3, 0, 1.2], [0, 1.7, 1.2], [0, 1.7, -1.2], [-1.3, 0, -1.2]).yta(blanda(GUL, NATT, 0.15), [1.3, 0, 1.2], [1.3, 0, -1.2], [0, 1.7, -1.2], [0, 1.7, 1.2]).yta('#7a5238', [-1.3, 0, 1.19], [1.3, 0, 1.19], [0, 1.7, 1.19]); }); f.lada(2.9, 0, -1.6, 0.1, 2.6, 0.1, TRA).lada(3.5, 1.8, -1.6, 1.1, 0.75, 0.05, ROD); });
export const bat = (i = 0) => rita((f) => { const c = [ROD, '#4c86a8', GUL][i % 3]; f.skrov([[-2.2, 0.25, 0.4, 0.7], [-1.2, 0.1, 0.6, 1], [0.8, 0.1, 0.6, 1], [2, 0.35, 0.35, 0.45], [2.6, 0.55, 0.08, 0.08]], 8, (x, u) => (Math.sin(u * TAU) > 0.3 ? TRA : Math.sin(u * TAU) > -0.2 ? KRAM : c)); f.lada(0, 0.5, 0, 3.4, 0.08, 1.5, '#8a5a38'); if (i % 3 === 2) f.lada(1.2, 0.5, 0, 0.12, 3.4, 0.12, TRA).vid(1.1, 1, 0, () => f.skiva([[0, 0], [0, 2.6], [-2.2, 0.2]], 0.04, KRAM, KRAM)); else f.lada(-1.5, 0.55, 0, 0.9, 0.7, 1, KRAM).lada(-1.5, 1.25, 0, 1.1, 0.12, 1.2, c); });
export const ring3 = () => { const m = new T.Mesh(new T.TorusGeometry(3.9, 0.34, 5, 18).toNonIndexed(), new T.MeshLambertMaterial({ color: GUL, emissive: '#d98a1a', emissiveIntensity: 0.35, flatShading: true })); m.geometry.computeVertexNormals(); m.rotation.y = 0.95; return led(0, 0, 0, m); };
export const fagel = (sort) => { const c = sort === 'gulls' ? ['#fffaf0', '#8a98a8', '#f2a03a'] : ['#4a4a68', '#2b2f45', '#f2b632'], g = new T.Group(); g.add(rita((f) => f.skrov([[-0.75, 0.1, 0.05, 0.2], [-0.3, 0, 0.2, 0.2], [0.35, 0.05, 0.24, 0.22], [0.62, 0.14, 0.14, 0.14]], 6, () => c[0]).vid(0.62, 0.1, 0, () => f.ror(0, 0, 0, 0.09, 0.01, 0.3, 4, c[2]), 0, 0, -Math.PI / 2).lada(0.45, 0.16, 0.17, 0.09, 0.09, 0.05, '#221f2a'))); const v = [-1, 1].map((s) => { const a = led(0, 0.1, 0, rita((f) => f.yta(c[0], [0.3, 0, 0], [-0.25, 0, 0], [-0.3, 0, s * 0.8], [0.2, 0, s * 0.8]).yta(c[0], ...[[0.3, 0, 0], [-0.25, 0, 0], [-0.3, 0, s * 0.8], [0.2, 0, s * 0.8]].reverse()).yta(c[1], [0.2, 0, s * 0.8], [-0.3, 0, s * 0.8], [-0.3, 0.05, s * 1.5]).yta(c[1], ...[[0.2, 0, s * 0.8], [-0.3, 0, s * 0.8], [-0.3, 0.05, s * 1.5]].reverse()))); g.add(a); return a; }); g.userData.flaxa = (t) => v.forEach((a, i) => { a.rotation.x = (i ? -1 : 1) * Math.sin(t * 9) * 0.6; }); return g; };
export const ballong = () => rita((f) => { const C = [ROD, KRAM, '#4c86a8', KRAM]; f.skrov([[-3, 0, 0.7, 0.7], [-2, 0, 1.7, 1.7], [-0.4, 0, 2.9, 2.9], [1.3, 0, 2.8, 2.8], [2.5, 0, 1.5, 1.5], [2.8, 0, 0.3, 0.3]], 12, (x, u, i, j) => C[j % 4]); }).rotateZ(Math.PI / 2).add(rita((f) => f.vid(-4.4, 0, 0, () => f.lada(0, -0.5, 0, 1, 1, 1, '#a8714a'), 0, 0, -Math.PI / 2)));
export const snoblock = () => rita((f) => f.boll(0, 0, 0, 2.2, 1.9, 2, (x, y) => (y > 0.2 ? '#ffffff' : '#c5d6e8'), 8, 5));
export const pust = () => rita((f) => { for (let i = 0; i < 9; i++) f.vid(0, 0, 0, () => f.boll(1.6, 0.1, 0, 0.8, 0.6, 0.7, i % 2 ? '#7a6058' : '#5b484c', 6, 4), 0, i / 9 * TAU); f.ror(0, 0.05, 0, 1.3, 1.3, 0.1, 9, '#7fd0c0'); });
export const plats3 = () => rita((f) => { for (const x of [-4.6, 4.6]) f.lada(x, 0, 0, 0.5, 2.2, 3, TRA).lada(x, 2.2, 0, 0.7, 0.2, 3.3, ROD); for (let i = 0; i < 7; i++) f.lada(-3.9 + i * 1.3, 0.02, 0, 0.7, 0.05, 2.6, i % 2 ? GUL : NATT); });
export const strut = () => { const g = new T.Group(); g.add(rita((f) => f.ror(0, 0, 0, 0.11, 0.08, 4.6, 6, KRAM).boll(0, 4.65, 0, 0.14, 0.14, 0.14, GUL, 6, 4))); const s = led(0, 4.35, 0, rita((f) => { for (let i = 0; i < 4; i++) f.vid(i * 0.55, 0, 0, () => f.ror(0, 0, 0, 0.36 - i * 0.06, 0.3 - i * 0.06, 0.55, 8, i % 2 ? KRAM : ROD), 0, 0, -Math.PI / 2); })); g.add(s); g.userData.strut = s; return g; };
export const plattan = () => rita((f) => { f.ror(0, 0, 0, 8.6, 8, 0.14, 18, '#9a8f86', '#b3a79a').ror(0, 0.14, 0, 6.3, 6.3, 0.03, 18, KRAM).ror(0, 0.17, 0, 5.7, 5.7, 0.03, 18, '#b3a79a'); for (const x of [-1.5, 1.5]) f.lada(x, 0.2, 0, 0.8, 0.03, 4.4, KRAM); f.lada(0, 0.2, 0, 3, 0.03, 0.8, KRAM); for (let i = 0; i < 8; i++) f.vid(0, 0, 0, () => f.lada(7.6, 0.1, 0, 0.3, 0.3, 0.3, i % 2 ? '#ffd76a' : '#ff8a5a'), 0, i / 8 * TAU); });
// dalen långt under basen: små toppar, en älv och dis
export function dalen(H) {
  const f = new Form(0.04), R = slump(14), G = LAND.meadows, dis = (c, z) => blanda(c, H.natt ? '#3a4576' : H.c, Math.min(0.82, 0.18 + (-z - 40) / 260)), y0 = (x, z) => -27 + Math.sin(x * 0.09 + z * 0.06) * 2.4 + Math.sin(x * 0.05 - z * 0.11) * 2, P = [], nx = 26, nz = 22;
  for (let j = 0; j <= nz; j++) { const rad = []; for (let i = 0; i <= nx; i++) { const x = -150 + i * 300 / nx + (R() - 0.5) * 7, z = -250 + j * 290 / nz + (R() - 0.5) * 7; rad.push([x, y0(x, z), z]); } P.push(rad); }
  const farg = (a, b, c) => { const x = (a[0] + b[0] + c[0]) / 3, z = (a[2] + b[2] + c[2]) / 3; return dis(Math.abs(x - 14 - Math.sin(z * 0.035) * 26) < 6.5 ? '#6fb4c8' : G.g[Math.abs(Math.floor(x + z)) % 3], z); };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = P[j][i], b = P[j][i + 1], c = P[j + 1][i + 1], d = P[j + 1][i]; f.yta(farg(a, d, c), a, d, c); f.yta(farg(a, c, b), a, c, b); }
  for (let i = 0; i < 44; i++) { const z = -44 - R() * 190, x = (R() - 0.5) * 260, h = 9 + R() * 13, r = h * (0.75 + R() * 0.3); if (Math.abs(x - 14 - Math.sin(z * 0.035) * 26) < r + 5) continue; f.ror(x, y0(x, z) - 1, z, r, 0, h, 6, dis(i % 3 ? '#9a8f94' : '#8f9a78', z), undefined, i).ror(x, y0(x, z) - 1 + h * 0.62, z, r * 0.4, 0, h * 0.395, 6, dis('#fff8ee', z), undefined, i); }
  for (let i = 0; i < 150; i++) { const z = -40 - R() * 120, x = (R() - 0.5) * 170, h = 2 + R() * 1.6; if (Math.abs(x - 14 - Math.sin(z * 0.035) * 26) < 9) continue; f.ror(x, y0(x, z), z, h * 0.34, 0, h, 5, dis('#4f8a5a', z)); }
  const m = f.del(); m.castShadow = false; m.receiveShadow = false; return m;
}
export { gran, sten, trad, LJUS };
