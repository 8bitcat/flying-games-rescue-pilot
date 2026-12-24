// Ljuden räknas fram i kod av synt.js, i en egen tråd. Slingorna (rotor, vind, vinsch, regn) hålls igång och får styrka och tonhöjd av flygningen.
import { minne } from './mobil.js';
import { HZ } from './synt.js';
export const val = { ljud: true, musik: true, ...minne.las('horsel', {}) };
const STYRKA = { start: 0.5, larm: 0.55, krok: 0.8, ombord: 0.6, landa: 0.8, stot: 0.8, get: 0.7, plask: 0.6, fraes: 0.6, paket: 0.6, ring: 0.55, faglar: 0.5, geyser: 0.4, bygg: 0.7, jubel: 0.55, klar: 0.65, fanfar: 0.7, stjarna: 0.55, mynt: 0.42, klick: 0.5, nej: 0.5 }, SLINGOR = ['rotor', 'vind', 'vinsch', 'regn'];
// reservtoner tills ljudet är uträknat: [Hz, sekunder, start]
const TON = { klick: [[540, 0.04, 0]], nej: [[320, 0.13, 0], [250, 0.2, 0.12]], mynt: [[1180, 0.07, 0], [1580, 0.12, 0.05]], stjarna: [[988, 0.1, 0], [1480, 0.28, 0.06]], ring: [[1320, 0.3, 0]], klar: [[440, 0.12, 0], [554, 0.12, 0.12], [659, 0.36, 0.24]], fanfar: [[440, 0.14, 0], [554, 0.14, 0.14], [659, 0.14, 0.28], [880, 0.5, 0.42]], krok: [[900, 0.05, 0]], larm: [[780, 0.12, 0], [620, 0.12, 0.16]] };
let ctx = null, ut = null, musik = null, nu = null, vill = '', tyst = 1; const ljud = new Map(), gang = {}, latar = new Map();
// be tråden räkna ett ljud. Går det inte att starta en tråd räknas det här i stället
let trad; const vantar = new Map();
function rakna(n) {
  if (vantar.has(n)) return vantar.get(n).l; let ja; const l = new Promise((r) => { ja = r; }); vantar.set(n, { l, ja });
  const sjalv = async (k) => { const m = await import('./synt.js'); vantar.get(k).ja(m.LATAR.includes(k) ? await m.lat(k) : m.effekt(k)); };
  if (trad === undefined) try { trad = new Worker(new URL('./synt.js', import.meta.url), { type: 'module' }); trad.onmessage = ({ data: [k, d] }) => { vantar.get(k).klar = 1; vantar.get(k).ja(d); }; trad.onerror = () => { trad = null; for (const [k, q] of vantar) if (!q.klar) sjalv(k); }; } catch { trad = null; }
  if (trad) trad.postMessage(n); else sjalv(n); return l;
}
const las = async (n) => { const d = await rakna(n), b = ctx.createBuffer(1, d.length, HZ); b.getChannelData(0).set(d); return b; };
export function vakna() {
  if (ctx) { if (ctx.state !== 'running') ctx.resume().catch(() => {}); return; }
  const Klass = window.AudioContext || window.webkitAudioContext; if (!Klass) return; ctx = new Klass(); ut = ctx.createGain(); musik = ctx.createGain(); ut.connect(ctx.destination); musik.connect(ctx.destination); reglera(true);
  for (const n of [...Object.keys(STYRKA), ...SLINGOR]) las(n).then((b) => ljud.set(n, b)).catch(() => {}); if (vill) spelaLat(vill);
}
document.addEventListener('visibilitychange', () => { if (!ctx) return; if (document.hidden) ctx.suspend(); else ctx.resume(); });
function reglera(genast) { if (!ctx) return; const T = ctx.currentTime, k = genast ? 0.01 : 0.3; ut.gain.setTargetAtTime(val.ljud ? 0.85 : 0, T, k); musik.gain.setTargetAtTime(val.musik ? 0.3 * tyst : 0, T, k); }
export function stall(vad, pa) { val[vad] = pa; minne.spara('horsel', val); reglera(); }
export function sank(v) { tyst = v; reglera(); }
export function spela(n, styrka = 1, ton = 0) {
  if (!ctx || ctx.state !== 'running' || !val.ljud) return; const b = ljud.get(n), T = ctx.currentTime;
  if (b) { const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = ton || 0.96 + Math.random() * 0.08; g.gain.value = (STYRKA[n] || 0.6) * styrka; s.connect(g).connect(ut); s.start(); return; }
  for (const [hz, lang, nar] of TON[n] || []) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = hz * (ton || 1); g.gain.setValueAtTime(0.0001, T + nar); g.gain.exponentialRampToValueAtTime(0.16 * styrka, T + nar + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, T + nar + lang); o.connect(g).connect(ut); o.start(T + nar); o.stop(T + nar + lang + 0.03); }
}
// slingan n med styrka 0–1 och tonhöjd. Styrka 0 tystar och stoppar den
export function slinga(n, styrka, ton = 1) {
  if (!ctx) return; let q = gang[n]; if (!q) { if (styrka <= 0 || !ljud.has(n)) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = ljud.get(n); s.loop = true; g.gain.value = 0; s.connect(g).connect(ut); s.start(); q = gang[n] = { s, g }; }
  q.g.gain.setTargetAtTime(styrka, ctx.currentTime, 0.12); q.s.playbackRate.setTargetAtTime(ton, ctx.currentTime, 0.12); if (styrka <= 0) { delete gang[n]; setTimeout(() => { try { q.s.stop(); } catch { /* redan slut */ } }, 700); }
}
export const tysta = () => SLINGOR.forEach((n) => slinga(n, 0));
export async function spelaLat(namn) {
  vill = namn; if (!ctx || nu?.namn === namn) return; const forr = nu; nu = { namn }; const denna = nu; if (forr?.g) { forr.g.gain.setTargetAtTime(0, ctx.currentTime, 0.5); setTimeout(() => forr.s.stop(), 2200); }
  try { if (!latar.has(namn)) latar.set(namn, await las(namn)); } catch { return; } if (nu !== denna) return; const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = latar.get(namn); s.loop = true; g.gain.value = 0; g.gain.setTargetAtTime(1, ctx.currentTime, 0.7); s.connect(g).connect(musik); s.start(); Object.assign(denna, { s, g });
}
export const lage = () => ({ igang: ctx?.state, filer: [...ljud.keys()], lat: nu?.namn });
