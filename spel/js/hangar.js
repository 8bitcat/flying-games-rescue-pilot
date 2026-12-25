// Helikoptrarna: åtta skrov, alla lackeringar, rotorerna och vinschen. Nosen pekar mot +x.
import { T, Form, rita, led, DUBBEL, GLAS, MATT, blanda, TAU } from './form.js';
import { RORLIG, monstra, delRorlig, vrid } from './rorlig.js';

// k = kaross, m = mage, r = rand, d = detaljer. Lacken utan k behåller helikopterns egna färger
export const LACKFARG = {
  sunny: null,
  poppy: { k: '#d9533b', m: '#fbe9cb', r: '#fff6e2', d: '#8f3227' }, fern: { k: '#5f8a5a', m: '#e9e2b4', r: '#f2b632', d: '#3d5e40' }, sky: { k: '#6fb0c8', m: '#fbf3df', r: '#d9533b', d: '#3f7690' },
  plum: { k: '#8a5a86', m: '#f0d9c6', r: '#f2b632', d: '#5b3a5c' }, mint: { k: '#8fcbb0', m: '#fff6e2', r: '#e98a6b', d: '#4d8b76' }, snow: { k: '#f4efe4', m: '#c9d6dc', r: '#4c86a8', d: '#93a5b1' },
  ember: { k: '#3a3440', m: '#d9533b', r: '#f2b632', d: '#221f2a' }, midnight: { k: '#2f3a66', m: '#1f2747', r: '#f4d98a', d: '#161c38', p: 'stjarnor' },
  bee: { k: '#f4bd2f', m: '#f4bd2f', r: '#2d2733', d: '#2d2733', p: 'randig' }, shark: { k: '#7a93a3', m: '#f7f3ea', r: '#d9533b', d: '#46596a', p: 'haj' }, aurora: { k: '#2c3b63', m: '#1f2a4d', r: '#74e0b5', d: '#1a2242', p: 'norrsken' },
  ladybug: { k: '#d43d35', m: '#2d2733', r: '#2d2733', d: '#2d2733', p: 'prickar' }, tiger: { k: '#ec8a34', m: '#fff1d6', r: '#33272a', d: '#33272a', p: 'tiger' }, panda: { k: '#f6f2ea', m: '#f6f2ea', r: '#2b2f3a', d: '#2b2f3a', p: 'panda' },
  candy: { k: '#f4a3b5', m: '#fff6ee', r: '#d8436a', d: '#c43a60', p: 'polka' }, leaf: { k: '#7fae5c', m: '#e7e3a8', r: '#4c7a43', d: '#3d5e40', p: 'blad' }, comic: { k: '#3fa3d8', m: '#ffd94a', r: '#e8443a', d: '#20304f', p: 'serie' }, retro: { k: '#ece0c4', m: '#d9843b', r: '#5b8f8a', d: '#8a5a34', p: 'retro' },
  // rörliga mönster: skrovet målas i rorlig.js, resten i de här färgerna
  barber: { k: '#d9533b', m: '#fff6e4', r: '#fff6e4', d: '#8f3227' }, ocean: { k: '#3f93be', m: '#f6efdc', r: '#8fdcf0', d: '#225486' }, rainbow: { k: '#f4efe4', m: '#fff6ee', r: '#8a5ac0', d: '#4a4c7a' }, lava: { k: '#342830', m: '#e25628', r: '#ffb347', d: '#241c22' }, galaxy: { k: '#1e1c48', m: '#7a4aa0', r: '#f4d98a', d: '#141232' },
  fireflies: { k: '#26423a', m: '#385c46', r: '#ecff96', d: '#1a2e28' }, heartbeat: { k: '#b02c3a', m: '#ffbebe', r: '#fff6ee', d: '#701c28' }, disco: { k: '#d8dbe2', m: '#f4efe4', r: '#e8688a', d: '#4a4c5a' }, frost: { k: '#cfe6f2', m: '#ffffff', r: '#4c86a8', d: '#7fa8c4' },
};
const EGNA = {
  bumble: { k: '#f2b632', m: '#fbe9cb', r: '#d9533b', d: '#b7443a' }, wren: { k: '#5fa8a0', m: '#fbf3df', r: '#f2b632', d: '#35716e' }, otter: { k: '#a8714a', m: '#f3ddb8', r: '#4c86a8', d: '#6d4630' }, ibex: { k: '#8d8f98', m: '#f1e6d2', r: '#e2703a', d: '#565864' },
  comet: { k: '#d9433b', m: '#fff3df', r: '#fff3df', d: '#8d2a2c' }, owl: { k: '#4b4a72', m: '#d8c8a8', r: '#f2b632', d: '#2f2e50' }, walrus: { k: '#6d8b9c', m: '#f5ead3', r: '#d9533b', d: '#40596a' }, titan: { k: '#e2873a', m: '#fbe9cb', r: '#2b2f45', d: '#2b2f45' },
};
// mönstren: färgen på en yta vid x (−2..2 på kroppen), vinkel u och löpnummer
const MONSTER = {
  randig: (q) => (Math.floor((q.x + 9) / 0.55) % 2 ? q.F.r : q.F.k),
  haj: (q) => (q.x > 1.1 && q.upp < -0.05 && q.upp > -0.62 ? (q.j % 2 ? '#fffaf0' : q.F.r) : q.upp < -0.2 ? q.F.m : q.F.k),
  norrsken: (q) => { const v = q.upp + Math.sin(q.x * 1.4) * 0.45; return v > 0.15 && v < 0.6 ? '#74e0b5' : v >= 0.6 && v < 0.85 ? '#b58ae8' : q.F.k; },
  prickar: (q) => ((q.i * 5 + q.j * 3) % 7 === 0 ? q.F.r : q.x > 1.2 ? q.F.r : q.F.k), polka: (q) => ((q.i * 3 + q.j) % 4 === 0 ? '#fff6ee' : q.upp < -0.5 ? q.F.m : q.F.k),
  stjarnor: (q) => ((q.i * 7 + q.j * 5) % 9 === 0 ? '#f4d98a' : q.F.k), tiger: (q) => (q.upp < -0.45 ? q.F.m : (q.i + (q.j % 3)) % 3 === 0 ? q.F.r : q.F.k), panda: (q) => (q.x < -0.6 || (q.x > 0.7 && q.x < 1.4 && Math.abs(q.upp) < 0.45) ? q.F.r : q.F.k),
  blad: (q) => ((q.i * 2 + q.j * 3) % 5 < 2 ? q.F.r : q.upp < -0.4 ? q.F.m : q.F.k), serie: (q) => (q.upp < -0.15 ? q.F.m : q.x < -0.6 ? q.F.r : q.F.k), retro: (q) => (q.upp > 0.15 && q.upp < 0.6 ? q.F.r : q.upp < -0.15 && q.upp > -0.5 ? q.F.m : q.F.k),
};
const grund = (q) => (q.upp < -0.42 ? q.F.m : q.upp < -0.12 ? q.F.r : q.F.k);
export const HJALMFARG = { orange: ['#e2703a', '#fff3df'], blue: ['#3f7fb0', '#fff3df'], green: ['#5f8a5a', '#f2b632'], checker: ['#f7f3ea', '#2b2f45'], star: ['#2b2f45', '#f4d98a'], red: ['#d9333b', '#fff3df'] };
export function hjalm(f, x, y, z, r, namn = 'orange') {
  const [a, b] = HJALMFARG[namn] || HJALMFARG.orange;
  f.lada(x + r * 0.02, y - r * 0.2, z + r * 0.98, r * 0.34, r * 0.34, r * 0.1, '#3a3d4c').lada(x + r * 0.02, y - r * 0.2, z - r * 0.98, r * 0.34, r * 0.34, r * 0.1, '#3a3d4c');
  f.boll(x, y, z, r, r, r, (u, w, v) => (namn === 'checker' ? ((Math.floor((u + 2) * 2.2) + Math.floor((v + 2) * 2.2)) % 2 ? a : b) : Math.abs(v) < 0.28 && w > 0 ? b : w < -0.1 ? blanda(a, '#2b2f45', 0.18) : a), 9, 6);
}

