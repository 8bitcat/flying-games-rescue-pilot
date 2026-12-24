// Apples betygsruta: bara i glada ögonblick, tidigast tredje speldagen eller tredje glada stunden, högst var 120:e dag.
import { APP_STORE_ID } from './config.js';
import { tillagg, minne, stat8, oppna } from './mobil.js';
export function gladStund(varfor, speldagar) {
  const b = minne.las('betyg', {}); b.n = (b.n || 0) + 1;
  const P = tillagg('InAppReview') || window.__betygProv, dags = P && (speldagar >= 3 || b.n >= 3) && (!b.sist || Date.now() - b.sist > 120 * 864e5);
  if (dags) { b.sist = Date.now(); b.varfor = varfor; stat8('betyg', 'visad'); setTimeout(() => { try { P.requestReview()?.catch?.(() => {}); } catch { /* visas en annan gång */ } }, 1600); }
  minne.spara('betyg', b); return !!dags;
}
export const satteBetyg = () => { stat8('betyg', 'knapp'); oppna(`https://apps.apple.com/app/id${APP_STORE_ID}?action=write-review`); };
