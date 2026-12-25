// En flygning från lyft till resultat: tummen, instrumenten, ljuden och rutan med stjärnorna.
import * as B from './balans.js';
import { Flygning, VINSCHFART } from './flyg.js';
import { Luftvy } from './luft.js';
import { dagNr } from './bas.js';
import { t, tal, finns } from './text.js';
import { ikon } from './ikon.js';
import { $, $$, gor, port, fyll, ark, mynt, marken, stapel, nar, radio, tystRadio, pop, flygTill, regn, vanta, sparra, gardin, iKo } from './skal.js';
import { stat, skaka } from './mobil.js';
import * as Ljud from './ljud.js';
import { G } from './spelet.js';
import { romb, nastaNamn, bildAv, nastaLarm, stjarnmal } from './skarmar.js';
import { erbjud, erbjudandeKort } from './handel.js';
import { gladStund } from './rate.js';
import { vanner } from './vanner.js';
import { gcSkicka } from './gamecenter.js';
export let F = null;      // { o, f, vy, paus, klarT, … } medan man är i luften
const klamp = (v, a, b) => Math.max(a, Math.min(b, v)), DRA = 62;

export async function flyg(o, extra = {}) {
  const { bas } = G, e = { ...bas.egenskaper(o), ...(extra.e || {}) }; G.lage = 'byter'; if (bas.lan) { bas.S.vanflyg = dagNr(); bas.lan = null; }
  stat('larm_start', { plats: o.i >= 0 ? 'larm' + (o.i + 1) : o.typ === 'long' ? 'long' : o.handelse ? o.handelse : o.dagens ? 'dagens' : o.typ === 'show' ? 'show' : o.storm != null ? 'storm' : 'tillf' });
  await gardin(async () => {
    G.bortHem(); tystRadio(); $('#visa').replaceChildren(); bort(); const { S } = bas, P = bas.ladda(o), f = new Flygning(P, e); f.par = P.par; const vem = [S.foljer, ...bas.folk()].filter((k, i, l) => k && !bas.ute(k) && l.indexOf(k) === i);
    const vy = new Luftvy(f, { heli: o.dagens ? 'bumble' : bas.nv(S.heli) ? S.heli : 'bumble', lack: S.lack, hjalm: S.hjalm, krok: S.ager.includes('goldhook') ? 'gold' : 'stal', vimpel: S.vimpel, svans: S.svans, hus: Object.fromEntries(Object.keys(B.HUS).map((k) => [k, bas.nv(k)])), folk: vem, niva: o.dagens ? {} : S.niva });
    // första gången i ett nytt område: hela dalen och namnet innan man lyfter
    const varit = o.i >= 0 && Object.keys(S.stj).some((i) => Math.floor(i / B.PER_OMRADE) === o.o), nytt = !extra.guide && o.omr !== 'meadows' && !S.sett['omr_' + o.omr] && !varit; if (!extra.guide) S.sett['omr_' + o.omr] = 1; if (nytt) { vy.intro = 3; vy.kamera(0, true); extra.nytt = true; }
    F = { o, f, vy, e, paus: false, rest: 0, extra, sid0: 0, x0: 0, id: null, klarT: 0, ruta: false, stott: 0 }; f.sag = handelse; G.kam(vy.kam); instrument(); G.lage = 'luft'; Ljud.spelaLat(o.storm != null ? 'storm' : 'flyg');
  });
  if (!extra.guide) { rubriken(o, extra.nytt); tipsa(o); } G.guide?.('luften');
}
function bort() { if (!F) return; F.vy.bort(); F = null; Ljud.tysta(); $('#kabin').replaceChildren(); $('#visa').replaceChildren(); }
export const slutFlyg = bort;
export function rubriken(o, nytt, lagt) { const omr = t('o.' + o.omr), e = gor(nytt ? `<div class="rubrik nytt">${omr}<small>${t('nyttOmr')}</small></div>` : `<div class="rubrik ${lagt ? 'lagt' : ''}">${o.dagens ? t('op.daily') : o.storm != null ? t('stormN', o.storm + 1) : o.handelse ? t('hv.' + o.handelse) : t('typ.' + o.typ)}<small>${omr}</small></div>`); $('#kabin').append(e); setTimeout(() => e.remove(), nytt ? 3300 : 2150); }
// första gången man möter något nytt säger Juniper vad det är och vad man gör
function tipsa(o) {
  const { S } = G.bas, b = F.f.b, l = [o.typ, o.natt && 'night', o.dimma && 'fog', Math.abs(o.vind || 0) > 0.9 && 'vind', ...b.faror.map((q) => q.typ), b.get && o.i > 0 && 'gomd', o.storm != null && 'lightning'].filter((k) => k && finns('tips.' + k) && !S.sett['t_' + k]).slice(0, 2); l.forEach((k, i) => { S.sett['t_' + k] = 1; setTimeout(() => F && radio(t('tips.' + k), 'juniper', 5600), i ? 6200 : 1300); }); F.tips = l;
}