// Skrovens snitt [x, y, ry, rz], var glaset börjar och vad som sitter utanpå
const TYPER = {
  bumble: { kropp: [[2.05, -0.25, 0.2, 0.2], [1.9, -0.2, 0.62, 0.55], [1.35, -0.05, 1.02, 0.92], [0.5, 0.05, 1.22, 1.08], [-0.45, 0.08, 1.16, 1.02], [-1.25, 0.18, 0.8, 0.7], [-1.95, 0.34, 0.42, 0.36]], glas: 0.45, rotor: 4.1, blad: 3, stjart: 4.5, medar: 1 },
  wren: { kropp: [[2.5, -0.35, 0.12, 0.12], [2.1, -0.25, 0.5, 0.45], [1.2, 0, 0.92, 0.8], [0.2, 0.1, 1.02, 0.88], [-0.8, 0.18, 0.82, 0.72], [-1.8, 0.32, 0.4, 0.32]], glas: 0.5, rotor: 4, blad: 2, stjart: 4.7, medar: 1, fena: 1.15 },
  otter: { kropp: [[2.2, -0.3, 0.25, 0.3], [1.9, -0.2, 0.7, 0.72], [1.1, 0, 1.08, 1.05], [-0.4, 0.06, 1.12, 1.1], [-1.3, 0.16, 0.85, 0.8], [-2, 0.34, 0.45, 0.4]], glas: 0.75, rotor: 4.4, blad: 4, stjart: 4.8, flott: 1 },
  ibex: { kropp: [[2.35, -0.5, 0.25, 0.4], [1.95, -0.3, 0.75, 0.75], [1.2, 0.05, 1.18, 0.98], [-0.2, 0.15, 1.28, 1.05], [-1.2, 0.25, 0.95, 0.85], [-2, 0.45, 0.5, 0.45]], glas: 0.8, rotor: 4.5, blad: 4, stjart: 4.7, medar: 1, horn: 1, ring: 1 },
  comet: { kropp: [[3, -0.4, 0.08, 0.08], [2.4, -0.32, 0.38, 0.4], [1.3, -0.05, 0.86, 0.82], [0, 0.1, 1, 0.9], [-1.1, 0.18, 0.78, 0.7], [-2.1, 0.32, 0.4, 0.34]], glas: 0.55, rotor: 4.4, blad: 5, stjart: 5, hjul: 1, vingar: 1, ring: 1 },
  owl: { kropp: [[2.2, -0.15, 0.55, 0.6], [1.9, -0.05, 0.9, 0.92], [1.1, 0.05, 1.15, 1.1], [-0.3, 0.1, 1.18, 1.08], [-1.3, 0.2, 0.86, 0.8], [-2, 0.36, 0.45, 0.4]], glas: 0.95, rotor: 4.5, blad: 4, stjart: 4.8, medar: 1, ogon: 1 },
  walrus: { kropp: [[2.6, -0.55, 0.3, 0.4], [2.15, -0.35, 0.85, 0.85], [1.2, 0, 1.28, 1.22], [-0.8, 0.08, 1.34, 1.28], [-1.9, 0.25, 1, 0.95], [-2.6, 0.5, 0.5, 0.5]], glas: 1.0, rotor: 4.9, blad: 5, stjart: 5.3, flott: 1, betar: 1 },
  titan: { kropp: [[3.1, -0.5, 0.35, 0.5], [2.7, -0.25, 0.9, 0.9], [1.9, 0.05, 1.18, 1.1], [-1.6, 0.1, 1.2, 1.1], [-2.7, 0.35, 0.95, 0.85], [-3.3, 0.7, 0.5, 0.5]], glas: 1.75, rotor: 3.9, blad: 3, hjul: 2, tandem: 1 },
};
const rotorblad = (r, n, f1, f2) => rita((f) => { f.ror(0, -0.05, 0, 0.27, 0.22, 0.2, 8, '#3a3d4c').ror(0, 0.15, 0, 0.17, 0.05, 0.14, 8, '#c9ccd4'); for (let i = 0; i < n; i++) f.vid(0, 0.08, 0, () => { f.lada(0.42, -0.02, 0, 0.6, 0.09, 0.16, '#6d6f7c').lada(0.62, -0.035, 0, 0.16, 0.12, 0.24, '#3a3d4c'); const b = 0.17, y = 0.05, k = r - 0.95; f.yta(blanda(f1, '#ffffff', 0.12), [0.62, y, b * 0.6], [k, y, b], [k, y, -b], [0.62, y, -b * 0.6]).yta(blanda(f1, '#2b2f45', 0.25), [0.62, 0, -b * 0.6], [k, 0, -b], [k, 0, b], [0.62, 0, b * 0.6]).yta(f1, [0.62, 0, b * 0.6], [k, 0, b], [k, y, b], [0.62, y, b * 0.6]).yta(f1, [k, 0, -b], [0.62, 0, -b * 0.6], [0.62, y, -b * 0.6], [k, y, -b]); for (let j = 0; j < 3; j++) f.lada(k + 0.16 + j * 0.31, 0, 0, 0.32, 0.052, j === 2 ? 0.28 : 0.34, j % 2 ? f1 : f2); }, 0, i / n * TAU, 0); }, MATT);
const suddig = (r, farg) => { const g = new T.CircleGeometry(r, 32); g.rotateX(-Math.PI / 2); const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: farg, transparent: true, opacity: 0.15, side: T.DoubleSide, depthWrite: false })); m.visible = false; return m; };

