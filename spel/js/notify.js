// Påminnelser på telefonen och push från vår server. Frågan ställs av spelets egen ruta efter första larmet.
// Högst två om dagen, aldrig mellan 21 och 09, inget efter 14 dagar.
import { SPR as LANG, t } from './text.js';
import { tillagg, minne, stat, FRAGA } from './mobil.js';
import { vanner } from './vanner.js';
const DAG = 864e5, M = { fragad: false, av: false, token: '', timme: 18, ...minne.las('notis', {}) }, spara = () => minne.spara('notis', M);
const prov = FRAGA.has('testnotis') ? { checkPermissions: async () => ({ display: 'prompt' }), requestPermissions: async () => ({ display: 'granted' }) } : null;
const lokal = () => tillagg('LocalNotifications') || prov, push = () => tillagg('PushNotifications');
const NR = { bygge: 701, lag: 706, gava: 702, dagens: 703, tre: 704, sju: 705 };
let lage = () => ({}), jag = () => ({});
const dagtid = (ms) => { const d = new Date(ms); if (d.getHours() >= 21) d.setDate(d.getDate() + 1); if (d.getHours() >= 21 || d.getHours() < 9) d.setHours(9, 0, 0, 0); return +d; };
const om = (dagar, tim, min) => { const d = new Date(); d.setDate(d.getDate() + dagar); d.setHours(tim, min, 0, 0); return +d; };
export function plan(nu = Date.now()) {
  const s = lage(), tim = Math.min(20, Math.max(10, M.timme)), l = [];
  if (s.bygge > nu + 9e5) l.push([NR.bygge, 0, s.bygge, t('n.bygg', s.vad)]);
  if (s.lag > nu + 9e5) l.push([NR.lag, 0, s.lag, t('n.lag', s.vem)]);
  l.push([NR.dagens, 1, om(1, tim, 0), t('n.dagens')], [NR.gava, 2, om(2, tim, 5), t('n.gava')]);
  if (!(M.token && !M.av)) l.push([NR.tre, 2, om(3, tim, 10), t('n.tre')], [NR.sju, 2, om(7, tim, 10), t('n.sju')]);
  const dag = {};
  return l.map(([id, prio, tid, body]) => ({ id, prio, tid: dagtid(tid), body })).filter((n) => n.tid > nu && n.tid < nu + 14 * DAG).sort((a, b) => a.prio - b.prio)
    .filter((n) => { const d = new Date(n.tid).toDateString(); return (dag[d] = (dag[d] || 0) + 1) <= 2; }).sort((a, b) => a.tid - b.tid);
}
const lov = async () => { try { return (await lokal()?.checkPermissions())?.display === 'granted'; } catch { return false; } };
const stada = async () => { try { await lokal()?.cancel?.({ notifications: Object.values(NR).map((id) => ({ id })) }); } catch { /* inget planerat */ } };
async function lagg() { if (M.av || !lokal()?.schedule || !(await lov())) return; try { await stada(); await lokal().schedule({ notifications: plan().map((n) => ({ id: n.id, title: 'Rescue Pilot', body: n.body, schedule: { at: new Date(n.tid), allowWhileIdle: true } })) }); } catch (e) { console.warn('notiser', e?.message || e); } }
async function anmalPush() { const p = push(); if (!p) return; try { if ((await p.checkPermissions())?.receive === 'prompt') await p.requestPermissions(); if ((await p.checkPermissions())?.receive === 'granted') await p.register(); } catch { /* nästa gång */ } }
export const kanFraga = () => !M.fragad && !!lokal();
export const notiserPa = () => M.fragad && !M.av;
export async function fragaApple() {
  M.fragad = true; M.av = false; spara(); const l = lokal(); if (!l) return;
  try { if ((await l.checkPermissions())?.display === 'prompt') stat((await l.requestPermissions())?.display === 'granted' ? 'notis_ja' : 'notis_nej'); } catch { /* svarar inte */ }
  anmalPush();
}
export function nejTack() { M.fragad = true; M.av = true; spara(); stat('notis_nej'); }
export function vaxla(pa) { if (pa && !M.fragad) { fragaApple(); return; } M.av = !pa; spara(); if (pa) anmalPush(); else stada(); sagTill(true); }
// «Jag är här» till servern. Varje anrop är en skrivning, så de glesas ut: ny session, ändrat namn/språk/pushkod, annars var 10:e minut.
const GLES = 6e5; let sist = { id: '', reg: '', t: 0, fel: 0 }, sistDag = { dag: '', n: 0, t: 0 }, gomd = 0, reg = false;
export const raknare = { reg: 0, dag: 0 };
export function sagTill(genast) {
  const j = jag(), nu = Date.now(), R = { sprak: LANG, token: M.token && !M.av ? M.token : null, rang: j.rang | 0, streak: j.svit | 0 }, id = JSON.stringify([R.sprak, R.token]), hel = JSON.stringify(R);
  const dagen = () => { if (!(j.idag > 0)) return; const d = new Date(), dag = [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-'); if (dag === sistDag.dag && (j.idag === sistDag.n || !(genast || nu - sistDag.t > GLES))) return; sistDag = { dag, n: j.idag, t: nu }; raknare.dag++; vanner.rapportera({ dag, stjarnor: Math.min(9999, j.idag | 0), streak: j.svit | 0, rang: j.rang | 0 }); };
  if (reg || nu - sist.fel < GLES || (id === sist.id && (hel === sist.reg || nu - sist.t < GLES))) { dagen(); return; }
  reg = true; raknare.reg++; vanner.reg(R).then((r) => { if (r) sist = { id, reg: hel, t: Date.now(), fel: 0 }; else sist.fel = Date.now(); }).finally(() => { reg = false; dagen(); });
}
export function startaNotiser(o) {
  lage = o.lage; jag = o.jag; M.timme = new Date().getHours(); spara();
  const oppnad = () => { stat('notis_oppnad'); o.oppnad?.(); };
  lokal()?.addListener?.('localNotificationActionPerformed', oppnad);
  const p = push(); if (p?.addListener) { p.addListener('registration', (k) => { if (k?.value) { M.token = k.value; spara(); sagTill(); } }); p.addListener('pushNotificationActionPerformed', oppnad); if (notiserPa()) anmalPush(); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { gomd = Date.now(); lagg(); sagTill(true); } else { if (Date.now() - gomd > 18e5) sist.id = ''; stada(); sagTill(); } });
  stada(); sagTill();
}
