// Skalet: arken som glider upp, kön som visar en ruta i taget, radion, det som flyger och porträtten.
import { ikon } from './ikon.js';
import { t, tal } from './text.js';
import { skaka } from './mobil.js';
import { bild } from './portratt.js';
import * as Ljud from './ljud.js';
export const $ = (s, i = document) => i.querySelector(s), $$ = (s, i = document) => [...i.querySelectorAll(s)];
export const vanta = (ms) => new Promise((r) => { setTimeout(r, globalThis.snabbt ? Math.min(ms, 30) : ms); });
export const gor = (html) => { const m = document.createElement('template'); m.innerHTML = html.trim(); return m.content.firstElementChild; };
export const port = (nyckel, klass = '') => `<img class="${klass}" data-p="${nyckel}" alt="" draggable="false">`;
export function fyll(rot) { for (const i of $$('img[data-p]', rot)) { const k = i.dataset.p; if (i.dataset.satt === k) continue; i.dataset.satt = k; bild(k, (u) => { if (i.dataset.satt === k) i.src = u; }); } return rot; }
export const mynt = (n, s = 22) => `${ikon('mynt', s)}<b>${tal(n)}</b>`, marken = (n, s = 22) => `${ikon('marke', s)}<b>${tal(n)}</b>`;
export const stapel = (del, farg = '') => `<div class="stapel ${farg}"><i style="width:${Math.max(0, Math.min(100, del * 100)).toFixed(1)}%"></i></div>`;
export const stjarnor = (n, s = 13) => `<span class="stj">${[1, 2, 3].map((i) => ikon(i <= n ? 'stjarna' : 'stjarna0', s)).join('')}</span>`;

// ---- tryck: varje knapp har data-g="namn:värde" ----
const tryck = {}; export const nar = (o) => Object.assign(tryck, o);
let sparr = 0; export const sparra = (ms) => { sparr = performance.now() + ms; };
document.addEventListener('click', (e) => {
  const k = e.target.closest?.('[data-g]'); if (!k || performance.now() < sparr) return;
  if (vakt && !vakt(k)) return; const [namn, ...v] = k.dataset.g.split(':'); Ljud.spela(k.dataset.ljud || 'klick'); skaka(); efterTryck(k, namn, v.join(':')); tryck[namn]?.(v.join(':'), k);
});
let vakt = null, lyssnare = () => {}; export const satVakt = (f) => { vakt = f; }; export const vidTryck = (f) => { lyssnare = f; }; const efterTryck = (...a) => lyssnare(...a);
export const nej = (k) => { Ljud.spela('nej'); k?.classList.remove('skakar'); void k?.offsetWidth; k?.classList.add('skakar'); };

// ---- arken. Bara ett i taget: ett nytt ersätter det gamla ----
export let oppet = null;
// o: { id, titel, farg, sort: ''|'mitt'|'hel', html, fot, utanX, klarSlojan, vidStang, efter }
export function ark(o) {
  const forr = oppet; if (forr) forr.bort(true);
  const slojan = gor(`<div class="slojan ${o.klar ? 'klar' : ''}"></div>`), el = gor(`<div class="ark ${o.sort || ''} ${o.fot ? 'harfot' : ''}" id="ark-${o.id}"></div>`), H = { id: o.id, el, slojan, data: o.data };
  H.fyll = (q = o) => { const y = $('.inre', el)?.scrollTop || 0; el.innerHTML = `${q.titel == null ? '' : `<div class="krona ${q.farg || o.farg || ''}"><h2>${q.titel}</h2></div>`}${q.utanX ? '' : `<button class="stang" data-g="stang" aria-label="${t('stang')}">${ikon('kryss', 24)}</button>`}${q.fore || ''}<div class="tona"><div class="inre">${q.html || ''}</div><div class="mer"></div></div>${q.fot ? `<div class="fot">${q.fot}</div>` : ''}`; if (q.ram) $('.tona', el).outerHTML = q.ram; el.classList.toggle('harfot', !!q.fot); fyll(el); const i = $('.inre', el); if (i) { i.scrollTop = y; i.onscroll = H.mera; } H.mera(); };
  H.mera = () => { const i = $('.inre', el), k = $('.tona', el); if (!i || !k) return; const kvar = i.scrollHeight - i.clientHeight - i.scrollTop, m = kvar > 26; k.classList.toggle('mera', m); if (m) { const under = [...i.querySelectorAll('.kort, .ruta, .vaxla')].filter((q) => q.getBoundingClientRect().top > i.getBoundingClientRect().bottom - 24).length; $('.mer', k).textContent = under ? t('mer', under) : t('mer0'); } };
  const harArk = () => { document.body.classList.toggle('harark', !!oppet); document.body.classList.toggle('hogtark', !!oppet && !!oppet.sort); }; H.sort = o.sort;
  H.bort = (byte) => { if (oppet === H) oppet = null; harArk(); el.classList.remove('uppe'); slojan.classList.remove('pa'); slojan.style.pointerEvents = 'none'; setTimeout(() => { el.remove(); slojan.remove(); }, 230); o.vidStang?.(byte); H.klar?.(); if (!byte) { Ljud.spela('klick'); setTimeout(vidare, 260); } };
  if (!o.utanX) slojan.dataset.g = 'stang'; const bord = $('#bord'); bord.append(slojan, el); oppet = H; harArk(); H.fyll(); void el.offsetWidth; requestAnimationFrame(() => { el.classList.add('uppe'); slojan.classList.add('pa'); H.mera(); }); setTimeout(H.mera, 260); H.slut = new Promise((r) => { H.klar = r; }); return H;
}
nar({ stang: () => oppet?.bort() });