// ---- instrumenten ----
export function instrument() {
  const { f, o, e } = F; $('#kabin').classList.remove('dold'); $('#radio').className = '';
  $('#kabin').innerHTML = `<div class="tumme"><i></i></div><div class="lufthud"><button class="rund" data-g="pausa">${ikon('paus', 26)}<span>${t('pausa')}</span></button><div class="instr"><span>${ikon(o.typ === 'show' ? 'show' : o.typ === 'water' ? 'water' : o.typ === 'drop' ? 'drop' : o.typ === 'cargo' ? 'cargo' : 'raddad', 24)}<b id="i-mal"></b></span>${f.par ? `<span id="i-tidr">${ikon('snabb', 22)}<b id="i-tid"></b></span>` : ''}${f.tank != null ? `<span class="tank">${ikon('long', 22)}<span class="stapel gul"><i id="i-tank"></i></span></span>` : ''}</div><div class="hjartan" id="i-hj" aria-label="${t('m.skrov')}">${Array.from({ length: Math.min(10, e.stotar) }, () => ikon('hjarta', e.stotar > 5 ? 17 : 21)).join('')}</div></div>
  <div class="dithem"><i>${ikon('pil', 24)}</i><span></span></div>${o.typ === 'show' ? '' : `<button class="vinschen" id="k-vinsch"></button>`}`;
  const v = $('#k-vinsch'); if (v) v.addEventListener('pointerdown', (h) => { h.stopPropagation(); tryckVinsch(); }); F.vinschText = F.ditText = ''; F.hj = e.stotar; visa();
}
export function tryckVinsch() { if (!F || F.paus || F.f.klar) return; if (G.guide && !G.guideFar('vinsch')) return; const forr = F.f.lage, p = F.f.droppar.length, v = F.f.vatten; F.f.knapp(); const hande = F.f.lage !== forr || F.f.droppar.length !== p || F.f.vatten !== v; if (hande) { Ljud.spela('klick'); skaka(); } else { Ljud.spela('nej', 0.6); $('#k-vinsch')?.animate([{ transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'none' }], 160); } if (F.f.lage === 'ner') G.guide?.('vinsch'); }
const satt = (e, s) => { if (e && e.textContent !== s) e.textContent = s; };
function visa() {
  const { f, o } = F, b = f.b, alla = b.mal.length, m = f.malNu(); satt($('#i-mal'), f.tank != null ? String(f.tagna) : `${f.tagna}/${alla}`); if (f.tank != null) { const e = $('#i-tank'), q = f.tank / B.LANG.tank; if (e) { e.style.width = `${(q * 100).toFixed(1)}%`; e.style.background = q < 0.31 ? 'var(--rod)' : ''; } } if (f.par) { const g = f.par * f.e.tid; satt($('#i-tid'), `${Math.floor(f.t)}/${Math.floor(g)} s`); $('#i-tidr').style.opacity = f.t > g ? 0.45 : 1; }
  const kvar = Math.max(0, f.e.stotar - f.stotar); if (kvar !== F.hj) { F.hj = kvar; $$('#i-hj .ik').forEach((e, i) => { if (i >= kvar && !e.dataset.av) { e.dataset.av = 1; const ny = gor(ikon('hjarta0', f.e.stotar > 5 ? 17 : 21)); ny.dataset.av = 1; e.replaceWith(ny); ny.animate([{ transform: 'scale(2)' }, { transform: 'none' }], 300); } }); }
  const dx = m.x - f.x, langt = Math.round(Math.abs(dx)), vad = m.vad === 'hem' ? t('dit.hem') : m.vad === 'sjo' ? t('dit.sjo') : m.vad === 'plats' ? t('dit.plats') : m.vad === 'ring' ? t('dit.ring') : m.vad === 'crate' ? t('dit.crate') : m.vad === 'fire' ? t('dit.fire') : m.vad === 'flag' ? t('dit.flag') : t('w.' + m.vad), nara = m.vad === 'hem' ? langt < 8 : langt < 4, s = m.vad === 'hem' && nara ? t('landaHar') : `${vad} ${langt} m`;
  satt($('.dithem span'), s); const pil = $('.dithem i'); if (pil) pil.style.transform = `rotate(${nara ? 90 : dx < 0 ? 180 : 0}deg)`;
  const v = $('#k-vinsch'); if (v) {
    let ik = 'winch', text, av = !f.lyftat, lys = false; const over = nara && f.y - m.y < f.e.vajer + 1.2;
    if (o.typ === 'water') { ik = 'water'; av ||= f.vatten < 1; text = f.vatten < 1 ? t('fyllHinken') : t('slappVatten'); lys = f.vatten >= 1 && m.vad === 'fire' && langt < 5; } else if (o.typ === 'drop') { ik = 'drop'; text = t('slappPaket', f.paket); av ||= !f.paket; lys = m.vad === 'flag' && langt < 6; } else if (f.lage === 'upp') { text = t('vinschUpp'); av = true; } else if (f.lage === 'ner') { ik = 'upp'; text = f.last ? t('sankerLadan') : t('vevaUpp'); } else if (f.lage === 'bar') { text = t('sankLadan'); lys = over; } else { text = t('vinsch'); lys = over && m.vad !== 'hem'; }
    const nytt = ik + text; if (nytt !== F.vinschText) { F.vinschText = nytt; v.innerHTML = `${ikon(ik, 42)}<span>${text}</span>`; } v.classList.toggle('av', av); v.classList.toggle('lyser', lys && !av);
  }
}

