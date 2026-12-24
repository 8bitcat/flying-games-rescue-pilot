// Rescue Pilot startar här: sparfilen, bilden, basen, händelserna och loopen.
import { T } from './form.js';
import * as B from './balans.js';
import { Bas, nyBas, dagNr } from './bas.js';
import { Hemvy } from './hemma.js';
import { FRAGA, minne, stat, tillagg } from './mobil.js';
import { VERSION, STATS_APP } from './config.js';
import { SPR, laddaText, t } from './text.js';
import { $, ark, iKo, nastaFar, vidare, oppet, radio, nar, vidTryck, regn, tomKo, gardin } from './skal.js';
import * as Ljud from './ljud.js';
import { G } from './spelet.js';
import * as K from './skarmar.js';
import * as P from './passet.js';
import * as Guide from './guide.js';
import { kopplaKop, erbjudande, erbjud, tack } from './handel.js';
import { oppnaButiken } from './shop.js';
import { startaNotiser, kanFraga, fragaApple, nejTack, sagTill } from './notify.js';
import { startaUppdatering } from './appupdate.js';

await Promise.all([laddaText(), document.fonts.load('20px Vinge'), document.fonts.load('800 16px Skylt'), document.fonts.load('600 16px Skylt')]);
// ---- sparfilen ----
const sparad = minne.las('spel'), tom = nyBas(), S0 = sparad ? { ...tom, ...sparad, niva: { ...tom.niva, ...sparad.niva }, raknat: { ...tom.raknat, ...sparad.raknat }, sett: { ...sparad.sett } } : tom; let nyaSaker = [], rangKo = false;
const bas = G.bas = new Bas(S0, (h, d) => {
  if (h === 'rang') { window.balans8?.niva(d.rang); stat('rang', { plats: 'rang' + d.rang }); nyaSaker.push(...K.nytt(d.rang)); if (!rangKo) { rangKo = true; iKo(() => { rangKo = false; const l = nyaSaker; nyaSaker = []; return K.rangUpp(bas.S.rang, l); }, true); } }
  if (h === 'byggt') klart(d.k); if (h === 'dagsklart' && G.lage === 'hem') setTimeout(() => { radio(t('dmKlart')); if (!oppet) K.hemHud(); }, 200);
  if (h === 'kopt') { G.hem?.uppdatera(); G.nyaTal(); }
}), { S } = bas;
G.lage = 'start'; G.spara = () => minne.spara('spel', bas.spara()); S.pass++; if (S.sett.sistDag !== dagNr()) { S.sett.sistDag = dagNr(); S.sett.dagar = (S.sett.dagar || 0) + 1; }
const speldag = S.sett.dagar;

// ---- bilden. Storleken sätts bara när den verkligen ändras ----
const duk = $('#luften'), rit = new T.WebGLRenderer({ canvas: duk, antialias: true, powerPreference: 'high-performance' }); rit.setPixelRatio(Math.min(2, devicePixelRatio || 1)); rit.shadowMap.enabled = true; rit.shadowMap.type = T.PCFSoftShadowMap; let W = 0, H = 0;
G.kam = (k) => { k.aspect = innerWidth / innerHeight; k.updateProjectionMatrix(); };
function storlek() { if (innerWidth === W && innerHeight === H) return; W = innerWidth; H = innerHeight; rit.setSize(W, H, false); if (G.hem) G.kam(G.hem.kam); if (P.F) G.kam(P.F.vy.kam); } addEventListener('resize', storlek); storlek();

