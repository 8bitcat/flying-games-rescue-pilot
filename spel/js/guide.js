// Guiden: Juniper visar första räddningen, första köpet och första gåvan. Man går vidare genom att göra saken själv.
import { t } from './text.js';
import { $, gor, port, fyll, satVakt, oppet } from './skal.js';
import { ikon } from './ikon.js';
import { stat } from './mobil.js';
import { uppdrag } from './bana.js';
import * as Ljud from './ljud.js';
import { G } from './spelet.js';
import * as P from './passet.js';
// rakt ovanför den som ska räddas, och så lågt att vajern når ner
const ovan = (f) => Math.abs(f.malNu().x - f.x) < 2.6 && f.malNu().vad !== 'hem', lagt = (f) => f.y - f.malNu().y < f.e.vajer - 1;
// n = namn, m = knappen man ska trycka på, v = händelsen som för vidare, g = gesten som visas
const STEG = [
  { n: 'lyft', g: 'hall', nar: (f) => f.y > 9 }, { n: 'dra', g: 'dra', nar: (f) => ovan(f) && lagt(f) }, { n: 'vinsch', m: '#k-vinsch', v: 'vinsch', frys: true }, { n: 'krok', v: 'ombord' }, { n: 'hem', nar: (f) => Math.abs(f.x) < 7 }, { n: 'landa', v: 'resultat' },
  { n: 'tillbasen', m: '#k-reshem', v: 'hemma' }, { n: 'heli', m: '#k-helikopter', v: 'ark:heli' }, { n: 'kop', m: '[data-vara="winch"] .tyg', v: 'kopt' }, { n: 'stang', m: '#ark-heli .stang', v: 'stangd' }, { n: 'karta', m: '#k-karta', v: 'ark:karta' }, { n: 'lyft2', m: '#k-lyft', v: 'luften' },
  { n: 'sjalv', v: 'hemma', tyst: true }, { n: 'gava', m: '#k-gava', v: 'ark:gava' }, { n: 'tagava', m: '#k-tagava', v: 'stangd' },
];
let nu = null, igen = false, rot = null, senast = '';
export const aktiv = () => nu != null && !STEG[nu].tyst, pagar = () => nu != null;
const spara = (n) => { if (!igen) { G.bas.S.sett.guide = n; G.spara(); } };
export async function borja() {
  const n = G.bas.S.sett.guide ?? 0; if (n === 99) return false; satVakt(vakten); if (G.bas.S.raknat.flyg > 0) { G.tillHem(); $('#gardin').classList.remove('ner'); await new Promise((r) => { setTimeout(r, 350); }); till(G.bas.S.raknat.flyg > 1 ? 13 : G.bas.nv('winch') > 1 ? 10 : 7); return true; }
  await forsta(); return true;
}
const forsta = async () => { await P.flyg(uppdrag(0), { guide: true, e: { krok: 3.2, stotar: 9 } }); till(0); };
export async function spelaIgen() { igen = true; satVakt(vakten); await forsta(); }
function till(n) {
  if (n === 13 && !igen) { if (G.bas.S.raknat.flyg < 2) n = 12; else if (!G.bas.gavaVantar()) n = STEG.length; }   // gåvan finns först efter två flygningar, och bara om den inte redan är hämtad
  nu = n; rot?.remove(); rot = null; senast = ''; if (P.F) P.F.fryst = false; if (n >= STEG.length || (igen && n > 5)) { slut(); return; } const s = STEG[n]; spara(n); if (s.tyst) return;
  if (s.frys && P.F) { const { f } = P.F; P.F.fryst = true; f.vx *= 0.15; f.vy = 0; f.sid = 0; f.hall = false; P.F.id = null; $('.tumme')?.classList.remove('pa'); }
  rot = gor(`<div style="position:absolute;inset:0;pointer-events:none">${s.m ? '<div class="skugga"></div>'.repeat(4) + '<div class="hal"></div>' : ''}<div class="bubbla ${s.m ? '' : 'luft'}">${port('f:juniper')}<span>${t('g1.' + s.n)}</span></div><button class="hoppa">${t('hoppaOver')}</button>${s.g || s.m ? `<div class="finger ${s.g === 'dra' ? 'dra' : ''}">${ikon('hand', 60)}</div>` : ''}</div>`); $('#visa').append(rot); fyll(rot); $('.hoppa', rot).onclick = hoppa; lagg();
}
// lägger skuggan runt knappen, bubblan på andra sidan och fingret på
function lagg() {
  if (!rot) return; const s = STEG[nu], W = innerWidth, H = innerHeight, b = $('.bubbla', rot), h = $('.hoppa', rot), f = $('.finger', rot);
  if (!s.m) { b.style.top = 'calc(var(--upp) + 76px)'; h.style.top = 'calc(var(--upp) + 172px)'; if (f) { f.style.left = `${W / 2 - 10}px`; f.style.top = `${H * 0.64}px`; } return; }
  const m = $(s.m), r = m?.getBoundingClientRect(); const bakom = m && !m.closest('.ark') && $('.ark'), syns = r?.width > 8 && !bakom; rot.style.visibility = syns ? '' : 'hidden'; if (!syns) return; const p = 6, L = r.left - p, T = r.top - p, R = r.right + p, N = r.bottom + p, nyckel = [L, T, R, N].map(Math.round).join(); if (nyckel === senast) return; senast = nyckel; const K = rot.querySelectorAll('.skugga'), satt = (e, l, y, w, q) => { e.style.cssText = `left:${l}px;top:${y}px;width:${Math.max(0, w)}px;height:${Math.max(0, q)}px`; };
  satt(K[0], 0, 0, W, T); satt(K[1], 0, N, W, H - N); satt(K[2], 0, T, L, N - T); satt(K[3], R, T, W - R, N - T); satt($('.hal', rot), L, T, R - L, N - T); const under = r.top < H * 0.45, y = under ? N + 66 : T - 178; b.style.top = `${Math.max(110, y)}px`; h.style.top = `${Math.max(110, y) + 92}px`; f.style.left = `${Math.min(W - 58, r.left + r.width / 2)}px`; f.style.top = `${r.top + r.height * 0.68}px`;
}
export function steg() {
  if (nu == null) return; const s = STEG[nu]; if (s.m) lagg();
  if (s.n === 'dra' && P.F && rot) { const hog = ovan(P.F.f) && !lagt(P.F.f), q = $('.bubbla span', rot), x = t(hog ? 'g1.sjunk' : 'g1.dra'); if (q.textContent !== x) { q.textContent = x; $('.finger', rot).style.display = hog ? 'none' : ''; } }
  if (s.nar && P.F && !P.F.f.klar && s.nar(P.F.f)) vidare(); }
