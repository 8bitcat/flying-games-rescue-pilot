// Räddningsbasen: pengar, rang, byggen, besättningar, dagliga saker och album. Ingen skärm här: balansagenten kör samma fil.
import * as B from './balans.js';
import * as A from './bana.js';
import { egenskaper, partid } from './flyg.js';
const nu = () => Date.now(), DAG = 864e5;
export const dagNr = (t = nu()) => { const d = new Date(t); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAG); };
export const veckoNr = (t = nu()) => Math.floor((dagNr(t) + 3) / 7);           // måndag = ny vecka
export const arHelg = (t = nu()) => [0, 5, 6].includes(new Date(t).getDay());
export const ANTAL = B.OMRADEN.length * B.PER_OMRADE;

// Albumet: en sida per område, en plats per slags räddad, och de gömda getterna för sig
export const ALBUM = B.OMRADEN.map((o) => A.ALLA_VEM[o.k].map((v) => `${o.k}.${v}`));
ALBUM.push(A.RARA.map((v) => `rare.${v}`));                              // sista sidan: de ovanliga
export const VINTERALBUM = A.VINTER.map((v) => `winter.${v}`);            // månadens räddning har egna bilder, utan sidbelöning
export const GETSTEG = [1, 5, 15, 30, 50, 75, 110];

export function nyBas() {
  return {
    v: 1, mynt: B.BORJA.mynt, marken: B.BORJA.marken, rang: 1, erf: 0, niva: { ...B.FRAN_BORJAN }, byggs: [],
    stj: {}, getter: {}, hittade: 0, album: {}, sidor: {}, heli: 'bumble', foljer: 'juniper', egna: [], hoppat: 0,
    dagens: { dag: 0, st: 0, tid: 0 }, show: { v: 0, ringar: 0 }, storm: { v: 0, n: 0, klar: false }, lang: { v: 0, n: 0, m: 0 }, handelse: {}, svans: null, gava: { n: 0, dag: 0, svit: 0, skydd: 0 }, mal: null,
    lack: 'sunny', hjalm: 'orange', vimpel: 'classic', ager: ['sunny', 'orange', 'classic'], kopt: {}, kvitton: [], sett: {}, vanflyg: 0,
    raknat: { flyg: 0, raddade: 0, treor: 0, mynt: 0, mjuka: 0, egna: 0, larm: 0, bastatid: {} }, pass: 0, fodd: nu(), senast: nu(),
  };
}

export class Bas {
  constructor(S, sag = () => {}) { this.S = { ...nyBas(), ...(S || {}) }; this.sag = sag; this.raknaLon(); this.rangpryd(); }
  rangpryd() { for (const k in B.RANGPRYDNAD) if (this.S.rang >= B.RANGPRYDNAD[k][0]) this.far(k); }
  nv(k) { return this.S.niva[k] || 0; }
  raknaLon() { let l = B.GRUNDLON; for (const k in this.S.niva) for (let n = (B.FRAN_BORJAN[k] || 0) + 1; n <= this.S.niva[k]; n++) l *= B.lyfter(k, n); this.lon = l; }
  steg() { for (const b of [...this.S.byggs]) if (b.slut <= nu()) this.byggt(b); }

  // ---- pengar, märken, rang ----
  tjana(n, vad) { n = Math.round(n); if (!(n > 0)) return 0; this.S.mynt += n; this.S.raknat.mynt += n; this.sag('mynt', { n, vad }); return n; }
  faMarken(n, vad) { if (n > 0) { this.S.marken += n; this.sag('marken', { n, vad }); } return n; }
  erfarenhet(n) {
    const { S } = this;
    if (S.rang >= B.TOPPRANG) return;
    S.erf += n;
    while (S.rang < B.TOPPRANG && S.erf >= B.rangKrav(S.rang)) { S.erf -= B.rangKrav(S.rang); S.rang++; this.rangpryd(); this.faMarken(B.MARKEN.rang, 'rang'); this.sag('rang', { rang: S.rang }); }
  }
  oppet(vad) { return this.S.rang >= B.OPPNAR[vad]; }