// ---- hemma och i luften ----
G.bortHem = () => { G.stangArk(); if (G.hem) G.hem.zoom = null; };
G.stangArk = () => { oppet?.bort(true); };
G.tillHem = () => { if (!G.hem) G.hem = new Hemvy(bas); G.hem.uppdatera(); G.hem.zoom = null; G.kam(G.hem.kam); G.lage = 'hem'; $('#kabin').classList.remove('dold'); $('#radio').className = 'hemma'; $('#visa').replaceChildren(); K.hemHud(); Ljud.tysta(); Ljud.spelaLat('basen'); setTimeout(() => { Guide.hande('hemma'); hemma(); vidare(); }, 60); };
G.nyaTal = () => K.kassorna(); G.meny = (l) => K.menyn(l); G.karta = (v) => K.kartan(v); G.visaVara = (k) => K.visaVara(k); G.visaLaget = () => K.lagetArk('folk'); G.visaHeli = (k) => K.helikoptern(k); G.flyg = (o) => P.flyg(o); G.erbjudande = erbjudande; G.sagTill = sagTill;
G.guide = (v, d) => Guide.hande(v, d); G.guideFar = (v) => Guide.far(v); G.guideIgen = () => Guide.spelaIgen(); G.guideKlar = () => { if (G.lage === 'hem') K.hemHud(); setTimeout(vidare, 500); };
G.kollaErbjudande = () => {};
nastaFar(() => G.lage === 'hem' && !Guide.aktiv());
let fragat = false;
function hemma() {                                  // det som kan fråga något när man kommit hem
  if (Guide.pagar() || G.lage !== 'hem') return;
  if (kanFraga() && (S.sett.klarat || 0) >= 2 && !fragat) { fragat = true; iKo(() => K.fraga({ titel: t('notisFraga'), farg: 'rod', bild: ikonBild(), text: t('notisText'), knappar: `<button class="tyg ljus" data-g="notisNej">${t('inteNu')}</button><button class="tyg lyser" data-g="notisJa">${t('paminnMig')}</button>` })); }
}
const ikonBild = () => '<img data-p="f:juniper" alt="" style="width:92px;height:92px">';
nar({ notisJa: () => { oppet?.bort(); fragaApple(); }, notisNej: () => { oppet?.bort(); nejTack(); } });
function klart(k) {
  G.spara?.(); Ljud.spela('klar'); if (B.sort(k) === 'heli') { if (S.heli === 'bumble' || S.rang < 14) S.heli = k; G.hem?.uppdatera(); erbjud('paint'); } if (!G.hem) return; if (G.lage !== 'hem') { if (G.lage === 'luft') radio(t('klarBygge', K.namn(k))); return; }
  G.hem.uppdatera(); if (oppet?.om) oppet.om(); else if (!oppet && !Guide.pagar()) { G.hem.titta(B.sort(k) === 'heli' ? 'heli' : k); setTimeout(() => { if (!oppet && G.hem) G.hem.titta(null); }, 2300); } else if (oppet?.id === 'hus') oppet.om(); regn(24); radio(t('klarBygge', K.namn(k)), S.niva.gus ? 'gus' : 'juniper'); K.kassorna(); if (!oppet) K.hemHud();
}
G.bytSprak = async (l) => { minne.spara('sprak', l); await laddaText(l); stat('sprak', { plats: l }); G.stangArk(); if (P.F) { P.instrument(); G.fortsatt(); } else K.hemHud(); sagTill(true); };

