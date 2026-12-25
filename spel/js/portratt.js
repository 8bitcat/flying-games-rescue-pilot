// Fotoboxen: riktiga modeller som små bilder i menyerna. f: = någon, h: = helikopter, b: = hus, l: = lack, m: = hjälm, v: = vimpel
import { T, rita, slang, led } from './form.js';
import { helikopter, hjalm, svansen } from './hangar.js';
import { varelse, ror, ansikte } from './levande.js';
import { hus } from './bygd.js';
import { vimpeln } from './hemma.js';
const klara = new Map(), vantar = new Map(), S = 240; let duk = null, kam, scen, igang = false;
function box() {
  duk = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); duk.setPixelRatio(1); duk.setSize(S, S); duk.setClearColor(0, 0); scen = new T.Scene(); scen.add(new T.HemisphereLight('#fff3df', '#8a86a8', 2)); const l = new T.DirectionalLight('#ffe6b8', 2.5); l.position.set(-5, 8, 9); scen.add(l); const k2 = new T.DirectionalLight('#a8c4ff', 0.9); k2.position.set(7, 4, -6); scen.add(k2); kam = new T.PerspectiveCamera(24, 1, 0.1, 200);
}
function modell(k) {
  const [sort, a, b, c] = k.split(':');
  if (sort === 'f') { const g = varelse(a); g.userData.fas = 0.4; ror(g, 'sta', 0.3); g.rotation.y = a === 'patient' ? -0.5 : 0.42; return [g, /^(goat|goldgoat|reindeer|snowfox|sheep|cow|fox|bearcub|husky|otterpup|iguana|turtle|seal|patient)$/.test(a) ? 1.12 : 1.02, a !== 'patient' && !/goat|sheep|cow|fox|deer|bear|husky|otter|iguana|turtle|seal|owl|duck|penguin|puffin/.test(a) ? 0.62 : 0]; }
  if (sort === 'h') { const g = helikopter(a, { lack: b || 'sunny', hjalmar: c || 'orange' }); g.userData.snurra(1, 0.02); g.rotation.set(0.16, -0.62, 0); return [g, 1.55, 0]; }
  if (sort === 'b') { const g = hus(a, Math.max(1, +b || 1)); g.rotation.set(0.24, 0.42, 0); return [g, 1.02, 0]; }
  if (sort === 'l') { const g = helikopter('bumble', { lack: a }); g.userData.snurra(1, 0.02); g.rotation.set(0.16, -0.62, 0); return [g, 1.55, 0]; }
  if (sort === 'm') { const g = led(0, 0, 0, rita((f) => { ansikte(f, '#f0bd92'); hjalm(f, 0, 0.1, -0.05, 0.51, a); })); g.rotation.y = 0.45; return [g, 1, 0]; }
  if (sort === 's') { const g = led(0, 0, 0, svansen(a)); g.rotation.y = 0.2; return [g, 1, 0]; }
  const g = led(0, 0, 0, vimpeln(a)); g.rotation.y = 0.25; return [g, 1, 0];
}
function ta(k) {
  if (!duk) box(); const [g, zoom, bust] = modell(k), bx = new T.Box3().setFromObject(g), m = bx.getCenter(new T.Vector3()), s = bx.getSize(new T.Vector3()); let r = Math.max(s.x, s.y, k[0] === 'f' ? 0.9 : 0) / 2 / zoom; if (bust) { r *= 0.62; m.y = bx.max.y - r * 0.98; }
  scen.add(g); kam.position.set(m.x, m.y + r * 0.25, m.z + r / Math.tan(12 * Math.PI / 180) + s.z / 2); kam.lookAt(m); duk.render(scen, kam); const u = duk.domElement.toDataURL('image/png'); scen.remove(g); slang(g); return u;
}
function mala() { const n = vantar.entries().next().value; if (!n) { igang = false; return; } const [k, l] = n; vantar.delete(k); let u = ''; try { u = ta(k); } catch (e) { console.warn('porträtt', k, e.message); } klara.set(k, u); l.forEach((f) => f(u)); setTimeout(mala, 0); }
export function bild(k, klar) { if (klara.has(k)) { klar(klara.get(k)); return; } if (vantar.has(k)) vantar.get(k).push(klar); else vantar.set(k, [klar]); if (!igang) { igang = true; setTimeout(mala, 0); } }
// stor bild till App Store och Game Center (tools/gcbilder.cjs)
export function storbild(k, px) { if (!duk) box(); duk.setSize(px, px); const u = ta(k); duk.setSize(S, S); return u; }
