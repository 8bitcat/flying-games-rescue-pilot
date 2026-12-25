// Game Center: tre topplistor och femton prestationer, samma id som app/gamecenter.json.
// Spelet väntar aldrig på Apple. Utan tillägget (äldre bygge eller webbläsare) syns ingen rad i menyn och inget skickas.
import { tillagg, minne, FRAGA, stat } from './mobil.js';
import { ALBUM, veckoNr } from './bas.js';
import * as B from './balans.js';
const P0 = 'io.eightbitcat.rescuepilot.', PROV = FRAGA.has('prov') && FRAGA.has('gc');
const svarar = (r) => ({ signIn: async () => ({ inloggad: true }), show: async () => ({ ok: true }), submitScore: async (q) => { r.push(q); return { ok: true }; }, reportAchievement: async (q) => { r.push(q); return { ok: true }; } });
const apple = () => tillagg('GameCenter') || (PROV ? (globalThis.gcProv ||= { rader: [] }, svarar(globalThis.gcProv.rader)) : null);
export const gcFinns = () => !!apple();
const summa = (S) => Object.values(S.stj).reduce((a, n) => a + n, 0);
// hur långt piloten har kommit, 0–100
export function framsteg(S) {
  const av = (n, m) => Math.max(0, Math.min(100, Math.floor(((n || 0) / m) * 100))), st = summa(S), alla = ALBUM.flat();
  return {
    forsta: av(S.raknat.raddade, 1), radd50: av(S.raknat.raddade, 50), radd250: av(S.raknat.raddade, 250), radd1000: av(S.raknat.raddade, 1000), get10: av(S.hittade, 10), get50: av(S.hittade, 50),
    stj60: av(st, 60), stj180: av(st, 180), sida: Object.values(S.sidor).some(Boolean) ? 100 : 0, album: av(alla.filter((k) => S.album[k] != null).length, alla.length), ovanlig: ALBUM[6].some((k) => S.album[k] != null) ? 100 : 0,
    lang13: av(S.langbast, B.LANG.stj[2]), storm: av(S.storm.n, 5), titan: S.niva.titan ? 100 : 0, mjuk50: av(S.raknat.mjuka, 50),
  };
}
export const poangen = (S) => ({ raddade: S.raknat.raddade || 0, stjarnor: summa(S), lang: S.lang.v === veckoNr() ? S.lang.n : 0 });
let S = null, inloggad = false, jobbar = false; const kvitto = minne.las('gc', { p: {}, t: {} });
export async function gcSkicka() {
  const gc = apple(); if (!gc || !inloggad || jobbar || !S) return; jobbar = true;
  try {
    const v = veckoNr(); if (kvitto.v !== v) { kvitto.v = v; delete kvitto.t.lang; }
    for (const [k, n] of Object.entries(framsteg(S))) if (n > (kvitto.p[k] || 0)) { if (!(await gc.reportAchievement({ id: `${P0}pr.${k}`, percent: n }))?.ok) break; kvitto.p[k] = n; }
    for (const [k, n] of Object.entries(poangen(S))) if (n > (kvitto.t[k] || 0)) { if (!(await gc.submitScore({ leaderboardId: `${P0}topp.${k}`, score: n }))?.ok) break; kvitto.t[k] = n; }
    minne.spara('gc', kvitto);
  } catch { /* nytt försök efter nästa flygning */ } finally { jobbar = false; }
}
async function loggaIn() { try { inloggad = !!(await apple()?.signIn())?.inloggad; } catch { inloggad = false; } if (inloggad) gcSkicka(); }
export function startaGC(spar) { S = spar; if (gcFinns()) setTimeout(loggaIn, 2500); }
export async function visaGC() { stat('gamecenter'); try { const r = await apple()?.show(); if (r?.inloggning) setTimeout(loggaIn, 8000); return !!r?.ok; } catch { return false; } }
