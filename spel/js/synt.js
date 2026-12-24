// Rescue Pilots ljud, uträknade i kod när spelet startar: rotorn, vinschen, vädret, effekterna och tre låtar.
// Inga inspelningar och inget AI-ljud. Allt räknas i 22 050 Hz mono och delas upp i små bitar så att bilden inte hackar.
export const HZ = 22050;
const { sin, cos, exp, min, max, abs, PI, round, floor } = Math, W = 2 * PI, midi = (n) => 440 * 2 ** ((n - 69) / 12);
const tarning = (s) => () => { s = (s * 16807) % 2147483647; return s / 1073741823.5 - 1; };
const tyst = (sek) => new Float32Array(round(sek * HZ));
// lägg fn(tid, andel) från t och l sekunder framåt. Med varv fortsätter klangen från början, så att en låt går runt utan skarv
function lagg(ut, t, l, fn, varv) { const a = round(t * HZ), n = floor(l * HZ); for (let i = 0; i < n; i++) { let j = a + i; if (j >= ut.length) { if (!varv) return; j %= ut.length; } ut[j] += fn(i / HZ, i / n); } }
// svängning med övertoner [gånger, styrka, dämpning], tonhöjden får följa kurvan hojd(andel)
function klang(ut, t, l, hz, v, over, { in: upp = 0.004, hojd, dall = 0, varv } = {}) {
  const n = floor(l * HZ), a = round(t * HZ), N = ut.length, ned = 0.03 * HZ, in0 = upp * HZ;
  for (const [g, s, d] of over) {
    if (hz * g > 9500) continue; let x = 0, y = s * v, c = 1, z = 0; const fall = exp(-d / HZ);   // en visare som snurrar och krymper. Tonhöjden räknas om var 32:a punkt
    for (let i = 0; i < n; i++) {
      if (!(i & 31)) { const f = W * hz * g * (hojd ? hojd(i / n) : 1) * (1 + dall * sin(W * 5.4 * i / HZ) * min(1, i * 3 / HZ)) / HZ; c = cos(f) * fall; z = sin(f) * fall; }
      let j = a + i; if (j >= N) { if (!varv) break; j %= N; } ut[j] += x * (i < in0 ? i / in0 : 1) * (n - i < ned ? (n - i) / ned : 1); const q = x * c + y * z; y = y * c - x * z; x = q;
    }
  }
}
// brus mellan låg och hög gräns i Hz. Gränsen kan glida mot slut
function blas(ut, t, l, v, lag, hog, form, fro = 1, slut = hog, varv) {
  const r = tarning(fro * 7919 + 13), kl = 1 - exp(-W * lag / HZ); let p = 0, q = 0, b = 0;
  lagg(ut, t, l, (x, u) => { const k = 1 - exp(-W * (hog + (slut - hog) * u) / HZ); p += (r() - p) * k; q += (p - q) * k; b += (q - b) * kl; return (q - b) * v * form(u, x); }, varv);
}
const small = (k) => (u) => exp(-k * u) * min(1, u * 50), vag = (u) => sin(PI * u) ** 1.4, jamn = () => 1;
const GLAS = [[1, 1, 3], [2.76, 0.3, 6], [5.4, 0.12, 12]], TRAT = [[1, 1, 16], [2.6, 0.4, 28], [6.1, 0.12, 60]], JARN = [[1, 1, 14], [1.6, 0.7, 18], [2.4, 0.5, 22], [4.2, 0.3, 30]];
const PIPA = [[1, 1, 0], [2, 0.16, 0], [3, 0.05, 0]], DRAGSPEL = [[1, 1, 0], [2, 0.5, 0], [3, 0.4, 0], [4, 0.22, 0], [6, 0.1, 0]];
// en anslagen sträng: en kort brusbit som går runt och dämpas (gitarren)
function strang(ut, t, n, l, v, varv) { const N = round(HZ / midi(n)), r = tarning(n * 31 + 7), s = new Float32Array(N); let f = 0; for (let i = 0; i < N; i++) { f += (r() - f) * 0.55; s[i] = f; } let i = 0, m = 0; for (const x of s) m += x / N; lagg(ut, t, l, (x, u) => { const j = i % N, k = (i + 1) % N, y = s[j]; s[j] = (s[j] + s[k]) * 0.4985; i++; return (y - m) * v * min(1, (1 - u) * 8); }, varv); }
const trumma = (ut, t, v, varv) => { blas(ut, t, 0.13, v, 900, 6500, small(7), round(t * 91) + 3, 6500, varv); klang(ut, t, 0.09, 190, v * 0.35, [[1, 1, 30]], { varv }); };

