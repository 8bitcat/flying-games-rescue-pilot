// Banorna: terräng, träd, väder, faror och de som väntar. Samma nummer ger alltid samma bana. Inget ritas här.
import * as B from './balans.js';
export const slump = (fro) => {
  let a = (Math.imul(fro + 1, 2654435761) ^ 0x5bf03635) >>> 0 || 7;
  return () => { a ^= a << 13; a >>>= 0; a ^= a >>> 17; a ^= a << 5; a >>>= 0; return a / 4294967296; };
};
const mjuk = (t) => t * t * (3 - 2 * t), klamp = (v, a, b) => Math.max(a, Math.min(b, v));

// kulle = höjdskillnad, vag = kullarnas längd, tradt = hur tätt träden står, tradh = deras höjd, stup = hur ofta någon står högt
const MARK = {
  meadows: { kulle: 9, vag: 34, tradt: 0.25, tradh: [3, 5], stup: 0.1 },
  forest: { kulle: 13, vag: 30, tradt: 0.75, tradh: [5, 9], stup: 0.2 },
  lake: { kulle: 11, vag: 36, tradt: 0.3, tradh: [4, 7], stup: 0.3 },
  glacier: { kulle: 22, vag: 26, tradt: 0.1, tradh: [3, 5], stup: 0.7 },
  volcano: { kulle: 20, vag: 24, tradt: 0.15, tradh: [3, 6], stup: 0.6 },
  coast: { kulle: 17, vag: 28, tradt: 0.15, tradh: [3, 5], stup: 0.8 },
};
// Vad uppdragen i varje område handlar om, i ordning
const PLAN = {
  meadows: 'hoist hoist hoist hoist drop hoist hoist drop hoist hoist hoist drop hoist hoist drop hoist hoist drop hoist hoist',
  forest: 'water hoist water hoist stretcher drop water hoist water stretcher hoist water drop hoist stretcher water hoist drop water hoist',
  lake: 'boat hoist boat stretcher boat cargo boat drop hoist cargo boat stretcher cargo boat drop cargo boat hoist cargo boat',
  glacier: 'hoist stretcher cargo hoist drop cargo stretcher hoist cargo hoist drop stretcher hoist cargo hoist drop stretcher hoist cargo hoist',
  volcano: 'hoist water cargo stretcher hoist drop water hoist stretcher cargo hoist water drop hoist cargo stretcher water hoist cargo hoist',
  coast: 'boat hoist cargo boat stretcher drop boat cargo hoist boat stretcher drop boat hoist cargo boat stretcher hoist cargo boat',
};
for (const k in PLAN) PLAN[k] = PLAN[k].split(' ');
const VEM = {
  meadows: ['goat', 'hiker', 'sheep', 'kid', 'hiker', 'balloonist', 'goat', 'cow', 'painter', 'goat', 'hiker', 'sheep', 'kid', 'goat'],
  forest: ['ranger', 'fox', 'scout', 'hiker', 'bearcub', 'lumberjack', 'owl'],
  lake: ['fisher', 'sailor', 'duck', 'swimmer', 'kid', 'otterpup'],
  glacier: ['skier', 'goat', 'climber', 'scientist', 'husky', 'penguin'],
  volcano: ['scientist', 'hiker', 'iguana', 'photographer', 'climber', 'turtle'],
  winter: ['kid', 'skier', 'hiker', 'climber', 'scientist'],
  coast: ['sailor', 'keeper', 'seal', 'surfer', 'fisher', 'puffin', 'pirate'],
};
export const RARA = ['goldgoat', 'astronaut', 'snowman'], VINTER = ['reindeer', 'snowfox', 'lanternkid'];
export const ALLA_VEM = Object.fromEntries(Object.entries(VEM).map(([k, l]) => [k, [...new Set(l)]]));
export const DJUR = new Set(['goat', 'sheep', 'cow', 'fox', 'bearcub', 'owl', 'duck', 'otterpup', 'husky', 'penguin', 'iguana', 'turtle', 'seal', 'puffin', 'goldgoat', 'reindeer', 'snowfox']);
const INTE_FOLK = new Set(['ring', 'crate', 'fire', 'flag']);
export const arPassagerare = (vem) => !INTE_FOLK.has(vem);

