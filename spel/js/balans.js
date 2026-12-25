// Alla siffror i Rescue Pilot: löner, priser, väntan, krav, gåvor och köp. Ingen annan fil får ha en balanssiffra.
//
// Så hänger det ihop: varje rang har ett antal köp (trappan) och ett antal uppdrag (uppdragPerRang).
// Ett köp kostar ungefär uppPerKop(rang) uppdrags lön, och rangens alla köp gör tillsammans lönen LONSTEG gånger högre.
export const TOPPRANG = 36;
export const GRUNDLON = 60;                       // mynt för ett trestjärnigt uppdrag på rang 1
export const LONSTEG = 1.25;
export const uppPerKop = (r) => Math.min(3.6, 1.3 + r * 0.09);
export const uppdragPerRang = (r) => Math.max(2, TRAPPA[r].length) * uppPerKop(r);
export const BORJA = { mynt: 40, marken: 10 };

// ---- ett uppdrag ----
export const LON = { stjarna: [0.3, 0.65, 0.85, 1], forsta: 150, get: 0.15, extra: 0.12 };   // get = gömd get, extra = per extra passagerare
export const ERF = { uppdrag: 10, stjarna: 3, nytt: 4 };
export const rangKrav = (r) => Math.round(uppdragPerRang(r) * (18 - Math.max(0, r - 6) * 0.17));
export const SVARIGT = { partid: 1.45, mjuk: 5, bar: 3.7, stotar: 3 };

// ---- det man köper för mynt: r = rang för nivå 1, steg = ranger mellan nivåerna, max = antal nivåer, v = pris mot rangens snitt ----
export const HELIKOPTRAR = {
  bumble: { r: 1, fart: 1, lyft: 1, vinsch: 1, skrov: 0 },
  wren: { r: 8, fart: 1.12, lyft: 1.05, vinsch: 1, skrov: 0 },
  otter: { r: 12, fart: 1.05, lyft: 1.05, vinsch: 1.15, skrov: 1 },
  ibex: { r: 16, fart: 1.1, lyft: 1.18, vinsch: 1.1, skrov: 1 },
  comet: { r: 22, fart: 1.28, lyft: 1.12, vinsch: 1.05, skrov: 0 },
  owl: { r: 25, fart: 1.15, lyft: 1.15, vinsch: 1.25, skrov: 1 },
  walrus: { r: 29, fart: 1.12, lyft: 1.3, vinsch: 1.2, skrov: 2 },
  titan: { r: 34, fart: 1.22, lyft: 1.35, vinsch: 1.35, skrov: 2 },
};
for (const k in HELIKOPTRAR) Object.assign(HELIKOPTRAR[k], { max: 1, steg: 1, v: 1.2 });
export const DELAR = {
  winch: { r: 1, steg: 2, max: 19, v: 0.9 },      // längre vajer, fortare vinsch
  engine: { r: 1, steg: 2, max: 19, v: 1 },       // stiger och flyger fortare
  hook: { r: 2, steg: 2, max: 18, v: 0.85 },      // kroken fäster på längre håll och svänger mindre
  hull: { r: 3, steg: 3, max: 12, v: 0.95 },      // tål mer
};
export const HUS = {
  kitchen: { r: 2, steg: 5, max: 7, v: 0.9 }, medbay: { r: 5, steg: 5, max: 7, v: 1 },
  radio: { r: 7, steg: 5, max: 6, v: 1 }, hangar: { r: 9, steg: 5, max: 6, v: 1.1 },
  workshop: { r: 11, steg: 5, max: 6, v: 1 }, weather: { r: 15, steg: 4, max: 6, v: 1.1 },
  goatpen: { r: 13, steg: 4, max: 6, v: 0.9 }, tower: { r: 19, steg: 4, max: 5, v: 1.1 },
  cabin: { r: 26, steg: 2, max: 5, v: 1 }, observatory: { r: 27, steg: 2, max: 5, v: 1.2 },
  beacon: { r: 32, steg: 1, max: 5, v: 1.2 },
};
// gåva på färden: vinsch, mjuk landning, tid, stötar, getter, lön
export const FOLK = {
  juniper: { r: 1, g: 'stotar' }, moss: { r: 3, g: 'vinsch' }, pip: { r: 6, g: 'getter' }, odile: { r: 9, g: 'tid' },
  bram: { r: 10, g: 'lon' }, tove: { r: 13, g: 'mjuk' }, rufus: { r: 15, g: 'vinsch' }, ines: { r: 18, g: 'tid' },
  gus: { r: 21, g: 'stotar' }, saga: { r: 24, g: 'getter' }, hollis: { r: 28, g: 'lon' }, wilma: { r: 33, g: 'mjuk' },
};
for (const k in FOLK) Object.assign(FOLK[k], { steg: 4, max: 5, v: 0.8 });
export const KOPFOLK = { fern: { g: 'mjuk' } };
export const gavaKraft = (n) => 1 + 0.25 * (n - 1);           // en medlem på nivå n
// vad gåvan ger per kraft. hjartmjuk: den som ger hjärtan ger också mjukare landning för varje nivå över den första
export const GAVOR = { vinsch: 0.2, mjuk: 0.2, tid: 0.1, getter: 0.5, lon: 0.05, hjartmjuk: 0.24 };
export const hjartan = (kraft) => Math.round(kraft);
export const VAROR = { ...HELIKOPTRAR, ...DELAR, ...HUS, ...FOLK };
export const sort = (k) => (HELIKOPTRAR[k] ? 'heli' : DELAR[k] ? 'del' : HUS[k] ? 'hus' : 'folk');
export const FRAN_BORJAN = { bumble: 1, winch: 1, engine: 1, juniper: 1 };