// [sekunder, uträkningen, går runt]
const EFFEKT = {
  rotor: [2, (d) => { const r = tarning(41); let a = 0, b = 0; for (let i = 0; i < d.length; i++) { const x = i / HZ, p = (x * 11) % 1, s = exp(-p * 6) * min(1, p * 30); a += (r() - a) * 0.09; b += (a - b) * 0.2; d[i] = b * (0.5 + 3.2 * s) + sin(W * 44 * x) * (0.1 + 0.3 * s) + sin(W * 88 * x) * 0.12 * s + sin(W * 176 * x) * 0.03; } }, 1],
  vind: [6, (d) => { const r = tarning(5); let a = 0, b = 0; for (let i = 0; i < d.length; i++) { const x = i / HZ, k = 0.055 + 0.03 * sin(W * x / 3) + 0.012 * sin(W * x); a += (r() - a) * k; b += (a - b) * k; d[i] = b * (1 + 0.45 * sin(W * x / 6)); } }, 1],
  vinsch: [2, (d) => { for (let i = 0; i < d.length; i++) { const x = i / HZ, g = 0.6 + 0.4 * sin(W * 7 * x); d[i] = (((x * 140) % 1) - 0.5) * 0.16 + sin(W * 280 * x) * 0.16 + sin(W * 1130 * x + 1.5 * sin(W * 7 * x)) * 0.05 * g; } for (let k = 0; k < 14; k++) klang(d, k / 7, 0.05, 900, 0.25, JARN); }, 1],
  regn: [3, (d) => { blas(d, 0, 3.4, 0.55, 1200, 7000, jamn, 8); const r = tarning(77); for (let k = 0; k < 130; k++) blas(d, (r() + 1) * 1.6, 0.02, 0.9, 1500, 7500, small(6), k + 20); }, 1],
  start: [2.4, (d) => { let p = 0; const r = tarning(3); let a = 0; for (let i = 0; i < d.length; i++) { const u = i / d.length; p += (3 + 13 * u * u) / HZ; const s = exp(-(p % 1) * 6); a += (r() - a) * 0.1; d[i] = (a * 2.4 * s + sin(W * 60 * p % W) * 0.2 * s) * min(1, u * 6) * min(1, (1 - u) * 5); } klang(d, 0, 2.3, 210, 0.16, [[1, 1, 0], [2, 0.4, 0]], { in: 0.4, hojd: (u) => 0.6 + 1.5 * u }); }],
  larm: [1.5, (d) => { for (const t of [0, 0.75]) for (let k = 0; k < 9; k++) klang(d, t + k * 0.05, 0.12, k % 2 ? 1175 : 988, 0.4, GLAS); blas(d, 0.5, 0.18, 0.35, 900, 3000, vag, 9); }],
  krok: [0.35, (d) => { klang(d, 0, 0.06, 1500, 0.6, JARN); klang(d, 0.07, 0.26, 860, 1, JARN); blas(d, 0.07, 0.03, 0.8, 900, 6000, small(5), 4); }],
  ombord: [0.9, (d) => { blas(d, 0, 0.45, 0.6, 300, 1500, vag, 12, 2600); klang(d, 0.44, 0.22, 120, 0.9, TRAT); klang(d, 0.46, 0.2, 640, 0.3, JARN); }],
  landa: [0.55, (d) => { klang(d, 0, 0.3, 96, 0.9, TRAT, { hojd: (u) => 1 - 0.4 * u }); const r = tarning(19); for (let k = 0; k < 16; k++) blas(d, (r() + 1) * 0.16, 0.04, 0.8, 500, 3200, small(6), k + 30); }],
  stot: [0.5, (d) => { klang(d, 0, 0.32, 170, 1, [[1, 1, 11], [2, 0.3, 18]], { hojd: (u) => 1 - 0.55 * u }); blas(d, 0.02, 0.4, 0.8, 1100, 5200, small(5), 33); }],
  get: [0.75, (d) => { let p = 0, a = 0, b = 0; lagg(d, 0, 0.75, (x, u) => { p += (405 + 60 * sin(PI * u) - 70 * u + 26 * sin(W * 11 * x)) / HZ; const s = (p % 1) * 2 - 1; a += (s - a) * 0.34; b += (a - b) * 0.05; return (a - b) * (0.72 + 0.28 * sin(W * 11 * x)) * min(1, u * 14) * min(1, (1 - u) * 4); }); }],
  plask: [0.95, (d) => { blas(d, 0, 0.8, 1.2, 250, 4200, small(5), 51, 900); const r = tarning(6); for (let k = 0; k < 9; k++) klang(d, 0.12 + (r() + 1) * 0.3, 0.08, 620 + r() * 260, 0.22, [[1, 1, 26]], { hojd: (u) => 1 + 0.8 * u }); }],
  fraes: [1, (d) => blas(d, 0, 1, 1, 2200, 8000, (u) => min(1, u * 14) * exp(-3 * u), 61, 5000)],
  paket: [0.6, (d) => { blas(d, 0, 0.32, 1.2, 90, 700, vag, 71, 1500); klang(d, 0.12, 0.3, 92, 0.7, [[1, 1, 9]], { hojd: (u) => 1 - 0.35 * u }); }],
  ring: [0.85, (d) => { klang(d, 0, 0.8, midi(88), 0.7, GLAS); klang(d, 0.05, 0.75, midi(95), 0.35, GLAS); }],
  faglar: [1, (d) => { for (const [t, hz] of [[0, 3100], [0.11, 3500], [0.27, 2900], [0.36, 3400]]) klang(d, t, 0.09, hz, 0.45, [[1, 1, 5]], { in: 0.01, hojd: (u) => 1 + 0.25 * sin(PI * u) }); for (let k = 0; k < 7; k++) blas(d, 0.4 + k * 0.075, 0.06, 0.8 - k * 0.09, 500, 2600, vag, k + 80); }],
  geyser: [1.6, (d) => { blas(d, 0, 1.6, 1.2, 160, 900, (u) => min(1, u * 9) * (1 - u), 91, 3800); blas(d, 0.1, 1.4, 0.5, 2400, 7500, vag, 92); }],
  bygg: [0.95, (d) => { klang(d, 0, 0.2, 150, 1, TRAT); for (const t of [0.28, 0.43, 0.58, 0.73]) { klang(d, t, 0.12, 470 + t * 90, 0.8, TRAT); blas(d, t, 0.03, 0.8, 900, 5000, small(6), round(t * 99)); } }],
  jubel: [1.9, (d) => { const r = tarning(23); for (let k = 0; k < 70; k++) { const t = (r() + 1) * 0.85; blas(d, t, 0.045, (1.1 - t * 0.55) * 1.2, 700, 3300 + r() * 800, small(6), k + 100); } for (const [t, n] of [[0, 74], [0.1, 78], [0.2, 81], [0.3, 86]]) klang(d, t, 0.5, midi(n), 0.34, PIPA, { in: 0.02, dall: 0.006 }); }],
  klar: [1.7, (d) => { [[0, 67], [0.15, 71], [0.3, 74]].forEach(([t, n], i) => klang(d, t, i > 1 ? 0.9 : 0.2, midi(n + 12), 0.36, PIPA, { in: 0.02, dall: 0.007 })); for (const [t, a] of [[0, [43, 55, 62]], [0.3, [43, 55, 59, 62, 67]]]) a.forEach((n, i) => strang(d, t + i * 0.012, n, 1.35, 0.55)); }],
  fanfar: [2.9, (d) => { [[0, 74, 0.14], [0.16, 74, 0.14], [0.32, 79, 0.3], [0.64, 83, 0.14], [0.8, 81, 0.14], [0.96, 86, 1.5]].forEach(([t, n, l]) => klang(d, t, l, midi(n), 0.34, PIPA, { in: 0.02, dall: 0.008 })); for (const [t, a] of [[0, [43, 59, 62]], [0.32, [48, 60, 64]], [0.64, [50, 57, 66]], [0.96, [43, 55, 59, 62, 67]]]) a.forEach((n, i) => strang(d, t + i * 0.012, n, 1.8, 0.6)); for (let k = 0; k < 12; k++) trumma(d, k * 0.08, 0.1 + k * 0.022); trumma(d, 0.98, 0.5); }],
  stjarna: [0.8, (d) => { klang(d, 0, 0.7, midi(91), 0.6, GLAS); klang(d, 0.07, 0.7, midi(98), 0.4, GLAS); }],
  mynt: [0.42, (d) => { for (const [t, hz] of [[0, 2300], [0.06, 2850], [0.13, 2500]]) klang(d, t, 0.25, hz, 0.5, JARN); }],
  klick: [0.09, (d) => { klang(d, 0, 0.05, 1250, 0.7, TRAT); blas(d, 0, 0.012, 0.7, 1500, 7000, small(4), 2); klang(d, 0.035, 0.05, 780, 0.5, TRAT); }],
  nej: [0.5, (d) => { klang(d, 0, 0.17, midi(64), 0.35, DRAGSPEL, { in: 0.015 }); klang(d, 0.19, 0.28, midi(59), 0.35, DRAGSPEL, { in: 0.015 }); }],
};