// ---- kön: allt som öppnar sig själv väntar här ----
const ko = []; let kor = false, far = () => true; export const nastaFar = (f) => { far = f; };
export function iKo(fn, forst) { ko[forst ? 'unshift' : 'push'](fn); setTimeout(vidare, 30); }
export const koLangd = () => ko.length + (kor ? 1 : 0); export const tomKo = () => { ko.length = 0; };
export async function vidare() { if (kor || oppet || !ko.length || !far()) return; kor = true; const fn = ko.shift(); try { const H = await fn(); if (H?.slut) await H.slut; } catch (e) { console.warn('kön', e); window.stats8?.fel?.(String(e?.message || e), 'ko'); } kor = false; if (ko.length) setTimeout(vidare, 280); }

// ---- radion: korta rop från Juniper och de andra ----
let radioTid = 0, radioKo = [];
export function radio(text, vem = 'juniper', ms = 3300) { if (radioKo.length > 1) radioKo.shift(); radioKo.push([text, vem, ms]); if (!radioTid) nastaRop(); }
function nastaRop() { const r = $('#radio'), n = radioKo.shift(); if (!n) { radioTid = 0; return; } const el = fyll(gor(`<div class="anrop">${port('f:' + n[1])}<span>${n[0]}</span></div>`)); r.replaceChildren(el); radioTid = setTimeout(() => { el.classList.add('bort'); radioTid = setTimeout(() => { el.remove(); nastaRop(); }, 220); }, n[2]); }
export const tystRadio = () => { radioKo = []; clearTimeout(radioTid); radioTid = 0; $('#radio').replaceChildren(); };

// ---- belöningar som flyger i en båge till sin räknare ----
export function flygTill(sort, fran, mal, antal = 8, vidLandning) {
  const a = fran.getBoundingClientRect ? fran.getBoundingClientRect() : { left: fran.x, top: fran.y, width: 0, height: 0 }, b = mal?.getBoundingClientRect?.(); if (!b || !b.width) { vidLandning?.(1); return Promise.resolve(); }
  const x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b.left + 24, y1 = b.top + b.height / 2, s = $('#svav'); let inne = 0;
  return Promise.all(Array.from({ length: antal }, (_, i) => new Promise((klar) => { const e = gor(`<div class="flygande">${ikon(sort, 30)}</div>`), sx = (Math.random() - 0.5) * 100, sy = (Math.random() - 0.5) * 60 - 20, bx = (x0 + x1) / 2 + (Math.random() - 0.5) * 130; s.append(e); const A = e.animate(Array.from({ length: 13 }, (_q, j) => { const k = j / 12, u = 1 - k, px = u * u * (x0 + sx * Math.min(1, k * 4)) + 2 * u * k * bx + k * k * x1, py = u * u * (y0 + sy * Math.min(1, k * 4)) + 2 * u * k * (Math.min(y0, y1) - 40) + k * k * y1; return { transform: `translate(${px - 15}px, ${py - 15}px) scale(${0.6 + Math.sin(k * Math.PI) * 0.7}) rotate(${k * 200}deg)` }; }), { duration: 560 + i * 45, delay: i * 38, easing: 'cubic-bezier(.4,0,.8,1)', fill: 'both' }); A.onfinish = A.oncancel = () => { e.remove(); inne++; mal.classList.remove('hopp'); void mal.offsetWidth; mal.classList.add('hopp'); if (i % 2 === 0) Ljud.spela(sort === 'marke' ? 'stjarna' : 'mynt', 0.7, 0.95 + i * 0.03); vidLandning?.(inne / antal); klar(); }; })));
}
// konfettin faller bakom rutan men framför basen, så att den aldrig täcker texten
export function regn(n = 46) { queueMicrotask(() => regna(n)); }
function regna(n) { const s = gor('<div class="konfetti"></div>'), F = ['#d9533b', '#f2b632', '#5f8a5a', '#4c86a8', '#fbe9cb', '#e98aa0']; for (let i = 0; i < n; i++) { const e = gor(`<div class="papper" style="background:${F[i % 6]}"></div>`), x = Math.random() * innerWidth, d = (Math.random() - 0.5) * 160; s.append(e); e.animate([{ transform: `translate(${x}px,-20px) rotate(0)` }, { transform: `translate(${x + d}px,${innerHeight + 30}px) rotate(${600 + Math.random() * 500}deg) rotateY(700deg)` }], { duration: 1700 + Math.random() * 1500, delay: Math.random() * 320, easing: 'cubic-bezier(.3,.2,.7,1)', fill: 'backwards' }).onfinish = () => e.remove(); } if (oppet) $('#bord').insertBefore(s, oppet.el); else $('#bord').append(s); setTimeout(() => s.remove(), 3700); }
export function pop(x, y, html, klass = '') { const e = gor(`<div class="pop ${klass}" style="left:${Math.max(70, Math.min(innerWidth - 70, x))}px;top:${y}px">${html}</div>`); $('#svav').append(e); setTimeout(() => e.remove(), 1200); }
export function rakna(el, fran, till, ms = 700) { const t0 = performance.now(), b = $('b', el) || el; const steg = () => { const k = Math.min(1, (performance.now() - t0) / ms); b.textContent = tal(fran + (till - fran) * (1 - (1 - k) ** 2)); if (k < 1 && el.isConnected) requestAnimationFrame(steg); }; steg(); }
export async function gardin(gorUnder) { const g = $('#gardin'); g.classList.add('ner'); await vanta(230); await gorUnder(); await vanta(40); g.classList.remove('ner'); }
