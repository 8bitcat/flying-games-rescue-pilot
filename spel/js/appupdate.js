// Självuppdatering: version.json på webben pekar ut ett nyare paket, som hämtas tyst och används vid nästa start.
import { VERSION, WEB } from './config.js';
import { tillagg } from './mobil.js';
const tal = (v) => String(v).split('.').reduce((s, d) => s * 1000 + (+d || 0), 0);
let pagar = false;
async function kolla() {
  const U = tillagg('CapacitorUpdater'); if (!U || pagar) return; pagar = true;
  try {
    const r = await fetch(`${WEB}version.json?t=${Date.now()}`, { cache: 'no-store' }); if (!r.ok) return;
    const n = await r.json(); if (!n.zip || !/^[0-9a-f]{64}$/.test(n.sha256 || '') || tal(n.version) <= tal(VERSION)) return;
    const har = ((await U.list())?.bundles || []).find((b) => b.version === n.version && b.status !== 'error');
    const paket = har || await U.download({ url: WEB + n.zip, version: n.version, checksum: n.sha256 });
    if (paket?.id) await U.next({ id: paket.id });
  } catch (e) { console.warn('uppdatering', e?.message || e); } finally { pagar = false; }
}
export function startaUppdatering() {
  const U = tillagg('CapacitorUpdater'); if (!U) return;
  try { U.notifyAppReady(); } catch { /* äldre app */ }
  setTimeout(kolla, 3000); document.addEventListener('visibilitychange', () => { if (!document.hidden) kolla(); });
}