  // ---- köpa för mynt ----
  finns(k) { return this.S.rang >= B.VAROR[k].r || this.nv(k) > 0; }
  lage(k) {                                         // kop | dyr | byggs | fullt | last | max
    const { S } = this, n = this.nv(k) + 1;
    if (S.byggs.some((b) => b.k === k)) return 'byggs';
    if (n > B.hogsta[k]) return 'max';
    if (S.rang < B.kravRang(k, n)) return 'last';
    if (n === 1 && B.BYGGTID[k] && S.byggs.length) return 'fullt';
    return S.mynt >= B.pris(k, n) ? 'kop' : 'dyr';
  }
  kop(k) {
    const { S } = this;
    if (this.lage(k) !== 'kop') return null;
    const n = this.nv(k) + 1, p = B.pris(k, n), sek = n === 1 ? B.BYGGTID[k] : 0;
    S.mynt -= p; this.dagsteg('buy', 1);
    if (sek) { S.byggs.push({ k, fran: nu(), slut: nu() + sek * 1000 }); this.sag('byggstart', { k, sek }); } else { S.niva[k] = n; this.raknaLon(); this.sag('battre', { k, n }); }
    return { k, n, p, sek };
  }
  byggt(b) { const { S } = this; S.byggs = S.byggs.filter((q) => q !== b); S.niva[b.k] = Math.max(1, this.nv(b.k)); this.raknaLon(); this.sag('byggt', { k: b.k }); }
  hoppPris(b) { return this.S.hoppat ? B.hoppKostar((b.slut - nu()) / 1000) : 0; }
  hoppa(b) { const p = this.hoppPris(b); if (this.S.marken < p) return false; this.S.marken -= p; this.S.hoppat++; this.byggt(b); return true; }
  vaxelMynt() { return B.jamnt(this.lon * B.VAXEL.uppdrag); }
  vaxla() { if (this.S.marken < B.VAXEL.marken) return 0; this.S.marken -= B.VAXEL.marken; return this.tjana(this.vaxelMynt(), 'vaxel'); }
  // Närmaste sak att spara till: billigast av det som syns
  nastaKop() { return Object.keys(B.VAROR).filter((k) => ['kop', 'dyr'].includes(this.lage(k))).map((k) => ({ k, p: B.pris(k, this.nv(k) + 1) })).sort((a, b) => a.p - b.p)[0] || null; }

  // ---- besättning och helikopter på nästa flygning ----
  folk() { return [...Object.keys(B.FOLK).filter((k) => this.nv(k)), ...(this.S.kopt.fern ? ['fern'] : [])]; }
  kraft(k) { return B.KOPFOLK[k] ? 1.5 : B.gavaKraft(this.nv(k)); }
  gava(k) { return (B.FOLK[k] || B.KOPFOLK[k]).g; }
  ute(k) { return this.S.egna.some((e) => e.k === k); }
  egenskaper(o = {}) {
    if (o.dagens) return egenskaper();              // dagens larm: samma helikopter för alla
    if (this.lan) return egenskaper(this.nv(this.S.heli) ? this.S.heli : 'bumble', this.S.niva, this.lan.g, this.lan.kraft);
    const f = this.S.foljer && !this.ute(this.S.foljer) ? this.S.foljer : null;
    return egenskaper(this.nv(this.S.heli) ? this.S.heli : 'bumble', this.S.niva, f && this.gava(f), f ? this.kraft(f) : 1);
  }

