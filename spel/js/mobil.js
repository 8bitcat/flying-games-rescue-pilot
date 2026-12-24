// Telefonen: tillägg i appen, mätning, minne och vibration. I en vanlig webbläsare gör funktionerna ingenting.
const skyddat = (gor, annars) => { try { const v = gor(); return v === undefined ? annars : v; } catch { return annars; } };
export const FRAGA = new URLSearchParams(skyddat(() => location.search, ''));
export const iAppen = () => skyddat(() => window.Capacitor.isNativePlatform(), false) === true;
export const tillagg = (namn) => (iAppen() ? skyddat(() => window.Capacitor.Plugins[namn], null) : null);
export const stat = (handelse, falt) => skyddat(() => { window.stats8.h(handelse, falt); });
export const stat8 = (vad, ...rest) => skyddat(() => { window.stats8[vad](...rest); });
const nyckel = (k) => `rescuepilot.${k}`;
export const minne = {
  las(k, annars = null) { const rad = skyddat(() => localStorage.getItem(nyckel(k)), null); return rad == null ? annars : skyddat(() => JSON.parse(rad), annars) ?? annars; },
  spara(k, v) { return skyddat(() => { localStorage.setItem(nyckel(k), JSON.stringify(v)); return true; }, false); },
  bort(k) { skyddat(() => localStorage.removeItem(nyckel(k))); },
};
export const oppna = (adress) => skyddat(() => { window.open(adress, '_blank'); });
export function skaka(styrka = 'LIGHT') { const h = tillagg('Haptics'); if (h) skyddat(() => { h.impact({ style: styrka }); }); else skyddat(() => navigator.vibrate(styrka === 'HEAVY' ? 25 : 8)); }