// o = { omr, svar 0–1, typ, fro, natt, dimma, vind, i, nr }
export function byggBana(o) {
  const R = slump(o.fro + 77), M = MARK[o.omr], sv = o.svar;
  const lv = o.typ === 'long', lang = lv ? 40 + B.LANG.antal * 25 : Math.round(o.lang || (o.i === 0 ? 46 : 78 + sv * 105 + R() * 18));
  const b = { ...o, lang, fran: -40, till: lang + 46, hojd: [], trad: [], mal: [], faror: [], sjo: null, plats: null, get: null };
  const mark = (x) => markVid(b, x);

  // terrängen: tre vågor, plan mark vid basen
  const f1 = R() * 9, f2 = R() * 9, f3 = R() * 9, amp = M.kulle * (0.55 + sv * 0.6);
  for (let x = b.fran; x <= b.till; x++) {
    const q = x / M.vag, y = (Math.sin(q * 2 + f1) * 0.5 + Math.sin(q * 4.3 + f2) * 0.3 + Math.sin(q * 9.1 + f3) * 0.1 + 0.62) * amp;
    b.hojd.push(Math.max(0.4, y) * mjuk(klamp((Math.abs(x) - 9) / 16, 0, 1)));
  }
  const platta = (x, r, h) => {
    for (let i = -r - 4; i <= r + 4; i++) {
      const n = Math.round(x) + i - b.fran;
      if (b.hojd[n] != null) b.hojd[n] = h + (b.hojd[n] - h) * mjuk(Math.min(1, Math.max(0, Math.abs(i) - r) / 4));
    }
  };

  // vattnet: sjön med båtar eller dammen där hinken fylls
  if (o.typ === 'boat' || o.typ === 'water') {
    const br = o.typ === 'boat' ? 17 : 7, x = o.typ === 'boat' ? lang - 6 : Math.round(lang * 0.42);
    platta(x, br, -1.2);
    for (let i = -br; i <= br; i++) b.hojd[x + i - b.fran] = -3;
    b.sjo = { x, r: br + 1, y: 0 };
  }

  // de som väntar
  const antal = ['water', 'stretcher', 'cargo'].includes(o.typ) ? 1 : o.antal || (o.i === 0 ? 1 : 2 + (sv > 0.3 ? 1 : 0) + (sv > 0.75 ? 1 : 0));
  const lista = VEM[o.handelse || o.omr], vem = (n) => lista[((o.nr || 0) + n * 3) % lista.length];
  const vantar = (m) => b.mal.push({ lage: 'vantar', ...m });
  if (o.typ === 'hoist' || o.typ === 'stretcher') for (let n = 0; n < antal; n++) {
    const x = Math.round(lang - n * (18 + R() * 5)), hogt = R() < M.stup * (0.4 + sv);
    platta(x, 3, o.i === 0 ? 3 : Math.max(1.5, mark(x) + (hogt ? 6 + sv * 9 : 1.5)));
    vantar({ x, vem: o.typ === 'stretcher' ? 'patient' : vem(n) });
  }
  // långflygningen: en lång rad av folk, tätare och lättare i början
  if (lv) for (let n = 0; n < B.LANG.antal; n++) { const x = Math.round(38 + n * 25 + (R() - 0.5) * 7), hogt = R() < M.stup * 0.6; platta(x, 3, Math.max(1.5, mark(x) + (hogt ? 7 : 1.5))); vantar({ x, vem: vem(n) }); }
  if ((o.rar || o.gast) && b.mal[0]) b.mal[0].vem = o.rar || o.gast;
  if (o.typ === 'boat') for (let n = 0, m = Math.min(3, antal); n < m; n++) vantar({ x: b.sjo.x + (n - (m - 1) / 2) * 11, y: 1.2, vem: vem(n), bat: true, gung: 0.8 + sv * 1.4, fas: R() * 6 });
  if (o.typ === 'cargo') {
    const h0 = Math.round(lang * 0.45), n = 2;
    platta(h0, 5, mark(h0)); platta(lang, 6, mark(lang) + 2);
    b.plats = { x: lang, n: 0, mal: n };
    for (let i = 0; i < n; i++) vantar({ x: h0 - 4 + i * 4, vem: 'crate' });
  }
  if (o.typ === 'water') for (let i = 0; i < 2 + (sv > 0.5 ? 1 : 0); i++) { const x = Math.round(lang - i * 14); platta(x, 2, mark(x)); vantar({ x, vem: 'fire' }); }
  if (o.typ === 'drop') for (let i = 0; i < 3 + (sv > 0.4 ? 1 : 0); i++) { const x = Math.round(lang - i * (19 + R() * 4)); platta(x, 3, mark(x)); vantar({ x, vem: 'flag' }); }
  if (o.typ === 'show') for (let i = 0; i < 9; i++) { const x = 20 + i * (lang - 20) / 8; vantar({ x, y: mark(x) + 9 + (Math.sin(i * 1.7 + f1) * 0.5 + 0.5) * 13, vem: 'ring' }); }

  // träd: aldrig vid basen, vattnet eller den som väntar
  const fri = (x, r) => Math.abs(x) > 15 && !(b.sjo && Math.abs(x - b.sjo.x) < b.sjo.r + 3) && b.mal.every((m) => m.vem === 'ring' || Math.abs(m.x - x) > r) && !(b.plats && Math.abs(b.plats.x - x) < 10);
  if (o.i !== 0 && o.typ !== 'show') for (let x = 16; x < b.till - 6; x += 2 + R() * 3) if (R() < M.tradt * (0.5 + sv * 0.5) && fri(x, 6)) b.trad.push({ x, h: M.tradh[0] + R() * (M.tradh[1] - M.tradh[0]) });

  // faror: en sort per område, fler när det blir svårare
  const fara = (typ, n0, f) => { const n = lv ? Math.round(n0 * lang / 130) : n0; for (let i = 0; i < n; i++) { const x = 26 + (i + 0.3 + R() * 0.4) * (lang - 34) / n; if (fri(x, 9)) b.faror.push({ typ, x, fas: R() * 9, ...f(x) }); } };
  if (o.i !== 0 && sv > 0.12 && o.typ !== 'show') {
    if (o.omr === 'meadows' || o.omr === 'forest') fara('birds', sv > 0.6 ? 2 : 1, (x) => ({ y0: mark(x) + 16 + R() * 6, r: 1.6 }));
    if (o.omr === 'lake') fara('balloon', 1, (x) => ({ y0: mark(x) + 19, r: 3 }));
    if (o.omr === 'glacier') fara('snow', sv > 0.5 ? 2 : 1, () => ({ r: 2.4, per: 7 }));
    if (o.omr === 'volcano') fara('geyser', sv > 0.5 ? 3 : 2, () => ({ r: 2.2, per: 5 }));
    if (o.omr === 'coast') fara('gulls', 2, (x) => ({ y0: mark(x) + 15 + R() * 7, r: 1.6 }));
  }

  // en gömd get i varje bana
  if (o.i !== 0 && o.typ !== 'show') for (let k = 0; k < 24; k++) {
    const x = Math.round(22 + R() * (lang - 30));
    if (!fri(x, 9) || b.trad.some((t) => Math.abs(t.x - x) < 4) || b.faror.some((f) => Math.abs(f.x - x) < 8)) continue;
    platta(x, 2, mark(x)); b.get = { x, vem: 'goat', gomd: true, lage: 'vantar' }; break;
  }
  for (const m of [...b.mal, ...b.trad, ...b.faror, b.get, b.plats]) if (m && m.y == null) m.y = mark(m.x);
  return b;
}
export function markVid(b, x) { const q = klamp(x - b.fran, 0, b.hojd.length - 1.001), i = Math.floor(q), f = q - i; return b.hojd[i] * (1 - f) + b.hojd[i + 1] * f; }