  // ---- uppdragen ----
  stjarnor() { return Object.values(this.S.stj).reduce((a, b) => a + b, 0); }
  uppdragOppet(i) { return this.S.rang >= B.uppdragRang(i) && (i % B.PER_OMRADE === 0 || this.S.stj[i - 1] > 0) && (i < B.PER_OMRADE || this.S.rang >= B.OMRADEN[Math.floor(i / B.PER_OMRADE)].r); }
  nasta() { for (let i = 0; i < ANTAL; i++) if (!this.S.stj[i] && this.uppdragOppet(i)) return i; return -1; }
  // Larmen på kartan: nästa i berättelsen och två tillfälliga i öppna områden
  larmen() {
    const { S } = this, i = this.nasta(), l = [], oppna = B.OMRADEN.filter((o) => S.rang >= o.r);
    if (i >= 0) l.push({ ...A.uppdrag(i), slag: 'nytt' });
    for (let n = 0; n < (S.raknat.flyg < 3 ? 0 : i >= 0 ? 2 : 3); n++) { const o = oppna[Math.max(0, oppna.length - 1 - ((S.raknat.larm + n) % Math.min(3, oppna.length)))]; l.push({ ...A.larm(o.k, 40 + S.raknat.larm * 3 + n, S.rang), slag: 'larm', plats: n }); }
    return l;
  }
  ladda(o) { return { ...o, par: o.typ === 'show' || o.typ === 'long' ? null : partid(o) }; }
  lonFor(st, o = {}, k = {}) {
    if (o.i === 0 && !this.S.stj[0]) return B.LON.forsta;
    return this.lon * B.LON.stjarna[st] * (1 + B.LON.extra * Math.max(0, Math.min(3, (k.tagna || 1) - 1))) * (k.lon || 1) + this.lon * B.LON.get * (k.getter || 0) * (1 + B.GAVOR.getter * (k.getkraft || 0));
  }
  // Resultatet från Flygning.klar → vad spelaren får
  landat(o, k, e = this.egenskaper(o)) {
    const { S } = this, st = k.st, ut = { st, forr: 0, mynt: 0, marken: 0, erf: 0, nya: [], sida: null, get: false, ny: false };
    S.raknat.flyg++; if (st === 3) S.raknat.treor++; if (k.landning?.mjuk && k.ok) { S.raknat.mjuka++; this.dagsteg('soft', 1); }
    if (o.tillf) S.raknat.larm++;
    ut.mynt = B.jamnt(this.lonFor(st, o, { tagna: k.tagna, getter: k.getter, lon: e.lon, getkraft: e.getter }));
    ut.erf = (B.ERF.uppdrag + B.ERF.stjarna * st) * (st ? 1 : 0.4);
    if (o.i >= 0) { ut.forr = S.stj[o.i] || 0; if (st > ut.forr) { S.stj[o.i] = st; if (!ut.forr) { ut.ny = true; ut.erf += B.ERF.nytt; } if (st === 3) ut.marken += B.MARKEN.trea; } }
    if (o.dagens && st) { if (S.dagens.dag !== o.dagens) { ut.marken += B.MARKEN.dagens; S.dagens = { dag: o.dagens, st, tid: k.t }; } else if (st > S.dagens.st || (st === S.dagens.st && k.t < S.dagens.tid)) S.dagens = { dag: o.dagens, st, tid: k.t }; }
    if (o.typ === 'show' && k.ok) { if (S.show.v !== o.vecka) { S.show = { v: o.vecka, ringar: 0 }; } if (k.tagna >= 7 && S.show.ringar < 7) ut.marken += B.MARKEN.show; S.show.ringar = Math.max(S.show.ringar, k.tagna); }
    if (o.storm != null && st) { if (S.storm.v !== o.vecka) S.storm = { v: o.vecka, n: 0, klar: false }; S.storm.n = Math.max(S.storm.n, o.storm + 1); if (S.storm.n >= 5 && !S.storm.klar) { S.storm.klar = true; ut.marken += B.MARKEN.storm; } }
    if (o.typ === 'long') { const v = o.vecka; if (S.lang.v !== v) S.lang = { v, n: 0, m: 0 }; ut.rekord = k.tagna > S.lang.n; S.lang.n = Math.max(S.lang.n, k.tagna); S.langbast = Math.max(S.langbast || 0, k.tagna); while (B.LANG.marken[S.lang.m]?.[0] <= S.lang.n) ut.marken += B.LANG.marken[S.lang.m++][1]; }
    if (o.handelse && st && o.hn === (S.handelse[o.handelse] || 0)) { const n = S.handelse[o.handelse] = o.hn + 1, l = B.HANDELSER.find((q) => q.k === o.handelse).lon.find((q) => q[0] === n)?.[1]; if (typeof l === 'number') ut.marken += l; else if (l) { this.far(l); ut.lack = l; } }
    if (k.ok) { S.raknat.raddade += k.raddade - k.getter; for (const v of k.vilka) this.iAlbumet(`${A.RARA.includes(v) ? 'rare' : A.VINTER.includes(v) ? 'winter' : o.omr}.${v}`, ut); if (k.getter) { ut.get = true; S.hittade += k.getter; if (o.i >= 0) S.getter[o.i] = 1; this.dagsteg('goats', 1); } this.dagsteg('rescue', k.raddade); this.dagsteg('fly', 1); this.dagsteg('stars', st); }
    this.tjana(ut.mynt, 'uppdrag'); this.faMarken(ut.marken, 'uppdrag'); this.erfarenhet(ut.erf);
    return ut;
  }
  iAlbumet(id, ut = { nya: [] }) {
    const { S } = this, s = ALBUM.findIndex((l) => l.includes(id));
    if (s < 0 && !VINTERALBUM.includes(id)) return;
    if (!S.album[id]) { ut.nya.push(id); S.album[id] = 0; }
    S.album[id]++;
    if (s >= 0 && !S.sidor[s] && ALBUM[s].every((q) => S.album[q])) { S.sidor[s] = 1; ut.sida = s; this.faMarken(B.MARKEN.albumsida, 'album'); }
  }