// ---- tummen: håll = stig, dra = flyg åt sidan ----
export function ner(e) { if (!F || F.f.klar || F.paus) return; if (F.id != null) return; F.id = e.pointerId; F.x0 = e.clientX; F.sid0 = F.f.sid; F.f.hall = true; const u = $('.tumme'); if (u) { u.style.left = `${e.clientX}px`; u.style.top = `${e.clientY}px`; u.classList.add('pa'); } ror(e); }
export function ror(e) {
  if (!F || F.id !== e.pointerId) return; let d = (e.clientX - F.x0) / DRA; if (Math.abs(d) < 0.09) d = 0; const s = klamp(F.sid0 + d, -1, 1); if (F.sid0 + d > 1.15) F.x0 += (F.sid0 + d - 1.15) * DRA; if (F.sid0 + d < -1.15) F.x0 += (F.sid0 + d + 1.15) * DRA; F.f.sid = s; const i = $('.tumme i'); if (i) i.style.transform = `translate(${s * 30}px, ${(-0.2) * 30}px)`;
}
export function upp(e) { if (!F || F.id !== e.pointerId) return; F.id = null; F.f.hall = false; $('.tumme')?.classList.remove('pa'); }
const tang = {}; addEventListener('keydown', (e) => { if (!F || e.repeat) return; tang[e.key] = 1; if (e.key === ' ') tryckVinsch(); if (e.key === 'ArrowUp') F.f.hall = true; }); addEventListener('keyup', (e) => { delete tang[e.key]; if (F && e.key === 'ArrowUp') F.f.hall = false; });