// trappan: vilka köp som hör till vilken rang
export const kravRang = (k, n) => VAROR[k].r + (n - 1 - (FRAN_BORJAN[k] ? 1 : 0)) * VAROR[k].steg;
export const TRAPPA = Array.from({ length: TOPPRANG + 1 }, () => []);
export const hogsta = {};
for (const k in VAROR) {
  hogsta[k] = FRAN_BORJAN[k] || 0;
  for (let n = hogsta[k] + 1; n <= VAROR[k].max; n++) { const r = kravRang(k, n); if (r > TOPPRANG) break; TRAPPA[r].push([k, n]); hogsta[k] = n; }
}
const tyngd = TRAPPA.map((l) => l.reduce((s, [k]) => s + VAROR[k].v, 0));
export const lonVid = (r) => GRUNDLON * LONSTEG ** (r - 1);
export const EXTRA = 1.18;                        // uppdragens lön + gåvor, dagsuppdrag och besättningar, mätt av balansagenten
export function jamnt(x) { if (x < 50) return Math.max(5, Math.round(x / 5) * 5); const p = 10 ** (Math.floor(Math.log10(x)) - 1); return Math.round(x / p) * p; }
export const pris = (k, n) => { const r = kravRang(k, n); return jamnt(lonVid(r) * 1.24 * uppdragPerRang(r) * EXTRA * VAROR[k].v / tyngd[r]); };
export const lyfter = (k, n) => LONSTEG ** (VAROR[k].v / tyngd[kravRang(k, n)]);

// ---- väntan: nya hus och helikoptrar tar tid ----
export const BYGGTID = { kitchen: 60, medbay: 600, radio: 600, wren: 600, hangar: 2700, workshop: 2700, otter: 2700, goatpen: 2700, weather: 7200, ibex: 7200, tower: 7200, comet: 7200, cabin: 7200, owl: 21600, observatory: 21600, walrus: 21600, beacon: 21600, titan: 21600 };
export const HOPPA = [[60, 2], [600, 6], [2700, 15], [7200, 29], [21600, 62]];
export function hoppKostar(sek) {
  if (sek <= 10) return 0;
  if (sek <= 60) return 2;
  for (let i = 1; i < HOPPA.length; i++) { const [t1, p1] = HOPPA[i], [t0, p0] = HOPPA[i - 1]; if (sek <= t1) return Math.ceil(p0 + (p1 - p0) * (sek - t0) / (t1 - t0)); }
  return 62;
}