  // ---- egna besättningar ----
  lagMax() { return this.oppet('errands') ? B.EGNA_LAG.bas + (this.S.kopt.crew || this.S.kopt.airbase ? B.EGNA_LAG.extra : 0) : 0; }
  lediga() { return this.folk().filter((k) => !this.ute(k)); }
  skicka(n, k) { const { S } = this; if (S.egna.length >= this.lagMax() || this.ute(k) || !this.folk().includes(k)) return null; const e = { k, n, fran: nu(), slut: nu() + B.EGNA[n].sek * 1000 }; S.egna.push(e); this.sag('skickat', e); return e; }
  hemma() { return this.S.egna.filter((e) => e.slut <= nu()); }
  egnaLon(e) { return B.jamnt(this.lon * B.EGNA[e.n].lon); }
  taEmot(e) {
    const { S } = this;
    if (e.slut > nu() || !S.egna.includes(e)) return null;
    S.egna = S.egna.filter((q) => q !== e); S.raknat.egna++;
    const ut = { mynt: this.egnaLon(e), nya: [], k: e.k };
    if (Math.random() < B.NY_VAN) { const o = B.OMRADEN.findLastIndex((q) => S.rang >= q.r), l = ALBUM[o].filter((q) => !S.album[q]); if (l.length) this.iAlbumet(l[Math.floor(Math.random() * l.length)], ut); }
    this.tjana(ut.mynt, 'borta'); return ut;
  }