// Låtarna: ackord per takt (fyra slag), melodin som [slag, ton, längd i slag]. Egna melodier
const D = [38, 57, 62, 66], G = [43, 55, 59, 62], A = [45, 57, 61, 64], Hm = [47, 59, 62, 66], Em = [40, 55, 59, 64], C = [48, 55, 60, 64], Dg = [38, 57, 62, 66], Am = [45, 57, 60, 64], H7 = [47, 57, 63, 66];
const LAT = {
  basen: { bpm: 88, ack: [D, G, D, A, Hm, G, A, D, G, D, Em, A, Hm, G, A, D], plock: [0, 2, 3, 1, 2, 3, 1, 2], pip: 0.15, matta: 0.02,
    mel: [[0, 78, 1.5], [1.5, 76, 0.5], [2, 74, 2], [4, 71, 1], [5, 74, 1], [6, 79, 2], [8, 78, 1.5], [9.5, 74, 0.5], [10, 81, 2], [12, 76, 3], [16, 74, 1], [17, 78, 1], [18, 83, 2], [20, 83, 1], [21, 81, 0.5], [21.5, 79, 0.5], [22, 78, 2], [24, 76, 1.5], [25.5, 78, 0.5], [26, 73, 2], [28, 74, 3.5],
      [32, 79, 2], [34, 83, 1], [35, 81, 1], [36, 81, 1.5], [37.5, 78, 0.5], [38, 74, 2], [40, 76, 1], [41, 79, 1], [42, 83, 2], [44, 81, 3], [48, 83, 1.5], [49.5, 81, 0.5], [50, 78, 2], [52, 79, 1], [53, 78, 1], [54, 74, 2], [56, 76, 1], [57, 81, 1], [58, 79, 1], [59, 76, 1], [60, 74, 3.5]] },
  flyg: { bpm: 124, ack: [G, G, C, G, Em, C, Dg, Dg, G, G, C, G, Em, C, Dg, G, C, C, G, G, Am, Am, Dg, Dg, C, C, G, Em, C, Dg, G, G], plock: [0, 2, 3, 2, 1, 3, 2, 3], pip: 0.17, matta: 0.014, marsch: 0.09,
    mel: [[0, 74, 1], [1, 79, 1.5], [2.5, 81, 0.5], [3, 83, 1], [4, 86, 2], [6, 83, 2], [8, 84, 1.5], [9.5, 83, 0.5], [10, 79, 2], [12, 83, 3], [16, 79, 1], [17, 83, 1], [18, 88, 2], [20, 86, 1], [21, 84, 1], [22, 79, 2], [24, 81, 1.5], [25.5, 83, 0.5], [26, 81, 1], [27, 78, 1], [28, 74, 3],
      [32, 74, 1], [33, 79, 1.5], [34.5, 81, 0.5], [35, 83, 1], [36, 86, 2], [38, 83, 2], [40, 84, 1.5], [41.5, 86, 0.5], [42, 88, 2], [44, 86, 3], [48, 88, 1.5], [49.5, 86, 0.5], [50, 83, 2], [52, 84, 1], [53, 83, 1], [54, 79, 2], [56, 81, 1], [57, 78, 1], [58, 81, 1], [59, 78, 1], [60, 79, 3],
      [64, 84, 2], [66, 88, 2], [68, 91, 1.5], [69.5, 88, 0.5], [70, 84, 2], [72, 83, 2], [74, 86, 2], [76, 83, 3], [80, 81, 2], [82, 84, 2], [84, 88, 1.5], [85.5, 84, 0.5], [86, 81, 2], [88, 78, 1], [89, 81, 1], [90, 86, 2], [92, 86, 3], [96, 88, 1.5], [97.5, 86, 0.5], [98, 84, 2], [100, 79, 1], [101, 84, 1], [102, 88, 2], [104, 86, 1.5], [105.5, 83, 0.5], [106, 79, 2], [108, 83, 2], [110, 79, 2], [112, 84, 1], [113, 83, 1], [114, 79, 2], [116, 81, 1.5], [117.5, 83, 0.5], [118, 78, 2], [120, 79, 6]] },
  storm: { bpm: 132, ack: [Em, Em, C, Dg, Em, Em, Am, H7, Em, Em, C, Dg, Am, H7, Em, Em, C, Dg, Em, Em, C, Dg, G, H7], plock: [0, 3, 2, 3, 0, 3, 2, 1], pip: 0.15, matta: 0.03, marsch: 0.13, bas: 0.13,
    mel: [[0, 76, 1.5], [1.5, 79, 0.5], [2, 83, 2], [4, 81, 0.5], [4.5, 79, 0.5], [5, 78, 1], [6, 76, 2], [8, 79, 1.5], [9.5, 76, 0.5], [10, 84, 2], [12, 81, 1], [13, 78, 1], [14, 74, 2], [16, 76, 1.5], [17.5, 79, 0.5], [18, 83, 2], [20, 88, 2], [22, 83, 2], [24, 84, 1], [25, 81, 1], [26, 76, 2], [28, 75, 1], [29, 78, 1], [30, 83, 2],
      [32, 88, 1.5], [33.5, 86, 0.5], [34, 83, 2], [36, 79, 1], [37, 83, 1], [38, 76, 2], [40, 84, 1], [41, 83, 1], [42, 79, 2], [44, 81, 1], [45, 86, 1], [46, 78, 2], [48, 81, 1], [49, 84, 1], [50, 88, 2], [52, 87, 1.5], [53.5, 83, 0.5], [54, 78, 2], [56, 76, 6],
      [64, 84, 2], [66, 79, 2], [68, 86, 2], [70, 81, 2], [72, 83, 1.5], [73.5, 84, 0.5], [74, 83, 1], [75, 79, 1], [76, 76, 3], [80, 84, 1], [81, 88, 1], [82, 91, 2], [84, 90, 1], [85, 86, 1], [86, 81, 2], [88, 83, 2], [90, 86, 2], [92, 87, 1], [93, 83, 1], [94, 78, 2]] },
};
function* skriv(L) {
  const s = 60 / L.bpm, ut = tyst(L.ack.length * 4 * s); let n = 0;
  for (const [i, a] of L.ack.entries()) {
    const t = i * 4 * s; for (let k = 0; k < 8; k++) { strang(ut, t + k * s / 2 + (k % 2) * 0.01, a[L.plock[k]], 1.5, k % 4 ? 0.2 : 0.3, true); if (k === 3) yield; }
    klang(ut, t, 1.8 * s, midi(a[0]), L.bas || 0.16, [[1, 1, 1], [2, 0.3, 2]], { in: 0.015, varv: true }); klang(ut, t + 2 * s, 1.6 * s, midi(a[0] + (L.bas ? 0 : 7)), 0.11, [[1, 1, 1.4], [2, 0.3, 2]], { in: 0.015, varv: true }); yield;
    for (const m of a.slice(1)) klang(ut, t, 4 * s, midi(m), L.matta, [[1, 1, 0], [2, 0.4, 0], [3, 0.2, 0]], { in: 0.3, varv: true }); yield;
    if (L.marsch) for (const [b, v] of [[0, 0.5], [1, 1], [1.5, 0.4], [2, 0.5], [2.5, 0.5], [3, 1], [3.25, 0.35], [3.5, 0.5], [3.75, 0.35]]) trumma(ut, t + b * s, v * L.marsch, true); else for (let b = 0; b < 4; b++) blas(ut, t + (b + 0.5) * s, 0.07, 0.05, 3000, 8000, vag, b + 5, 8000, true);
    yield;
  }
  for (const [b, m, l] of L.mel) { klang(ut, b * s, l * s * 0.94, midi(m), L.pip, PIPA, { in: 0.035, dall: 0.007, varv: true }); blas(ut, b * s, min(0.12, l * s), L.pip * 0.3, 1500, 5000, vag, m, 5000, true); if (++n % 3 === 0) yield; }
  return ut;
}
// toppen får vara högst niva, och ett tätt ljud hålls nere så att alla låter ungefär lika starka
const topp = (d, niva, matt = 1) => { let m = 0, e = 0; for (const x of d) { m = max(m, abs(x)); e += x * x; } const g = m ? min(niva / m, matt / Math.sqrt(e / d.length)) : 1; for (let i = 0; i < d.length; i++) d[i] *= g; return d; };
export const EFFEKTER = Object.keys(EFFEKT), LATAR = Object.keys(LAT);
export function effekt(namn) {
  const [l, gor, runt] = EFFEKT[namn]; if (!runt) { const d = tyst(l); gor(d); return topp(d, 0.8, 0.2); }
  // slingan räknas en kvarts sekund för lång, och svansen tonas in över början
  const svans = round(HZ / 4), d = tyst(l + 0.25); gor(d); const ut = d.slice(0, round(l * HZ)); for (let i = 0; i < svans; i++) { const u = i / svans; ut[i] = d[i] * u + (d[ut.length + i] || 0) * (1 - u); } return topp(ut, 0.8, 0.2);
}
export async function lat(namn) { const g = skriv(LAT[namn]); for (;;) { const r = g.next(); if (r.done) return topp(r.value, 0.75); await new Promise((ja) => setTimeout(ja, 16)); } }
// i en egen tråd: får ett namn, svarar med vågen
if (typeof document === 'undefined' && typeof self !== 'undefined' && self.postMessage) self.onmessage = async ({ data: n }) => { const d = LAT[n] ? await lat(n) : effekt(n); self.postMessage([n, d], [d.buffer]); };