// ---- bild för bild ----
export function steg(dt) {
  const { f, vy } = F; if (!F.paus && !F.fryst) {
    if (tang.ArrowLeft || tang.ArrowRight) f.sid = klamp(f.sid + (tang.ArrowRight ? 4 : -4) * dt, -1, 1); else if (F.id == null && !F.pilot && !f.hall) { const v = f.vinschar(), vila = klamp(-f.vinden() * (v ? 1.1 / Math.min(f.e.fart, VINSCHFART) : 0.8 / f.e.fart) * 0.85, -1, 1); f.sid = vila + (f.sid - vila) * Math.exp(-dt * (v ? 3.4 : 0.75)); }          // ingen tumme: håll nästan emot vinden
    F.rest += dt; while (F.rest > 1 / 60 && !f.klar) { F.rest -= 1 / 60; F.pilot?.(f); f.steg(1 / 60); } if (f.klar) F.rest = 0;
  }
  if (!F.paus) vy.steg(F.fryst ? dt * 0.35 : dt); if (!F.paus && !f.klar) visa(); laten(); if (f.klar && !F.ruta && (F.klarT += dt) > (f.klar.ok ? 1.5 : 1.9)) { F.ruta = true; resultatet(); }
}
function laten() {
  const { f, paus } = F; if (paus) { Ljud.tysta(); return; } const slut = f.klar, vind = Math.min(1, Math.abs(f.vinden()) / 3.6);
  Ljud.slinga('rotor', slut ? 0.1 : f.lyftat ? 0.34 + (f.hall ? 0.08 : 0) : 0.16, (f.lyftat ? 0.98 : 0.72) + klamp(f.vy * 0.012, -0.08, 0.13) + (f.last ? -0.04 : 0)); Ljud.slinga('vind', slut ? 0 : 0.04 + vind * 0.34, 0.9 + vind * 0.3); Ljud.slinga('vinsch', !slut && f.vinschar() ? 0.26 : 0, f.lage === 'upp' ? 1.12 : 0.95); Ljud.slinga('regn', F.o.storm != null ? 0.3 : 0);
}
const GETER = new Set(['goat', 'sheep', 'cow']);
function handelse(n, d) {
  const { f, vy } = F; vy.hand(n, d); const p = () => vy.plats(f.x, f.y + 2), har = (x, y, s, k) => { const q = vy.plats(x, y); pop(q.x, q.y, s, k); };
  if (n === 'lyft') { Ljud.spela('start', 0.6); skaka(); } if (n === 'fast') { Ljud.spela('krok'); skaka(); if (GETER.has(d.vem)) setTimeout(() => Ljud.spela('get'), 260); } if (n === 'full') Ljud.spela('plask', 0.8); if (n === 'slapp') Ljud.spela('plask', 0.7, 1.2); if (n === 'slackt') { Ljud.spela('fraes'); har(d.x, d.y + 4, `${ikon('bock2', 26)}`); } if (n === 'paket') Ljud.spela('paket', 0.7); if (n === 'plask' && !d.ratt && d.skarm) har(d.x, d.y + 3, t('nastan'), 'aj');
  if (n === 'ombord') { Ljud.spela('ombord'); if (d.gomd) { Ljud.spela('get'); har(f.x, f.y + 3, t('gomdGet')); } else { har(f.x, f.y + 3, `${ikon('raddad', 26)} ${f.tank != null ? f.tagna : `${f.tagna}/${f.b.mal.length}`}`); if (f.tank != null && B.LANG.stj.includes(f.tagna)) { Ljud.spela('stjarna'); har(f.x, f.y + 6, ikon('stjarna', 34)); } } } if (n === 'lagtank') { radio(t('lagtank')); Ljud.spela('nej', 0.5); } if (n === 'levererat' || n === 'lada') { Ljud.spela('klar', 0.6); har(d.x, d.y + 5, `${ikon('bock2', 26)} ${f.tagna}/${f.b.mal.length}`); } if (n === 'fel') radio(t('ladaFel'));
  if (n === 'ring') { Ljud.spela('ring', 1, 0.9 + f.tagna * 0.05); har(d.x, d.y + 4, `${f.tagna}`); } if (n === 'miss') Ljud.spela('nej', 0.5); if (n === 'land' && !f.klar) Ljud.spela('landa', d.mjuk ? 0.5 : 1); if (n === 'stot') { Ljud.spela(d.vad === 'birds' || d.vad === 'gulls' ? 'faglar' : d.vad === 'geyser' ? 'geyser' : 'stot'); skaka('HEAVY'); const q = p(); pop(q.x, q.y, t('aj'), 'aj'); F.sist = d.vad; if (++F.stott === 1 && d.kvar > 0) radio(t('stot.' + (finns('stot.' + d.vad) ? d.vad : 'mark'))); else if (d.kvar === 1) radio(t('stot.sista')); }
  if (n === 'klar') { tystRadio(); Ljud.spela(d.ok ? 'landa' : 'nej'); $('#kabin').classList.add('dold'); if (d.ok) setTimeout(() => { Ljud.spela('jubel'); if (d.vilka.some((k) => GETER.has(k))) Ljud.spela('get'); }, 500); }
  G.guide?.(n, d);
}

// ---- paus ----
export function pausa() { if (!F || F.paus || F.f.klar || G.lage !== 'luft') return; F.paus = true; F.id = null; F.f.hall = false; $('.tumme')?.classList.remove('pa'); G.meny(true); }
G.fortsatt = () => { if (F) F.paus = false; };
nar({ pausa: () => pausa(), avbrytFlyg: async () => { stat('larm_lamnat', { plats: 'larm' + ((F?.o.i ?? -1) + 1) }); await hem(); } });
export const hem = () => gardin(async () => { G.stangArk(); bort(); G.tillHem(); });