// ---- kampanjens uppdrag ----
export function uppdrag(i) {
  const o = Math.floor(i / B.PER_OMRADE), n = i % B.PER_OMRADE, omr = B.OMRADEN[o].k, svar = klamp((o * 8 + n) / 58, 0, 1), R = slump(i * 31 + 5);
  return {
    i, o, nr: n, omr, typ: PLAN[omr][n], svar, fro: i * 101 + 13, vind: i < 3 ? 0 : (svar * 3.2 + (o === 5 ? 1 : 0)) * (R() < 0.5 ? -1 : 1),
    dimma: (o === 3 && n % 4 === 1) || (o === 5 && n % 5 === 2), natt: (o === 3 && n % 5 === 3) || (o === 4 && n % 4 === 2) || (o === 5 && n % 3 === 0),
  };
}
// Tillfälliga larm: samma områden men nya platser varje gång
export function larm(omr, fro, rang) {
  const o = B.OMRADEN.findIndex((q) => q.k === omr), R = slump(fro * 7 + 3), a = uppdrag(o * B.PER_OMRADE + Math.floor(R() * B.PER_OMRADE));
  if ((a.typ === 'stretcher' && rang < B.OPPNAR.stretcher) || (a.typ === 'cargo' && rang < B.OPPNAR.cargo)) a.typ = 'hoist';
  const Q = slump(fro * 53 + 9); Q(); const rar = a.typ === 'hoist' && rang >= B.RAR.rang && Q() < B.RAR.chans ? RARA[Math.floor(Q() * 3)] : null;
  return { ...a, rar, i: -1, fro: fro * 13 + 7, nr: Math.floor(R() * 14), tillf: true, antal: ['hoist', 'boat'].includes(a.typ) ? 2 + (R() < 0.4 ? 1 : 0) : 1 };
}
const VECKODAG = [['meadows', 'hoist'], ['lake', 'boat'], ['glacier', 'hoist'], ['forest', 'stretcher'], ['coast', 'hoist'], ['lake', 'cargo'], ['forest', 'water']];
export function dagensLarm(dag) {
  const R = slump(dag * 17), [omr, typ] = VECKODAG[dag % 7];
  return { i: -1, o: B.OMRADEN.findIndex((q) => q.k === omr), nr: dag % 14, omr, typ, dagens: dag, svar: 0.4, fro: dag * 5 + 1, vind: (R() * 2 + 0.6) * (R() < 0.5 ? -1 : 1), dimma: dag % 5 === 0, natt: dag % 6 === 3, antal: 2 };
}
export const flyguppvisning = (vecka) => ({ i: -1, o: vecka % 6, omr: B.OMRADEN[vecka % 6].k, typ: 'show', svar: 0.3, nr: 0, fro: vecka * 19 + 2, vind: 0, vecka, lang: 180 });
const STORM = [['meadows', 'hoist'], ['forest', 'stretcher'], ['lake', 'boat'], ['glacier', 'hoist'], ['coast', 'boat']];
export function stormlarm(vecka, n) {
  const [omr, typ] = STORM[n];
  return { i: -1, o: B.OMRADEN.findIndex((q) => q.k === omr), nr: vecka + n * 3, omr, typ, storm: n, vecka, svar: 0.3 + n * 0.1, fro: vecka * 11 + n * 5, antal: 1, vind: (2.4 + n * 0.3) * (n % 2 ? -1 : 1), natt: n === 4 };
}
// veckans långflygning: samma väg för alla, bara områden som alla på rätt rang har öppnat
export const langflygning = (vecka) => { const omr = ['meadows', 'glacier', 'forest', 'lake'][vecka % 4]; return { i: -1, o: B.OMRADEN.findIndex((q) => q.k === omr), omr, typ: 'long', svar: 0.4, nr: vecka % 14, fro: vecka * 23 + 6, vind: vecka % 2 ? 0.8 : -0.8, vecka }; };
// månadens räddning: tolv larm i snö och norrsken
const VTYP = ['hoist', 'hoist', 'drop', 'hoist', 'stretcher', 'hoist', 'drop', 'hoist', 'hoist', 'stretcher', 'hoist', 'hoist'];
export function handelselarm(k, n, rang = 36) {
  const typ = VTYP[n] === 'stretcher' && rang < B.OPPNAR.stretcher ? 'hoist' : VTYP[n];
  return { i: -1, o: 3, omr: 'glacier', typ, handelse: k, hn: n, natt: true, svar: 0.1 + n * 0.03, nr: n, fro: 7000 + n * 37, vind: n < 2 ? 0 : (n % 2 ? 1 : -1) * (0.6 + n * 0.1), antal: n < 2 ? 1 : 2, gast: typ === 'hoist' ? VINTER[[0, 1, 0, 2, 0, 0, 0, 1, 2, 0, 0, 2][n]] : null };
}
