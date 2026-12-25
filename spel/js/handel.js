// Butiken och erbjudandena. Priset kommer från App Store. Erbjudandet har ingen nedräkning och ligger kvar i butiken efteråt.
import * as B from './balans.js';
import { t, tal } from './text.js';
import { ikon } from './ikon.js';
import { ark, port, marken, nar, radio, regn, oppet, sparra, $ } from './skal.js';
import { stat, stat8 } from './mobil.js';
import { kop, koppla, prisFor, merAn, iPengar, styckvis } from './shop.js';
import * as Ljud from './ljud.js';
import { G } from './spelet.js';
const TIM = 36e5;
let platsNu = 'hem', slapp = 0;
export function kopplaKop() {
  koppla({
    ge: (k) => { G.bas.gePaket(k); G.spara(); }, ager: (k) => !!G.bas.S.kopt[k],
    har: (nr) => G.bas.S.kvitton.includes(nr), bokford: (nr) => { G.bas.S.kvitton.push(nr); },
  });
}
const ager = (k) => !!G.bas.S.kopt[k];
// ---- erbjudandet: ett i taget, högst ett nytt per pass, aldrig de två första passen ----
export function erbjudande() { const e = G.bas.S.erbj; return e && e.till > Date.now() && !ager(e.k) ? e : null; }
export function erbjud(k) {
  const { S } = G.bas; if (S.pass < B.ERBJUDANDE.pass || G.erbjPass || S.sett['e_' + k] || ager(k) || erbjudande()) return false;
  S.sett['e_' + k] = 1; S.erbj = { k, till: Date.now() + B.ERBJUDANDE.timmar * TIM }; G.erbjPass = true; stat('erbjudande_visat', { plats: k }); return true;
}
const BILD = { pilot: () => port('f:fern'), crew: () => ikon('lag', 50), paint: () => port('l:shark'), airbase: () => port('l:aurora'), pouch: () => ikon('marke', 38), chest: () => ikon('marke', 50) }, bilden = (k) => BILD[k](), full = (s) => s.replace('<img', '<img style="width:100%;height:100%;object-fit:cover"');
const knapp = (k, klass = 'gul') => (ager(k) ? `<span class="tyg liten ljus" style="box-shadow:none">${ikon('bock2', 20)}${t('ager')}</span>` : `<button class="tyg liten ${klass}" data-g="kopa:${k}">${prisFor(k)}</button>`);
export const erbjudandeKort = (k, plats = '') => `<div class="kort vald" data-sku="${k}" style="margin-bottom:9px"><div class="bild" style="overflow:hidden">${full(bilden(k))}</div><div class="om"><h3>${t('k.' + k)}</h3><p>${t(`k.${k}.om`)}</p></div><button class="tyg liten gul" data-g="kopa:${k}${plats ? ':' + plats : ''}">${prisFor(k)}</button></div>`;
export function butiken(plats = 'hem') {
  platsNu = plats; stat8('butik', plats);
  const inne = () => {
    const { bas } = G, { S } = bas, e = erbjudande(), vaxel = `<button class="ruta" style="min-height:112px;justify-content:space-between" data-g="vaxla:butik"><b>${t('vaxla')}</b>${ikon('mynt', 34)}<b>${tal(bas.vaxelMynt())}</b><span class="tyg liten ljus" style="padding:6px 8px 8px;width:100%">${marken(B.VAXEL.marken, 17)}${S.pass < B.ERBJUDANDE.butikFranPass ? '' : `<i class="varde">${iPengar(B.VAXEL.marken)}</i>`}</span></button>`;
    if (S.pass < B.ERBJUDANDE.butikFranPass) return { titel: t('butik'), farg: 'gul', html: `<p class="sag" style="margin-bottom:12px">${t('butikGratis')}</p><div class="tva">${vaxel}<button class="ruta" style="min-height:112px;justify-content:space-between" data-g="hflikOppna:lack"><b>${t('utseende')}</b>${ikon('penslar', 40)}<span class="tyg liten" style="width:100%">${t('visa')}</span></button></div>` };
    const smal = (k) => `<div class="ruta" data-sku="${k}" style="padding:8px 7px 9px"><div style="height:58px;display:grid;place-items:center">${bilden(k).replace('<img', '<img style="width:auto;height:58px"')}</div><b style="font-size:15px;line-height:1.05">${t('k.' + k)}</b><span style="flex:1">${t(`k.${k}.om`)}</span>${knapp(k).replace('class="tyg liten', 'style="width:100%" class="tyg liten')}</div>`;
    const markena = (k) => `<div class="ruta" data-sku="${k}" style="min-height:112px;justify-content:space-between"><b>${t('k.' + k)}</b>${bilden(k)}<b>${tal(B.KOPEN[k].marken)}${k === 'chest' && merAn() > 0 ? `<em style="font-style:normal;color:var(--gron2);font-size:12px">+${merAn()} %</em>` : ''}</b><button class="tyg liten gul" style="padding:6px 8px 8px;width:100%" data-g="kopa:${k}">${prisFor(k)}</button></div>`;
    const pilot = e?.k !== 'pilot' && !ager('pilot');
    return {
      titel: t('butik'), farg: 'gul', html: `${e ? `<div class="mellan" style="margin-top:0">${t('forDig')}</div>${erbjudandeKort(e.k)}` : ''}
    <div class="kort" data-sku="airbase" style="background:#fff2c4"><div class="bild stor" style="overflow:hidden">${full(bilden('airbase'))}</div><div class="om"><h3>${t('k.airbase')}</h3><p>${t('k.airbase.om')}</p>${!ager('airbase') && styckvis() ? `<p class="vart">${t('styckvis', styckvis())}</p>` : ''}</div>${knapp('airbase', 'rod')}</div>
    <div class="${pilot ? 'tre' : 'tva'}" style="margin-bottom:9px">${pilot ? smal('pilot') : ''}${smal('crew')}${smal('paint')}</div>
    <div class="tre">${markena('chest')}${markena('pouch')}${vaxel}</div><p class="not" style="margin-top:9px">${t('butikNot')}</p>`, fot: `<button class="tyg liten ljus" data-g="aterstall">${t('aterstall')}</button>`,
    };
  }, H = ark({ id: 'butik', sort: 'hel', ...inne() }); H.om = () => H.fyll(inne());
  const visa = { marken_slut: 'pouch', lack: 'paint', hjalm: 'pilot', lag: 'crew', marken: 'pouch', erbjudande: erbjudande()?.k }[plats];
  if (visa) setTimeout(() => $(`[data-sku="${visa}"]`, H.el)?.animate([{ boxShadow: '0 0 0 0 #d9533b' }, { boxShadow: '0 0 0 5px #d9533b' }, { boxShadow: '0 0 0 0 #d9533b' }], { duration: 750, iterations: 2 }), 320); return H;
}
// Hela basen visas en gång, från rang 12, med allt som ingår. Sedan ligger den kvar i butiken
export function basErbjudande() {
  const rad = (bild, s) => `<div class="ruta" style="min-height:84px;justify-content:center">${bild}<b>${s}</b></div>`;
  return ark({ id: 'bas', sort: 'mitt', farg: 'gul', titel: t('k.airbase'), html: `<div style="text-align:center;margin:-4px 0 8px">${port('l:aurora').replace('<img', '<img style="width:150px;height:112px;object-fit:cover"')}</div><div class="tva">${rad(ikon('lag', 40), t('k.crew'))}${rad(port('l:shark'), t('tioLack'))}${rad(ikon('marke', 40), `+${tal(B.KOPEN.airbase.marken)}`)}${rad(ikon('hook', 40), t('guldkrok'))}</div>${styckvis() ? `<p class="vart" style="text-align:center;margin-top:9px">${t('styckvis', styckvis())}</p>` : ''}<p class="not" style="margin-top:6px">${t('basKvar')}</p>`, fot: `<button class="tyg ljus" data-g="stang">${t('inteNu')}</button><button class="tyg rod" data-g="kopa:airbase:rang12">${prisFor('airbase')}</button>` });
}
async function kopa(v) {
  const [k, plats] = v.split(':'); if (plats) platsNu = plats;
  if (performance.now() < slapp) return; slapp = performance.now() + 60000; const svar = await kop(k, platsNu); slapp = 0;
  if (svar === 'avbrutet') return; if (svar === 'vantar') { radio(t('kopVantar')); return; } if (svar === 'agt') { oppet?.om?.(); return; }
  if (svar !== 'ok') { Ljud.spela('nej'); if (!window.__kopskydd) radio(t('kopFel')); return; } tack(k);
}
let tackat = { k: '', t: 0 };
export function tack(k) {
  if (tackat.k === k && Date.now() - tackat.t < 5000) return null; tackat = { k, t: Date.now() }; if (G.lage === 'luft' && oppet?.id !== 'res') return null;
  sparra(350); regn(60); Ljud.spela('fanfar'); G.hem?.uppdatera(); G.nyaTal?.(); const K = B.KOPEN[k], l = [], rad = (bild, s) => l.push(`<div class="ruta" style="min-height:92px;justify-content:center">${bild}<b>${s}</b></div>`);
  if (K.marken) rad(ikon('marke', 44), `+${tal(K.marken)}`); if (K.folk) rad(port('f:fern'), t('f.fern')); if (K.hjalm) rad(port('m:red'), t('hjalm.red')); if (K.lag || K.allt) rad(ikon('lag', 44), t('k.crew')); if (K.lack || K.allt) rad(port('l:shark'), t('tioLack')); if (K.krok) rad(ikon('hook', 44), t('guldkrok'));
  const res = G.lage === 'luft', go = res ? ['resHem', t('tillBasen')] : { pilot: ['visaFern', t('taPa')], crew: ['laget:egna', t('skickaNagon')], paint: ['hflikOppna:lack', t('taPa')], airbase: ['hflikOppna:lack', t('taPa')], pouch: ['stang', t('fint')], chest: ['stang', t('fint')] }[k];
  return ark({ id: 'tack', sort: 'mitt', farg: 'gul', utanX: res, titel: t('tackKop'), html: `<div class="${l.length > 2 ? 'tre' : 'tva'}">${l.join('')}</div>`, fot: `<button class="tyg lyser" data-g="${go[0]}">${go[1]}</button>` });
}
nar({ kopa: (k) => kopa(k), erbjudande: () => butiken('erbjudande'), visaFern: () => { const { S } = G.bas; S.hjalm = 'red'; S.foljer = 'fern'; G.spara(); G.hem?.uppdatera(); G.visaLaget(); }, hflikOppna: (k) => G.visaHeli(k) });