// delarna byter utseende på nivå 5, 10 och 15
export const delsteg = (n = 0) => (n >= 15 ? 3 : n >= 10 ? 2 : n >= 5 ? 1 : 0);
// kroken: större, dubbel och till slut med lampa
export function krokform(f, steg = 0, guld = false) {
  const c = guld ? '#f4c542' : ['#c9ccd4', '#d8dbe2', '#e6d6a8', '#fff2c8'][steg], boll = guld ? c : ['#d9533b', '#3f7fb0', '#e2902a', '#7a55a8'][steg], r = 0.24 + steg * 0.035;
  f.boll(0, 0.1, 0, r, r, r, boll, 7, 5); if (steg > 0) f.ror(0, 0.05, 0, r * 1.06, r * 1.06, 0.1, 8, '#fff6e2');
  for (const s of steg > 1 ? [1, -1] : [1]) f.vid(steg > 1 ? s * 0.14 : 0, -0.35, 0, () => { for (let i = 0; i < 7; i++) f.vid(0, 0, 0, () => f.lada(0, 0.24, 0, 0.2, 0.09 + steg * 0.015, 0.11 + steg * 0.02, c), 0, 0, s > 0 ? i / 9 * TAU + 0.6 : -i / 9 * TAU - 0.6); });
  if (steg > 2) f.boll(0, -0.12, 0.16, 0.1, 0.1, 0.1, '#fff2a0', 6, 4);
}
// den lösa delen som flyger in och skruvas fast
export const delform = (k, steg = 0, guld = false) => rita((f) => {
  if (k === 'hook') krokform(f, steg, guld); else if (k === 'winch') f.vid(0, 0, -0.35, () => f.ror(0, 0, 0, 0.36, 0.36, 0.1, 10, '#8a8c98', '#c9ccd4').ror(0, 0.1, 0, 0.24, 0.24, 0.54, 9, '#d9533b').ror(0, 0.64, 0, 0.36, 0.36, 0.1, 10, '#8a8c98', '#c9ccd4'), Math.PI / 2);
  else if (k === 'engine') f.lada(0, -0.25, 0, 1.1, 0.5, 0.7, '#6d6f7c', 0.85, '#8a8c98').vid(-0.5, 0, 0, () => f.ror(0, 0, 0, 0.16, 0.2, 0.42, 8, '#c9ccd4', '#2a2636'), 0, 0, Math.PI / 2).lada(0.2, 0.25, 0, 0.3, 0.12, 0.4, '#d9533b');
  else f.lada(0, -0.3, 0, 1, 0.6, 0.12, '#b7bcc8').lada(-0.38, -0.2, 0.08, 0.1, 0.1, 0.06, '#6d6f7c').lada(0.38, -0.2, 0.08, 0.1, 0.1, 0.06, '#6d6f7c').lada(-0.38, 0.12, 0.08, 0.1, 0.1, 0.06, '#6d6f7c').lada(0.38, 0.12, 0.08, 0.1, 0.1, 0.06, '#6d6f7c');
});