// ---- fingrarna ----
let nedX = 0, nedY = 0;
duk.addEventListener('pointerdown', (e) => { Ljud.vakna(); nedX = e.clientX; nedY = e.clientY; if (G.lage === 'luft') { try { duk.setPointerCapture(e.pointerId); } catch { /* prov */ } P.ner(e); } });
duk.addEventListener('pointermove', (e) => { if (G.lage === 'luft') P.ror(e); });
for (const n of ['pointerup', 'pointercancel']) duk.addEventListener(n, (e) => { if (G.lage === 'luft') { P.upp(e); return; } if (n === 'pointerup' && G.lage === 'hem' && !oppet && !Guide.aktiv() && Math.hypot(e.clientX - nedX, e.clientY - nedY) < 14) { const k = G.hem.traff(e.clientX, e.clientY); if (k) { Ljud.spela('klick'); if (k === 'heli') K.helikoptern('delar'); else K.huset(k); } } });
document.addEventListener('pointerdown', () => Ljud.vakna(), { passive: true, capture: true }); document.addEventListener('contextmenu', (e) => e.preventDefault()); document.addEventListener('gesturestart', (e) => e.preventDefault());
const ARKNAMN = { helikopter: 'heli', karta: 'karta', gava: 'gava' };
vidTryck((k, namn) => { if (Guide.pagar()) { if (ARKNAMN[namn]) setTimeout(() => G.guide('ark:' + ARKNAMN[namn]), 0); if (namn === 'stang') setTimeout(() => G.guide('stangd'), 0); if (namn === 'taGava') setTimeout(() => G.guide('stangd'), 0); } if (oppet?.id === 'rang' && namn !== 'stang') tomKo(); });

// ---- loopen ----
let forr = performance.now(), sek = 0, sparT = 0, rakn = 0;
function bild(nu) {
  requestAnimationFrame(bild); const dt = Math.min(0.05, (nu - forr) / 1000); forr = nu; if (document.hidden || globalThis.stilla) return; rakn++; sek += dt; sparT += dt; window.balans8?.tick(dt);
  if (sek > 0.5) { sek = 0; bas.steg(); if (G.lage === 'hem' && !oppet) { K.kassorna(); K.malet(); } } if (sparT > 12) { sparT = 0; if (G.lage !== 'start') G.spara(); }
  if (G.lage === 'luft' && P.F) { P.steg(dt); if (P.F) rit.render(P.F.vy.scen, P.F.vy.kam); } else if (G.hem && G.lage === 'hem') { const tackt = oppet?.el.classList.contains('hel'); if (!tackt || rakn % 6 === 0) { G.hem.steg(tackt ? Math.min(0.1, dt * 6) : dt); if (!oppet || oppet.id !== 'x') K.lapparna(); rit.render(G.hem.scen, G.hem.kam); } } Guide.steg();
}

// ---- start ----
kopplaKop(); const borta = bas.borta(); G.spara();
document.addEventListener('visibilitychange', () => { if (document.hidden) { G.spara(); if (G.lage === 'luft') P.pausa(); } else { bas.steg(); forr = performance.now(); if (G.lage === 'hem' && !oppet) K.hemHud(); } });
window.stats8?.start(STATS_APP, { version: VERSION, befintlig: false });
if (!(await Guide.borja())) {
  G.tillHem(); $('#gardin').classList.remove('ner');
  setTimeout(() => { if (bas.gavaVantar()) iKo(() => K.gavan()); else if (borta.hemma.length) radio(t('lagetHemma', t('f.' + borta.hemma[0].k)), borta.hemma[0].k); }, 900);
}
requestAnimationFrame(bild); oppnaButiken((k) => { if (k) tack(k); else if (oppet?.id === 'butik') oppet.om(); G.nyaTal(); });
const nastaKlar = () => { const b = S.byggs[0], e = S.egna.reduce((a, q) => (!a || q.slut < a.slut ? q : a), null); return { bygge: b?.slut || 0, vad: b ? K.namn(b.k) : '', lag: e?.slut || 0, vem: e ? t('f.' + e.k) : '' }; };
startaNotiser({ lage: nastaKlar, jag: () => ({ rang: S.rang, svit: S.gava.svit, idag: S.dagens.dag === dagNr() ? G.poang(S.dagens) : 0 }), oppnad: () => {} }); startaUppdatering(); try { tillagg('SplashScreen')?.hide(); tillagg('StatusBar')?.hide?.(); } catch { /* saknas */ }
if (FRAGA.has('prov')) Object.assign(window, { G, P, Guide, KS: K, tack, gardin, ark, Ljud, SPR, speldag, B, rit });
window.klar = 1;