  // ---- varje dag ----
  dagensMal() {
    const d = dagNr();
    if (this.S.mal?.dag !== d) { const R = A.slump(d * 3 + 1), l = Object.keys(B.DAGSUPPDRAG).filter((k) => k !== 'goats' || this.S.rang > 1), tre = []; while (tre.length < 3) { const [k] = l.splice(Math.floor(R() * l.length), 1); tre.push({ k, n: 0, av: B.DAGSUPPDRAG[k], tagen: false }); } this.S.mal = { dag: d, l: tre }; }
    return this.S.mal;
  }
  dagsteg(k, n) { const m = this.dagensMal().l.find((q) => q.k === k); if (m && n && m.n < m.av) { m.n = Math.min(m.av, m.n + n); if (m.n >= m.av) this.sag('dagsklart', { k }); } }
  taMal(i) {
    const D = this.dagensMal(), m = D.l[i];
    if (!m || m.tagen || m.n < m.av) return null;
    m.tagen = true;
    const ut = { mynt: B.jamnt(this.lon * B.DAGSLON), marken: B.MARKEN.dagsuppdrag + (D.l.every((q) => q.tagen) ? B.MARKEN.allaDags : 0) };
    this.tjana(ut.mynt, 'dagsmal'); this.faMarken(ut.marken, 'dagsmal'); return ut;
  }
  gavaVantar() { return this.S.gava.dag !== dagNr() && this.S.raknat.flyg > 0; }
  gavan(n) { const g = B.DAGSGAVA[n % 7], b = 1 + Math.min(B.SVITBONUS.max, Math.max(0, this.S.gava.svit - 1) * B.SVITBONUS.per); return { mynt: g.upp ? B.jamnt(this.lon * g.upp * b) : 0, marken: g.marken || 0 }; }
  taGava() {
    if (!this.gavaVantar()) return null;
    const G = this.S.gava, glapp = dagNr() - G.dag;
    // en missad dag tar aldrig något: sviten och korten fortsätter där de var
    G.svit++; if (glapp > 1 && G.svit > 1) G.skydd++;
    const ut = this.gavan(G.n); G.n++; G.dag = dagNr(); this.tjana(ut.mynt, 'gava'); this.faMarken(ut.marken, 'gava'); return { ...ut, svit: G.svit };
  }
  dagensLarm() { return A.dagensLarm(dagNr()); }
  langen() { return A.langflygning(veckoNr()); }
  // månadens räddning: tre nya larm i veckan, och de gamla väntar kvar
  handelsen(t = nu()) {
    for (const H of B.HANDELSER) { if (this.S.rang < H.rang) continue; const d = dagNr(t) - Math.floor(Date.UTC(...H.fran) / DAG); if (d < 0 || d >= H.dagar) continue; const n = this.S.handelse[H.k] || 0, ute = Math.min(H.antal, H.per * (Math.floor(d / 7) + 1)), klar = n >= H.antal; return { ...H, n, ute, klar, kvar: H.dagar - d, nyaOm: 7 - d % 7, o: klar || n >= ute ? null : A.handelselarm(H.k, n, this.S.rang) }; }
    return null;
  }
  // händelsen när den inte går att flyga än: hur många dagar till starten och vilken rang som saknas (för länken från App Store)
  handelsenSnart(t = nu()) {
    for (const H of B.HANDELSER) { const d = dagNr(t) - Math.floor(Date.UTC(...H.fran) / DAG); if (d >= H.dagar) continue; return { ...H, n: this.S.handelse[H.k] || 0, dagarTill: Math.max(0, -d), rangTill: this.S.rang < H.rang ? H.rang : 0 }; }
    return null;
  }
  // vilka räddade som är på besök i dag: högst tre ur albumet, nya varje dag. En ovanlig gäst med vimpel kommer alltid
  gaster() {
    const { S } = this; if (S.rang < 3) return []; const R = A.slump(dagNr() * 13 + 5), l = Object.keys(S.album).map((q) => q.split('.')[1]).filter((v, i, a) => a.indexOf(v) === i), med = this.vimpelgast(), ut = med ? [med] : [];
    while (ut.length < 3 && l.length) { const [v] = l.splice(Math.floor(R() * l.length), 1); if (!ut.includes(v)) ut.push(v); } return ut;
  }
  vimpelgast() { const k = Object.keys(B.SVANSAR).find((q) => this.S.album['rare.' + B.SVANSAR[q]] && !this.S.ager.includes('sv_' + q)); return k ? B.SVANSAR[k] : null; }
  taSvans(vem) { const k = Object.keys(B.SVANSAR).find((q) => B.SVANSAR[q] === vem); if (!k || !this.S.album['rare.' + vem] || this.S.ager.includes('sv_' + k)) return null; this.far('sv_' + k); this.S.svans = k; return k; }
  showen() { return A.flyguppvisning(veckoNr()); }
  stormen() { const v = veckoNr(), n = this.S.storm.v === v ? this.S.storm.n : 0; return { oppen: this.oppet('storm') && arHelg(), n, klar: n >= 5, o: n < 5 ? A.stormlarm(v, n) : null }; }

  // ---- borta: byggen blir klara och lagen kommer hem. Mynten hämtas med taEmot ----
  borta() { this.steg(); return { sek: Math.max(0, (nu() - this.S.senast) / 1000), hemma: this.hemma() }; }
  spara() { this.S.senast = nu(); return this.S; }
  nollstall() { this.raknaLon(); }

  // ---- utseende för märken, och köpen i App Store ----
  prydnad(grupp, k) { const { S } = this, p = B.PRYDNADER[grupp][k]; if (S.ager.includes(k)) return true; if (p == null || S.marken < p) return false; S.marken -= p; S.ager.push(k); return true; }
  far(k) { if (!this.S.ager.includes(k)) this.S.ager.push(k); }
  gePaket(sku) {
    const { S } = this, K = B.KOPEN[sku]; if (!K) return;
    S.kopt[sku] = (S.kopt[sku] || 0) + 1;
    if (K.allt) { for (const q of ['crew', 'paint']) if (!S.kopt[q]) this.gePaket(q); this.far('goldhook'); }
    if (K.marken) this.faMarken(K.marken, 'kop');
    if (K.folk) S.kopt[K.folk] = 1;
    if (K.hjalm) this.far(K.hjalm);
    if (K.lack) B.KOPLACK.forEach((q) => this.far(q));
    this.sag('kopt', { sku });
  }
}