// den lilla vimpeln på helikopterns stjärt, en present från en ovanlig gäst
const SVANS = { gold: ['#f4c542', '#fff2b8', '#b8801c'], moon: ['#2f3a66', '#f4efe4', '#8fa0d8'], flake: ['#8fcbe4', '#ffffff', '#3f7fb0'] };
export const svansen = (k) => rita((f) => { const [a, b, c] = SVANS[k]; f.lada(0, -0.1, 0, 0.06, 1.1, 0.06, '#fff6e2').skiva([[-0.03, 1], [-1.75, 0.62], [-0.03, 0.24]], 0.05, a, c); f.vid(-0.5, 0.62, 0, () => { if (k === 'gold') f.skiva([[-0.2, 0], [0.2, 0], [0.24, 0.22], [0.1, 0.1], [0, 0.25], [-0.1, 0.1], [-0.24, 0.22]], 0.1, b); else if (k === 'moon') f.boll(0, 0, 0, 0.2, 0.2, 0.06, b, 9, 4).boll(0.1, 0.06, 0, 0.16, 0.16, 0.08, a, 8, 4); else for (let i = 0; i < 3; i++) f.vid(0, 0, 0, () => f.lada(0, -0.22, 0, 0.07, 0.44, 0.1, b), 0, 0, i / 3 * Math.PI); }); });
export function helikopter(sort = 'bumble', { lack = 'sunny', hjalmar = 'orange', krok = 'stal', pilot = true, niva = {}, visaKrok = false, svans = null } = {}) {
  const S0 = TYPER[sort], S = { ...S0, kropp: S0.kropp.flatMap((q, i, l) => (i < l.length - 1 ? [q, q.map((v, j) => (v + l[i + 1][j]) / 2 + (j > 1 ? Math.min(0.04, v * 0.05) : 0))] : [q])) }, F = LACKFARG[lack] || EGNA[sort], monster = MONSTER[F.p] || grund, g = new T.Group(), n = 12;
  const kaross = new Form(0.06), glas = new Form(0), farg = (x, u, i, j) => monster({ x, upp: Math.sin(u * TAU), u, i, j, F });
  const ruta = (x, u) => x > S.glas && Math.sin(u * TAU) > -0.18;
  const ry = S.kropp.reduce((a, q) => Math.max(a, q[2]), 0), mala = (fn) => (RORLIG[lack] ? monstra(kaross, lack, (h) => [h.reduce((a, q) => a + q[0], 0) / h.length, h.reduce((a, q) => a + q[1], 0) / h.length / ry], fn) : fn());
  mala(() => kaross.skrov(S.kropp, n, (x, u, i, j) => (ruta(x, u) ? null : farg(x, u, i, j))));
  glas.skrov(S.kropp, n, (x, u) => (ruta(x, u) ? '#ffffff' : null));
  // hur långt ut sidan går vid (x, y): allt som sitter på kroppen följer skrovet
  const ut = (x, y) => { const K = S.kropp; let a = K[0], b = K.at(-1); for (let i = 0; i < K.length - 1; i++) if (x <= K[i][0] && x >= K[i + 1][0]) { a = K[i]; b = K[i + 1]; } const t = a[0] === b[0] ? 0 : Math.max(0, Math.min(1, (a[0] - x) / (a[0] - b[0]))), m = a.map((v, i) => v + (b[i] - v) * t), q = Math.min(0.98, Math.abs(y - m[1]) / m[2]) ** (1 / 0.85); return Math.sqrt(1 - q * q) ** 0.85 * m[3]; };
  // spröjsarna runt glaset, golvet och stolen
  const nos = S.kropp.find((q) => q[0] < S.glas + 0.9) || S.kropp[2];
  kaross.lada(S.glas + 0.1, nos[1] - 0.55, 0, 1.5, 0.12, 1.3, F.d).lada(S.glas - 0.35, nos[1] - 0.45, 0, 0.16, 1.15, 1.2, blanda(F.d, '#2b2f45', 0.4));
  // dörröppningen och strecket ovanför
  const dx = S.tandem ? -0.4 : -0.35, bred = S.tandem ? 1.9 : sort === 'walrus' ? 1.5 : 1.05, sz = S.kropp.reduce((a, q) => Math.max(a, q[3]), 0);
  kaross.lada(dx, -0.52, sz - 0.1, bred + 0.16, 1.12, 0.2, F.d).lada(dx, -0.44, sz - 0.02, bred, 0.96, 0.14, '#2a2636').lada(dx, -0.6, sz + 0.08, bred + 0.2, 0.09, 0.3, '#d8d2c2').lada(dx, 0.58, sz + 0.02, bred + 0.5, 0.07, 0.12, '#c9ccd4').lada(dx - bred / 2 - 0.1, -0.5, sz + 0.07, 0.1, 1.08, 0.08, blanda(F.d, '#ffffff', 0.18)).lada(dx + bred / 2 + 0.1, -0.5, sz + 0.07, 0.1, 1.08, 0.08, blanda(F.d, '#ffffff', 0.18)).lada(dx + bred * 0.3, -0.42, sz + 0.05, 0.34, 0.42, 0.04, '#6d4630').lada(dx + bred * 0.3, -0.06, sz + 0.05, 0.3, 0.34, 0.04, '#8a5a3c').lada(dx - bred * 0.28, -0.12, sz + 0.05, 0.2, 0.2, 0.04, '#fff6e2').lada(dx - bred * 0.28, -0.05, sz + 0.06, 0.12, 0.06, 0.04, '#d9533b').lada(dx, -0.72, sz + 0.02, bred * 0.8, 0.07, 0.2, '#6d6f7c');
  if (!S.tandem) {
    const [bx, by] = [S.kropp.at(-1)[0], S.kropp.at(-1)[1]], L = S.stjart;
    mala(() => kaross.skrov([[-L, by + 0.34, 0.13, 0.12], [-L + 0.9, by + 0.24, 0.2, 0.17], [bx + 0.1, by, S.kropp.at(-1)[2] * 0.98, S.kropp.at(-1)[3] * 0.98]], 8, (x, u) => (x < -L + 1.4 && x > -L + 0.7 ? F.r : Math.sin(u * TAU) < -0.4 && !F.p ? F.m : F.k)));
    const h = S.fena || 1; kaross.vid(-L + 0.15, by + 0.25, 0, () => kaross.skiva([[0.5, 0], [-0.15, 1.15 * h], [-0.6, 1.15 * h], [-0.35, 0]], 0.13, F.k, F.r).skiva([[0.3, 0.1], [-0.1, -0.55], [-0.4, -0.55], [-0.3, 0.1]], 0.11, F.r));
    kaross.lada(-L + 0.75, by + 0.18, 0, 0.42, 0.08, 1.5, F.r);
    if (S.ring) kaross.vid(-L - 0.15, by + 0.35, 0, () => { for (let i = 0; i < 10; i++) kaross.vid(0, 0, 0, () => kaross.lada(0, 0.5, 0, 0.36, 0.14, 0.26, i % 2 ? F.r : F.k), 0, 0, i / 10 * TAU); });
  }
  // runda fönster bakom dörren, lysrand, hjärtemärke, nosljus, antenn och lanternor
  const S1 = S.kropp.at(-1)[0], bak = S.tandem ? [-1.75, -2.25, 1.05] : [dx - bred / 2 - 0.34]; for (const x of bak) for (const s of [-1, 1]) { const y = S.tandem ? 0.2 : 0.22, z = ut(x, y) - 0.03; if (z > 0.3) kaross.vid(x, y, s * z, () => kaross.ror(0, 0, 0, 0.23, 0.22, 0.07, 9, F.d).ror(0, 0.02, 0, 0.16, 0.16, 0.07, 9, '#9ad4e0').lada(-0.04, 0.085, 0.04, 0.05, 0.02, 0.16, '#e6f7fb'), s * Math.PI / 2 - s * 0.12); }
  for (const s of [-1, 1]) { const x = S.glas + 0.42, y = nos[1] - 0.52; kaross.vid(x, y, s * (ut(x, y) + 0.015), () => kaross.skiva([[0, -0.5], [0.46, -0.02], [0.5, 0.22], [0.36, 0.42], [0.16, 0.42], [0, 0.26], [-0.16, 0.42], [-0.36, 0.42], [-0.5, 0.22], [-0.46, -0.02]], 0.05, F.r === '#d9533b' ? '#fff6e2' : F.d), s * -0.45, 0, 0, 0.3); }
  { const q = S.kropp[1], x = q[0] - 0.1; kaross.vid(x, q[1] - q[2] * 0.82, 0, () => kaross.ror(0, 0, 0, 0.17, 0.2, 0.16, 8, '#6d6f7c', '#fff2b8'), 0, 0, -Math.PI / 2 - 0.35); }
  kaross.lada(S1 + 0.75, S.kropp.at(-2)[1] + S.kropp.at(-2)[2] - 0.06, 0, 0.2, 0.12, 0.2, '#3a3d4c').vid(S1 + 0.75, S.kropp.at(-2)[1] + S.kropp.at(-2)[2], 0, () => kaross.lada(0, 0, 0, 0.035, 0.62, 0.035, '#3a3d4c'), 0, 0, 0.5);
  if (!S.tandem) { const y0 = S.kropp.at(-1)[1], L = S.stjart; kaross.boll(-L - 0.42, y0 + 1.42 * (S.fena || 1), 0, 0.09, 0.1, 0.09, '#ff5a46', 6, 4); for (const s of [-1, 1]) kaross.lada(-L + 0.75, y0 + 0.02, s * 0.76, 0.46, 0.34, 0.07, F.k).boll(-L + 0.75, y0 + 0.4, s * 0.76, 0.07, 0.07, 0.07, s > 0 ? '#7fe08a' : '#ff5a46', 5, 4); }
  // motorn och masten
  const topp = (x) => { let a = S.kropp[0]; for (const q of S.kropp) { if (q[0] < x) return a[1] + a[2] + (q[1] + q[2] - a[1] - a[2]) * (a[0] - x) / (a[0] - q[0]); a = q; } return a[1] + a[2]; };
  const master = S.tandem ? [2.15, -2.35] : [-0.1];
  for (const x of master) {
    const y = topp(x); if (S.tandem && x < 0) kaross.skiva([[x - 0.9, y - 0.5], [x + 0.9, y - 0.4], [x + 0.35, y + 1.05], [x - 0.6, y + 1.05]], 0.8, F.k, F.r);
    const lyft = S.tandem && x < 0 ? 0.95 : -0.08; kaross.lada(x - (S.tandem ? 0 : 0.35), y + lyft, 0, S.tandem ? 0.9 : 1.75, 0.34, 0.9, F.d, 0.8, blanda(F.d, '#ffffff', 0.14)); for (let i = 0; i < 3; i++) for (const s of [-1, 1]) kaross.lada(x - (S.tandem ? 0 : 0.35) - 0.28 + i * 0.24, y + lyft + 0.08, s * 0.4, 0.14, 0.17, 0.07, '#2a2636'); if (!S.tandem) kaross.lada(x + 0.46, y + lyft + 0.05, 0, 0.12, 0.2, 0.55, '#2a2636'); kaross.ror(x, y + lyft + 0.3, 0, 0.13, 0.1, 0.34, 6, '#6d6f7c');
    if (!S.tandem) kaross.vid(x - 1.2, y + 0.1, 0.24, () => kaross.ror(0, 0, 0, 0.13, 0.17, 0.4, 8, '#8a8c98', '#2a2636').ror(0, 0.28, 0, 0.175, 0.18, 0.05, 8, '#c9ccd4', '#2a2636'), 0, 0, Math.PI / 2 + 0.4);
  }
  // under: medar, flottörer eller hjul
  const M = -1.5, br = 0.92; for (const z of [-br, br]) {
    if (S.medar) { kaross.lada(0.05, M, z, 3, 0.11, 0.15, '#4a4c5a').vid(1.53, M + 0.02, z, () => kaross.lada(0.12, 0, 0, 0.36, 0.11, 0.15, '#4a4c5a'), 0, 0, 0.42).vid(1.82, M + 0.15, z, () => kaross.lada(0.12, 0, 0, 0.32, 0.11, 0.15, F.r), 0, 0, 0.95).lada(-1.42, M - 0.01, z, 0.24, 0.13, 0.17, F.r).lada(0.05, M + 0.1, z, 0.9, 0.05, 0.24, '#8a8c98'); for (const x of [-0.8, 0.9]) kaross.vid(x, M + 0.05, z, () => kaross.lada(0, 0, 0, 0.1, 0.85, 0.1, '#6d6f7c'), z > 0 ? -0.45 : 0.45); }
    if (S.flott) { kaross.vid(0, M + 0.3, z * 1.1, () => kaross.skrov([[-1.9, 0.05, 0.12, 0.1], [-1.5, 0, 0.3, 0.27], [1.2, 0, 0.32, 0.29], [1.9, 0.1, 0.12, 0.1]], 7, (x, u) => (Math.sin(u * TAU) > 0.2 ? '#f7efdc' : F.r))); for (const x of [-0.8, 0.8]) kaross.lada(x, M + 0.5, z, 0.1, 0.4, 0.1, '#6d6f7c'); }
    if (S.hjul) for (const x of S.hjul === 2 ? [-2.1, 2.1] : [-1.1, 1.4]) { kaross.vid(x, M + 0.27, z * 0.9, () => kaross.ror(0, -0.1, 0, 0.27, 0.27, 0.2, 9, '#2f303c', '#d8d2c2'), Math.PI / 2).lada(x, M + 0.3, z * 0.78, 0.1, 0.55, 0.1, '#6d6f7c'); }
  }
  if (S.vingar) kaross.lada(-0.5, -0.35, 0, 0.85, 0.1, 3.4, F.r);
  if (S.horn) for (const z of [-0.45, 0.45]) kaross.vid(1.15, topp(1.15) - 0.12, z, () => { kaross.vid(0, 0, 0, () => kaross.ror(0, 0, 0, 0.17, 0.12, 0.5, 6, '#e9d9b4'), 0, 0, 0.5).vid(-0.24, 0.42, 0, () => kaross.ror(0, 0, 0, 0.12, 0.02, 0.6, 6, '#c9b48a'), 0, 0, 1.15); });
  if (S.betar) for (const z of [-0.42, 0.42]) kaross.ror(2.25, -1.42, z, 0.02, 0.11, 0.6, 6, '#fff6e2');
  if (S.ogon) for (const z of [-0.62, 0.62]) kaross.vid(1.95, -0.45, z, () => kaross.ror(0, 0, 0, 0.32, 0.4, 0.22, 9, F.r, '#fff2b8').ror(0, 0.2, 0, 0.14, 0.14, 0.05, 7, '#f7c948'), 0, 0, -Math.PI / 2);
  // motorn: ett rör till, blanka turbiner och till slut guldringar som glöder
  const DS = { motor: delsteg(niva.engine), vinsch: delsteg(niva.winch), krok: delsteg(niva.hook), skrov: delsteg(niva.hull) };
  if (DS.motor) { const x = S.tandem ? -2.5 : -0.4, y = topp(x) + (S.tandem ? 0.95 : 0); if (!S.tandem) kaross.vid(x - 0.9, y + 0.1, -0.24, () => kaross.ror(0, 0, 0, 0.13, 0.17, 0.4, 8, '#8a8c98', '#2a2636').ror(0, 0.28, 0, 0.175, 0.18, 0.05, 8, '#c9ccd4', '#2a2636'), 0, 0, Math.PI / 2 + 0.4); else kaross.lada(x, y + 0.3, 0, 0.5, 0.2, 0.7, '#c9ccd4');
    if (DS.motor > 1) for (const s of [-1, 1]) { const r = 0.2 + DS.motor * 0.03, g3 = DS.motor > 2; kaross.vid(x + 0.75, y + 0.12, s * 0.62, () => kaross.ror(0, 0, 0, r * 0.8, r, 0.2, 9, '#c9ccd4', '#2a2636').ror(0, 0.2, 0, r, r, 0.75, 9, g3 ? '#f4efe4' : '#b7bcc8').ror(0, 0.42, 0, r * 1.08, r * 1.08, 0.12, 9, g3 ? '#f4c542' : F.r).ror(0, 0.95, 0, r, r * 0.7, 0.3, 9, '#6d6f7c', g3 ? '#ff8a3c' : '#2a2636'), 0, 0, Math.PI / 2); kaross.lada(x + 0.2, y - 0.02, s * 0.42, 0.3, 0.14, 0.3, '#6d6f7c'); } }
  // skrovet: stålband runt stjärten och nosskydd, sedan nitade plåtar
  if (DS.skrov) { const q = S.kropp[1], st = DS.skrov > 1 ? '#f4c542' : '#c9ccd4'; if (!S.tandem) { const e = S.kropp.at(-1), L = S.stjart; for (const u of DS.skrov > 1 ? [0.2, 0.45, 0.7] : [0.3, 0.6]) { const x = e[0] + (-L + 0.9 - e[0]) * u, r = e[2] + (0.2 - e[2]) * u; kaross.vid(x, e[1] + 0.24 * u, 0, () => kaross.ror(0, -0.07, 0, r + 0.05, r + 0.05, 0.14, 9, st), 0, 0, Math.PI / 2); } }
    for (const s of [-1, 1]) { kaross.vid(q[0] - 0.12, q[1] - q[2] * 0.5, s * q[3] * 0.62, () => kaross.lada(0, -0.12, 0, 0.32, 0.2, 0.3, st), 0, s * -0.7, 0); for (const x of DS.skrov > 1 ? [dx + bred / 2 + 0.45, dx - bred / 2 - 0.45] : [dx - bred / 2 - 0.45]) { const z = ut(x, -0.45); if (z > 0.3) kaross.vid(x, -0.45, s * (z + 0.02), () => { kaross.lada(0, -0.26, 0, 0.6, 0.52, 0.07, '#b7bcc8'); for (const a of [-0.22, 0.22]) for (const b of [-0.18, 0.18]) kaross.lada(a, b - 0.04, s * 0.05, 0.08, 0.08, 0.05, st); }, s * 0.18); } } }
  // räddningskranen över dörren visas hemma på plattan, med kroken i sin arm
  if (visaKrok) { const x = dx + bred / 2 + 0.28; kaross.lada(x, 0.7, sz + 0.05, 0.12, 0.1, 0.7, '#6d6f7c').lada(x, 0.67, sz + 0.34, 0.18, 0.16, 0.18, '#f2b632').lada(x, 0.42, sz + 0.34, 0.035, 0.28, 0.035, '#3a3440').vid(x, 0.34, sz + 0.34, () => krokform(kaross, DS.krok, krok === 'gold'), 0, 0, 0, 0.55); }
  g.userData.fasten = { engine: [S.tandem ? -2.4 : -0.4, topp(S.tandem ? -2.4 : -0.4) + (S.tandem ? 1 : 0.2), 0.2], winch: [0, -1.25, 0.5], hook: [dx + bred / 2 + 0.28, 0.2, sz + 0.34], hull: [dx - bred / 2 - 0.45, -0.4, 0.95] };
  // vinschen: en liten arm med trumma under dörren
  if (DS.vinsch) { const st = DS.vinsch > 2 ? '#f4c542' : '#c9ccd4'; for (const x of [-0.44, 0.44]) kaross.lada(x, -1.44, 0, 0.1, 0.42, 1 + DS.vinsch * 0.14, st); if (DS.vinsch > 1) kaross.vid(-0.72, -1.2, -0.4, () => kaross.ror(0, 0, 0, 0.2, 0.2, 0.08, 9, '#8a8c98').ror(0, 0.08, 0, 0.14, 0.14, 0.64, 8, DS.vinsch > 2 ? '#7a55a8' : '#3f7fb0').ror(0, 0.72, 0, 0.2, 0.2, 0.08, 9, '#8a8c98', '#c9ccd4'), Math.PI / 2); if (DS.vinsch > 2) kaross.boll(0.62, -1.3, 0.5, 0.13, 0.13, 0.13, '#fff2a0', 6, 4); }
  kaross.lada(0, -1.36, 0, 0.7, 0.3, 0.5, '#5a5c6a').lada(0, -1.4, 0, 0.8, 0.07, 0.6, '#f2b632').vid(0, -1.28, -0.35, () => kaross.ror(0, 0, 0, 0.27, 0.27, 0.08, 10, '#8a8c98', '#c9ccd4').ror(0, 0.08, 0, 0.19, 0.19, 0.54, 9, krok === 'gold' ? '#f4c542' : '#d9533b').ror(0, 0.62, 0, 0.27, 0.27, 0.08, 10, '#8a8c98', '#c9ccd4'), Math.PI / 2);
  if (pilot) { const x = S.glas + 0.25, y = nos[1] - 0.45; kaross.lada(x, y, 0, 0.42, 0.56, 0.64, '#4c86a8', 0.82).lada(x + 0.2, y + 0.06, 0, 0.06, 0.48, 0.12, '#fff6e2').lada(x + 0.2, y + 0.3, 0.2, 0.05, 0.1, 0.12, '#f2b632'); for (const s of [-1, 1]) kaross.vid(x + 0.1, y + 0.42, s * 0.3, () => kaross.lada(0.22, -0.07, 0, 0.5, 0.14, 0.15, '#3f7690').boll(0.5, 0, 0, 0.09, 0.09, 0.09, '#f0bd92', 6, 4), 0, 0, -0.5); }
  { const x = S.glas + 0.95, y = nos[1] - 0.45; kaross.vid(x, y, 0, () => kaross.lada(0, 0, 0, 0.26, 0.42, 1, '#3a3d4c').lada(-0.13, 0.2, 0.25, 0.04, 0.13, 0.2, '#7fe0c0').lada(-0.13, 0.2, -0.05, 0.04, 0.13, 0.2, '#ffd76a'), 0, 0, 0.25); }
  g.add(RORLIG[lack] ? delRorlig(kaross, true) : kaross.del(DUBBEL));
  if (pilot) { const p = rita((f) => { f.boll(0, 0, 0, 0.3, 0.31, 0.3, '#f0bd92', 10, 7); f.vid(0, 0, 0, () => hjalm(f, 0, 0.08, 0.05, 0.36, hjalmar), 0, -Math.PI / 2, 0); f.lada(0.28, 0.06, 0, 0.1, 0.15, 0.42, '#2a2636').lada(0.32, 0.075, 0, 0.05, 0.11, 0.34, '#5f8fa8').lada(0.33, 0.13, 0.08, 0.05, 0.04, 0.1, '#e6f7fb').lada(0.29, -0.06, 0, 0.07, 0.08, 0.08, '#e0a47c').lada(0.27, -0.17, 0, 0.05, 0.04, 0.14, '#8a4a3c').vid(0.18, -0.16, 0.26, () => f.lada(0.08, 0, 0, 0.22, 0.035, 0.035, '#3a3d4c'), 0, 0.5, 0); }); p.position.set(S.glas + 0.32, nos[1] + 0.34, 0.02); g.add(p); g.userData.pilot = p; }
  const gl = glas.del(GLAS, false); gl.renderOrder = 2; g.add(gl);
  const rotorer = master.map((x, i) => { const y = topp(x) + (S.tandem && x < 0 ? 1.45 : 0.5), a = led(x, y, 0, rotorblad(S.rotor, S.blad, F.d === '#2d2733' ? '#efe6d2' : F.r === '#fff3df' ? '#3a3d4c' : F.r, '#fff6e2')), s = suddig(S.rotor, '#fff6e2'); s.position.set(x, y + 0.1, 0); g.add(a, s); return { a, s, hall: i % 2 ? -1 : 1 }; });
  let stj = null; if (!S.tandem) { const by = S.kropp.at(-1)[1]; stj = led(-S.stjart - 0.15, by + 0.36, S.ring ? 0 : 0.24, rita((f) => { for (let i = 0; i < 4; i++) f.vid(0, 0, 0, () => f.lada(0, 0, 0, 0.12, S.ring ? 0.42 : 0.72, 0.04, '#f7efdc'), 0, 0, i * TAU / 4); })); g.add(stj); }
  if (svans) { const e = S.kropp.at(-1), v = S.tandem ? led(-3.05, 2.35, 0, svansen(svans)) : led(-S.stjart - 0.28, e[1] + 1.32 * (S.fena || 1), 0, svansen(svans)); g.add(v); g.userData.svans = v; }
  // platser i dörren där de räddade tittar ut
  g.userData.platser = Array.from({ length: S.tandem ? 4 : 3 }, (_, i) => [dx + bred * (S.tandem ? [-0.36, -0.1, 0.16, 0.4][i] : [0.02, -0.34, 0.34][i]), -0.4, sz - 0.05]);
  let varv = 0; g.userData.snurra = (dt, fart) => { if (RORLIG[lack]) vrid(dt); if (g.userData.svans) { const v = g.userData.svans; v.rotation.y = Math.sin(varv * 9) * (0.12 + fart * 0.1); v.rotation.z = Math.sin(varv * 6.3) * 0.05; } varv += dt * fart; for (const r of rotorer) { r.a.rotation.y = varv * 23 * r.hall; r.s.visible = fart > 0.75; r.a.visible = true; r.a.scale.setScalar(1); } if (stj) stj.rotation.z = varv * 31; };
  g.userData.sort = sort; g.userData.rotorR = S.rotor; return g;
}
