// Köpen i App Store (StoreKit 2 genom @capgo/native-purchases). ?testkop=1 låtsas köpa i proven.
import { BUNDLE } from './config.js';
import { FRAGA, tillagg, stat8 } from './mobil.js';
// en = engångsköp (kan återställas). usd visas bara på webben; i appen står … tills App Store har svarat.
export const VAROR = {
  pilot: { usd: '$0.99', sek: 9, en: true, marken: 60 },
  crew: { usd: '$4.99', sek: 69, en: true },
  paint: { usd: '$3.99', sek: 49, en: true },
  airbase: { usd: '$19.99', sek: 249, en: true, marken: 1200 },
  pouch: { usd: '$2.99', sek: 39, marken: 150 },
  chest: { usd: '$7.99', sek: 99, marken: 500 },
};
const PRE = BUNDLE + '.', pris = {}, np = () => tillagg('NativePurchases'), prov = FRAGA.has('testkop');
let K = { ge() {}, har: () => false, bokford() {}, ager: () => false }, igang = false;
export const koppla = (o) => { K = { ...K, ...o }; };
export const prisFor = (k) => pris[k] || (np() ? '…' : VAROR[k].usd);
const belopp = (s) => { const m = String(s).replace(/[^\d.,]/g, '').match(/^(.*?)(?:[.,](\d{2}))?$/); return +(m[1].replace(/[.,]/g, '') + '.' + (m[2] || 0)); };
export const merAn = () => { const v = (x) => VAROR[x].marken / belopp(prisFor(x)); return Math.floor((v('chest') / v('pouch') - 1) * 100) || 0; };
// vad n märken motsvarar i riktiga pengar, räknat på Märkesväskan och skrivet som App Store skriver priset
export function iPengar(n) { const p = prisFor('pouch'), m = p.match(/\d[\d.,\s]*\d|\d/); if (!m) return ''; const hel = !/[.,]\d{2}$/.test(m[0]), v = belopp(p) / VAROR.pouch.marken * n; return '≈ ' + p.replace(m[0], hel ? String(Math.max(1, Math.round(v))) : Math.max(0.01, v).toFixed(2).replace('.', m[0].at(-3))); }
// vad delarna i Whole air base kostar var för sig, skrivet som App Store skriver priset
export function styckvis() { const p = prisFor('airbase'), m = p.match(/\d[\d.,\s]*\d|\d/); if (!m || ['crew', 'paint', 'chest'].some((k) => prisFor(k) === '…')) return ''; const hel = !/[.,]\d{2}$/.test(m[0]), v = belopp(prisFor('crew')) + belopp(prisFor('paint')) + belopp(prisFor('chest')) / VAROR.chest.marken * VAROR.airbase.marken; return '≈ ' + p.replace(m[0], hel ? String(Math.round(v)) : v.toFixed(2).replace('.', m[0].at(-3))); }
export const kopFinns = () => !!np() || prov;
function ta(tx) {
  const id = String(tx?.productIdentifier || ''), k = id.startsWith(PRE) ? id.slice(PRE.length) : '', nr = String(tx?.transactionId || tx?.id || '');
  if (!VAROR[k] || tx.revocationDate || (nr && K.har(nr))) return null;
  if (nr) K.bokford(nr);
  K.ge(k); return k;
}
// → ok | avbrutet | vantar | fel | webb | agt
export async function kop(k, plats) {
  const v = VAROR[k]; if (!v) return 'fel'; if (v.en && K.ager(k)) return 'agt';
  stat8('kopStart', k, plats);
  if (!np()) { if (!prov) return 'webb'; K.ge(k); stat8('kop', k, v.sek, 'SEK', plats); return 'ok'; }
  igang = true;
  try {
    const tx = await np().purchaseProduct({ productIdentifier: PRE + k, productType: 'inapp', quantity: 1, isConsumable: !v.en });
    if (!ta(tx) && !tx?.transactionId) K.ge(k);
    const p = prisFor(k); stat8('kop', k, parseFloat(p.replace(/[^\d.,]/g, '').replace(',', '.')) || v.sek, p.replace(/[\d.,\s]/g, '').slice(0, 3) || 'USD', plats);
    return 'ok';
  } catch (e) {
    const m = String(e?.message || e || '');
    if (/pending|deferred/i.test(m)) { stat8('kopVantar', k, plats); return 'vantar'; }
    if (/cancel/i.test(m)) { stat8('kopAvbrutet', k, plats, 'avbrot'); return 'avbrutet'; }
    stat8('kopFel', k, plats, m.slice(0, 80)); return 'fel';
  } finally { igang = false; }
}
// → antalet köp som kom tillbaka, eller 'webb' / 'fel'
export async function aterstall(tyst) {
  if (!np()) return prov ? 0 : 'webb';
  try {
    if (!tyst) { await np().restorePurchases(); stat8('aterstall'); }
    const svar = await np().getPurchases({ productType: 'inapp', onlyCurrentEntitlements: true });
    return (svar?.purchases || []).map(ta).filter(Boolean).length;
  } catch { return 'fel'; }
}
export function oppnaButiken(andrat) {
  const n = np(); if (!n) return;
  n.addListener?.('transactionUpdated', (tx) => { const k = ta(tx); if (k) { if (!igang) stat8('kop', k, parseFloat(prisFor(k).replace(/[^\d.,]/g, '').replace(',', '.')) || VAROR[k].sek, prisFor(k).replace(/[\d.,\s]/g, '').slice(0, 3) || 'USD', 'sent'); andrat(k); } });
  n.getProducts({ productIdentifiers: Object.keys(VAROR).map((k) => PRE + k), productType: 'inapp', vantaTills: true }).then((r) => {
    for (const p of r?.products || []) { const k = String(p.identifier || p.productIdentifier || '').slice(PRE.length); if (VAROR[k] && p.priceString) pris[k] = String(p.priceString).replace(/[\u00a0\u202f\u2009]/g, ' '); }
    andrat(null);
  }).catch(() => {});
  setTimeout(() => aterstall(true).then((n2) => { if (n2 > 0) andrat(null); }), 3000);
}