// ---- resultatet ----
async function resultatet() {
  const { o, f, e } = F, k = f.klar, { bas } = G, { S } = bas, forr = { mynt: S.mynt, marken: S.marken, rang: S.rang, erf: S.erf }, ut = bas.landat(o, k, e); G.spara(); stat(k.ok ? 'larm_klart' : 'larm_miss', { plats: `${o.i >= 0 ? 'larm' + (o.i + 1) : o.typ === 'long' ? 'long' : o.handelse ? o.handelse : o.dagens ? 'dagens' : o.typ === 'show' ? 'show' : o.storm != null ? 'storm' : 'tillf'}:${k.st}` }); G.sagTill?.(); gcSkicka(); if (o.typ === 'long') { tystRadio(); vanner.vecka(S.lang); } if (ut.lack) { S.lack = ut.lack; G.spara(); } if (ut.nya.length) G.nyttAlbum = 1; if (k.ok) { if (!S.sett.klarat && !S.sett.vinst) { S.sett.vinst = 1; stat('forsta_vinst'); } S.sett.klarat = (S.sett.klarat || 0) + 1; }
  const show = o.typ === 'show', stj = stjarnmal(o, f.e).map((s) => ['', s]), guide = F.extra.guide;
  const lang = o.typ === 'long', nya = new Set(ut.nya.map((q) => q.split('.')[1])), vilka = k.ok ? (lang ? [...new Set(k.vilka)] : k.vilka) : [], sista = lang ? (ut.rekord ? t('langRekord') : t('langBast', S.lang.n)) : !k.ok ? t('tips.miss.' + (finns('tips.miss.' + F.sist) ? F.sist : 'mark')) : k.st === 3 ? t('perfekt') : !k.s.mjuk ? (k.stotar ? t('tips.mjuk1') : t('tips.mjuk2')) : t('tips.snabb');
  const n = bas.nastaKop(), upp = S.rang > forr.rang, rad = n && S.mynt >= n.p, erbj = k.st === 3 && !guide && erbjud('pilot');
  const malrad = n ? `<button class="kort" style="width:100%;text-align:left;margin:0" ${guide ? '' : `data-g="${rad ? `resTill:${n.k}` : 'resNasta'}"`}><div class="bild" style="width:50px;height:50px">${bildAv(n.k, bas.nv(n.k) + 1)}</div><div class="om"><b>${rad ? t('duHarRad', nastaNamn(n.k)) : t('nasta', nastaNamn(n.k))}</b>${stapel(S.mynt / n.p, rad ? '' : 'gul')}<p>${tal(Math.min(S.mynt, n.p))}/${tal(n.p)}</p></div>${rad ? ikon('upp', 30) : ''}</button>` : '';
  const fot = guide ? `<button class="tyg stor lyser" id="k-reshem" data-g="resHem">${ikon('hem', 28)}${t('tillBasen')}</button>` : `<button class="tyg ljus" style="flex:.62" data-g="resHem">${t('basen')}</button>${k.ok && (k.st === 3 || o.dagens || o.i < 0) && !lang ? '' : `<button class="tyg ${k.ok ? 'bla' : 'rod lyser'}" style="flex:.7" data-g="resIgen">${t('igen')}</button>`}${k.ok || !(o.i >= 0) ? `<button class="tyg rod lyser" data-g="resNasta">${t('nastaLarm')}</button>` : ''}`;
  $('#visa').innerHTML = `<div class="topp" id="reskassa" style="justify-content:center"><div class="kassa" data-kassa="mynt">${mynt(forr.mynt, 26)}</div><div class="kassa" data-kassa="marken">${marken(forr.marken, 26)}</div></div>`;
  const rk = B.rangKrav(S.rang), H = ark({ id: 'res', sort: 'mitt', farg: k.ok ? 'gron' : 'bla', utanX: true, titel: k.ok ? (o.typ === 'hoist' || o.typ === 'boat' || o.typ === 'stretcher' || lang ? t('raddadeN', k.raddade) : t('uppdragKlart')) : t('bogserad'),
    fore: `<div class="stjarnor">${stj.map(([, s], i) => `<span>${ikon('stjarna0', i === 1 ? 74 : 62)}${s}</span>`).join('')}</div>`,
    html: `<p class="sag" style="margin:0 0 7px">${sista}</p>${vilka.length || k.getter ? `<div class="rutnat">${vilka.map((v, i) => `<span>${port('f:' + v)}${nya.has(v) && vilka.indexOf(v) === i ? `<i class="ny" style="font-style:normal">${t('ny')}</i>` : ''}<br>${t('w.' + v)}</span>`).join('')}</div>` : ''}<div class="beloning"><span id="r-mynt">${mynt(0, 28)}</span>${ut.marken ? `<span id="r-marken">${marken(ut.marken, 28)}</span>` : ''}${ut.lack ? `<span class="nylack">${port('l:' + ut.lack)}${t('lack.' + ut.lack)}</span>` : ''}${ut.sida != null ? `<span style="font-size:16px">${ikon('album', 26)}${t('sidaKlar')}</span>` : ''}</div>
    <div style="display:flex;align-items:center;gap:9px;margin-bottom:9px" id="r-rang">${romb(forr.rang)}<div style="flex:1"><b style="font-weight:800">${t('rangN', forr.rang)}</b><div class="stapel"><i style="width:${(forr.erf / B.rangKrav(forr.rang) * 100).toFixed(1)}%"></i></div></div></div>${erbj ? erbjudandeKort('pilot') : malrad}`, fot });
  H.el.querySelector('.fot').style.pointerEvents = 'none'; await vanta(320); const plats = $$('.stjarnor > span', H.el);
  for (let i = 0; i < 3; i++) { const ok = [k.s.klarat, k.s.mjuk, k.s.snabb][i]; if (!ok) continue; const e2 = $('.ik', plats[i]), ny = gor(ikon('stjarna', i === 1 ? 74 : 62)); ny.classList.add('tand'); e2.replaceWith(ny); Ljud.spela('stjarna', 1, 0.9 + i * 0.12); skaka(); await vanta(330); } if (k.st === 3) { regn(); Ljud.spela('fanfar', 0.8); }
  const m = $('#r-mynt b', H.el), t0 = performance.now(), rakna = () => { const q = Math.min(1, (performance.now() - t0) / 500); if (m) m.textContent = tal(ut.mynt * q); if (q < 1 && m?.isConnected) requestAnimationFrame(rakna); }; rakna();
  const bar = $('#r-rang .stapel i', H.el); if (bar) { if (upp) { bar.style.width = '100%'; setTimeout(() => { if (!H.el.isConnected) return; $('#r-rang', H.el).innerHTML = `${romb(S.rang)}<div style="flex:1"><b style="font-weight:800">${t('rangUpp', S.rang)}</b><div class="stapel"><i style="width:${(S.erf / rk * 100).toFixed(1)}%"></i></div></div>`; $('#r-rang .grad', H.el).animate([{ transform: 'scale(1.6) rotate(-14deg)' }, { transform: 'none' }], 400); Ljud.spela('klar'); }, 620); } else bar.style.width = `${(S.erf / rk * 100).toFixed(1)}%`; }
  H.el.querySelector('.fot').style.pointerEvents = ''; const till = (s) => $(`#reskassa [data-kassa="${s}"]`), kr = (s, fran, mer) => (q) => { const b = till(s)?.querySelector('b'); if (b) b.textContent = tal(fran + mer * q); }; await vanta(240); if (!H.el.isConnected) return; flygTill('mynt', $('#r-mynt', H.el), till('mynt'), 9, kr('mynt', forr.mynt, S.mynt - forr.mynt)); const mm = S.marken - forr.marken; if (mm) flygTill('marke', $('#r-marken', H.el) || $('#r-rang', H.el), till('marken'), Math.min(8, mm), kr('marken', forr.marken, mm));
  if (F) F.glad = k.st === 3; G.guide?.('resultat', k); void fyll; void sparra;
}
async function vidare(sen) { const glad = F?.glad, guide = F?.extra.guide; await hem(); if (sen) sen(); else if (glad && !guide) setTimeout(() => { if (G.lage === 'hem' && !$('.ark')) gladStund('tre_stjarnor', G.bas.S.sett.dagar || 1); }, 1800); }
nar({ resHem: () => vidare(), resNasta: () => vidare(() => iKo(() => G.karta(nastaLarm()))), resIgen: () => { const o = F.o; G.stangArk(); G.tomRang ? flyg(o) : flyg(o); }, resTill: (k) => vidare(() => iKo(() => G.visaVara(k))) });