// ---- områdena, 20 uppdrag i varje ----
export const OMRADEN = [
  { k: 'meadows', r: 1 }, { k: 'forest', r: 6 }, { k: 'lake', r: 12 }, { k: 'glacier', r: 18 }, { k: 'volcano', r: 23 }, { k: 'coast', r: 30 },
];
export const PER_OMRADE = 20;
export const uppdragRang = (i) => { const o = Math.floor(i / PER_OMRADE), a = OMRADEN[o].r, b = OMRADEN[o + 1]?.r ?? TOPPRANG; return a + Math.floor((i % PER_OMRADE) / PER_OMRADE * (b - a)); };
// nya sätt att spela
export const OPPNAR = { album: 2, drop: 3, daily: 4, stretcher: 5, water: 6, errands: 7, show: 10, boat: 12, lend: 13, fog: 14, cargo: 16, avalanche: 18, night: 19, storm: 20, long: 21, geyser: 23, lightning: 30 };
// långflygningen: en tank, ny väg varje vecka. marken = [antal räddade, märken], en gång var per vecka
export const LANG = { tank: 65, antal: 22, stj: [5, 9, 13], marken: [[5, 2], [9, 3], [13, 4]] };
// ovanliga gäster på de tillfälliga larmen
export const RAR = { rang: 4, chans: 0.14 };
// månadens räddning: fran = [år, månad 0–11, dag], per = nya larm i veckan, lon = [klarade larm, märken eller lack]
export const HANDELSER = [{ k: 'winter', fran: [2026, 11, 28], dagar: 28, rang: 4, per: 3, antal: 12, lon: [[4, 10], [8, 15], [12, 'frost']] }];

// ---- besättningar på egna uppdrag: lönen räknas i spelarens egna uppdrag ----
export const EGNA = [{ sek: 1800, lon: 0.5 }, { sek: 7200, lon: 0.9 }, { sek: 28800, lon: 1.5 }];
export const EGNA_LAG = { bas: 1, extra: 1 };     // extra lag från köpet Extra Crew
export const NY_VAN = 0.12;                       // chansen att laget har med sig en ny vän till albumet

// ---- räddningsmärken (köpvalutan) ----
export const MARKEN = { rang: 4, trea: 1, dagens: 3, dagsuppdrag: 1, allaDags: 3, albumsida: 6, show: 6, storm: 8 };
export const VAXEL = { marken: 20, uppdrag: 3 };  // 20 märken = tre uppdrags lön
export const LACK = { sunny: 0, poppy: 40, fern: 40, sky: 60, plum: 60, mint: 80, snow: 100, ember: 120, midnight: 150, fireflies: 90, barber: 100, heartbeat: 120, ocean: 140 };
export const KOPLACK = ['bee', 'shark', 'aurora', 'ladybug', 'tiger', 'panda', 'candy', 'leaf', 'comic', 'retro'];
export const HJALM = { orange: 0, blue: 30, green: 30, checker: 60, star: 90 };
export const VIMPEL = { classic: 0, goat: 40, wave: 40, sun: 70, crown: 140, flow: 80, flame: 100 };
// prydnader man får av en ny rang, utan att köpa: [rang, sort]
export const RANGPRYDNAD = { rainbow: [22, 'LACK'], stars: [25, 'VIMPEL'], disco: [26, 'LACK'], lava: [28, 'LACK'], polar: [31, 'VIMPEL'], galaxy: [34, 'LACK'] };
export const SVANSAR = { gold: 'goldgoat', moon: 'astronaut', flake: 'snowman' };   // vimpeln på helikoptern: kommer med en ovanlig gäst
export const PRYDNADER = { LACK, HJALM, VIMPEL };
export const ALLT_PRYDNAD = Object.values(PRYDNADER).flatMap((o) => Object.values(o)).reduce((a, b) => a + b, 0);

// ---- dagens gåva och dagens uppdrag. En missad dag tar aldrig något. ----
export const DAGSGAVA = [{ upp: 1 }, { marken: 3 }, { upp: 1.5 }, { marken: 5 }, { upp: 2, marken: 2 }, { marken: 6 }, { upp: 3, marken: 12 }];
export const SVITBONUS = { per: 0.08, max: 0.8 };
export const DAGSUPPDRAG = { fly: 4, stars: 8, rescue: 6, buy: 3, goats: 1, soft: 3 };
export const DAGSLON = 0.6;

// ---- köpen för riktiga pengar ----
export const KOPEN = {
  pilot: { marken: 60, folk: 'fern', hjalm: 'red' }, crew: { lag: 1 }, paint: { lack: true },
  pouch: { marken: 150 }, chest: { marken: 500 }, airbase: { marken: 1200, allt: true, krok: 'gold' },
};
export const LANKRAFT = 2;                       // en väns besättning på låneflygningen, en gång om dagen
export const ERBJUDANDE = { pass: 3, butikFranPass: 2, basFranRang: 12, timmar: 72 };