function vidare() { if (!igen) stat('guide_steg_' + (nu + 1)); if (STEG[nu].g) Ljud.spela('stjarna', 0.6); if (nu === 0 && P.F) P.rubriken(P.F.o, false, true); till(nu + 1); }
export function hande(vad, d) {
  if (nu == null) return; const s = STEG[nu]; if (vad === 'resultat' && nu < 5) { till(igen ? 99 : 6); return; } if (vad === 'ombord' && nu < 3) { till(4); return; } if (s.v === vad) { vidare(); return; } if (vad === 'luften' && nu > 6 && nu < 12) { till(12); return; } if (vad === 'upp' && nu === 3 && !P.F?.f.last) till(2); void d;
}
// medan guiden pekar på en knapp gäller bara den knappen. Finns den inte, eller ligger en ruta (paus) över den, spärras inget
function vakten(k) { if (nu == null) return true; const s = STEG[nu]; if (k.closest('.hoppa')) return false; if (!s.m) return !!s.tyst || k.dataset.g === 'pausa' || !!oppet; const mal = $(s.m); if (!mal || (oppet && !mal.closest('.ark'))) return true; if (k.matches(s.m) || k.closest(s.m)) return true; Ljud.spela('nej', 0.5); $('.hal', rot || document)?.animate([{ transform: 'translateX(-7px)' }, { transform: 'translateX(7px)' }, { transform: 'none' }], 180); return false; }
export const far = (vad) => { if (nu == null || STEG[nu].tyst) return true; return vad === 'vinsch' ? nu >= 2 : !STEG[nu].m; };
document.addEventListener('pointerdown', (e) => { if (rot && e.target.classList?.contains('skugga')) vakten(e.target); });
function slut() { const v = igen; nu = null; igen = false; rot?.remove(); rot = null; satVakt(null); if (P.F) P.F.fryst = false; if (!v) { spara(99); stat('intro_klar'); G.guideKlar?.(); } }
function hoppa() { Ljud.spela('klick'); if (!igen) stat('guide_hoppad', { plats: STEG[nu].n }); if (P.F) P.F.extra.guide = false; slut(); }
