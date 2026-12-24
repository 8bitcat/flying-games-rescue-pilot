// Orden på skärmen. {0} byts mot ett värde, {0#dag|dagar} väljer böjning efter talet (polska har tre former).
import { minne, FRAGA } from './mobil.js';
export const SPRAK = { en: 'English', sv: 'Svenska', de: 'Deutsch', fr: 'Français', es: 'Español', it: 'Italiano', pt: 'Português', nl: 'Nederlands', da: 'Dansk', nb: 'Norsk', fi: 'Suomi', pl: 'Polski', tr: 'Türkçe', id: 'Bahasa Indonesia', ms: 'Bahasa Melayu' };
const valj = () => { for (const l of [FRAGA.get('sprak'), minne.las('sprak'), ...(navigator.languages || [navigator.language])]) { const k = String(l || '').toLowerCase().slice(0, 2), q = k === 'no' || k === 'nn' ? 'nb' : k; if (SPRAK[q]) return q; } return 'en'; };
export let SPR = valj(); let ord = {}, reserv = {}, form = new Intl.PluralRules(SPR);
export async function laddaText(l = SPR) { SPR = l; form = new Intl.PluralRules(l); reserv = (await import('./sprak/en.js')).default; ord = l === 'en' ? reserv : (await import(`./sprak/${l}.js`)).default; document.documentElement.lang = l; }
export const tal = (n) => { n = Math.round(n); if (n >= 1e6) return `${(n / 1e6).toLocaleString(SPR, { maximumFractionDigits: n < 1e7 ? 2 : 1 })}M`; if (n >= 1e5) return `${Math.floor(n / 1e3)}k`; return n.toLocaleString(SPR).replace(/\s/g, '\u00a0'); };
export function t(k, ...v) {
  const rad = ord[k] ?? reserv[k]; if (rad == null) { console.warn('text saknas:', k); return k; }
  return rad.replace(/\{(\d)(?:#([^}]*))?\}/g, (_, i, f) => { const x = v[i]; if (f == null) return typeof x === 'number' ? tal(x) : x ?? ''; const l = f.split('|'), r = form.select(+x), n = l.length === 3 ? { one: 0, few: 1 }[r] ?? 2 : r === 'one' ? 0 : l.length - 1; return l[n]; });
}
export const finns = (k) => (ord[k] ?? reserv[k]) != null;
// 65 → 1 min 5 s, kort form för knappar och nedräkningar
export function tid(sek) { sek = Math.max(0, Math.ceil(sek)); const h = Math.floor(sek / 3600), m = Math.floor((sek % 3600) / 60), s = sek % 60; return h >= 48 ? t('tid.d', Math.ceil(h / 24)) : h ? (m ? t('tid.hm', h, m) : t('tid.h', h)) : m ? (s && m < 10 ? t('tid.ms', m, s) : t('tid.m', m)) : t('tid.s', s); }
