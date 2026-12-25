// Lacker och vimplar med rörligt mönster. Varje yta bär sitt läge (monf), och färgen räknas ut på grafikkortet, så att de kantiga ytorna är kvar.
import { T, MATT, DUBBEL } from './form.js';
export const RORLIG = { barber: 1, ocean: 2, rainbow: 3, lava: 4, galaxy: 5, fireflies: 6, heartbeat: 7, disco: 8, frost: 9, flow: 10, flame: 11, stars: 12, polar: 13 };
const klocka = { value: 0 }; export const vrid = (dt) => { klocka.value = (klocka.value + dt) % 3600; };
const KOD = `
float hsh(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
vec3 hex(float r, float g, float b) { return pow(vec3(r, g, b) / 255.0, vec3(2.2)); }
vec3 rgbage(float h) { return 0.12 + 0.88 * pow(clamp(abs(fract(h + vec3(0.0, 0.667, 0.333)) * 6.0 - 3.0) - 1.0, 0.0, 1.0), vec3(1.5)); }
vec3 monster(vec4 m, float t) {
  float x = m.x, u = m.y, r = m.z; int s = int(m.w + 0.5);
  if (s == 1) return fract((x + u * 0.9) * 0.62 - t * 0.35) < 0.5 ? hex(217., 83., 59.) : hex(255., 246., 228.);
  if (s == 2) { float v = sin(x * 2.2 + t * 2.0) * 0.28 + sin(x * 4.1 - t * 1.3) * 0.14; float d = u - v; return d > 0.62 ? hex(246., 239., 220.) : d > 0.3 ? hex(143., 220., 240.) : d > -0.15 ? hex(63., 147., 190.) : hex(34., 84., 134.); }
  if (s == 3) return mix(rgbage(x * 0.17 + u * 0.08 - t * 0.12), vec3(1.0), 0.14);
  if (s == 4) { float g = sin(x * 3.1 + r * 5.0 + t * 0.9) + sin(u * 4.0 - t * 0.7 + r * 3.0); return mix(hex(52., 40., 48.), mix(hex(226., 86., 40.), hex(255., 214., 110.), smoothstep(1.0, 1.8, g)), smoothstep(0.35, 0.95, g)); }
  if (s == 5) { vec3 c = mix(hex(30., 28., 72.), hex(122., 74., 160.), smoothstep(-0.6, 1.4, sin(x * 1.3 + u * 2.0 - t * 0.4))); return mix(c, hex(255., 244., 214.), step(0.8, r) * (0.35 + 0.65 * sin(t * 2.4 + r * 90.0) * sin(t * 2.4 + r * 90.0))); }
  if (s == 6) { float b = sin(t * 1.6 + r * 60.0); return mix(mix(hex(38., 66., 58.), hex(56., 92., 70.), step(0.5, fract(r * 7.0))), hex(236., 255., 150.), step(0.7, r) * smoothstep(0.2, 1.0, b)); }
  if (s == 7) { float p = fract(t * 0.8), d = abs((2.4 - x) * 0.18 - p); return mix(hex(176., 44., 58.), hex(255., 190., 190.), smoothstep(0.13, 0.0, d)); }
  if (s == 8) return mix(rgbage(floor(hsh(vec2(r, floor(t * 1.5 + r * 5.0))) * 7.0) / 7.0), vec3(1.0), 0.28);
  if (s == 9) { float g = fract((x * 0.5 + u * 0.35) - t * 0.22 + r * 0.12); return mix(mix(hex(150., 205., 232.), hex(214., 236., 246.), r), vec3(1.0), smoothstep(0.82, 0.97, g)); }
  if (s == 10) { float q = floor(fract((x * 0.55 + u * 0.12) - t * 0.4) * 3.0); return q < 0.5 ? hex(95., 168., 160.) : q < 1.5 ? hex(255., 246., 228.) : hex(242., 182., 50.); }
  if (s == 11) { float g = x * 0.42 + sin(u * 5.0 + t * 5.0) * 0.16 + sin(u * 9.0 - t * 7.0) * 0.08; return g < 0.35 ? hex(255., 224., 138.) : g < 0.65 ? hex(255., 160., 60.) : g < 0.95 ? hex(226., 86., 40.) : hex(150., 44., 40.); }
  if (s == 12) return mix(hex(38., 46., 92.), hex(255., 236., 170.), step(0.66, r) * smoothstep(-0.2, 0.9, sin(t * 2.6 + r * 70.0)));
  float n = sin(x * 2.2 + t * 1.1) * 0.35 + sin(x * 4.3 - t * 0.8) * 0.15; return mix(hex(27., 36., 82.), mix(hex(92., 232., 176.), hex(170., 120., 230.), clamp(u * 0.5 + 0.5, 0.0, 1.0)), smoothstep(0.55, 0.0, abs(u - n)));
}
`;
function levande(mat) {
  const m = mat.clone(); m.customProgramCacheKey = () => 'rorlig';
  m.onBeforeCompile = (s) => {
    s.uniforms.uKl = klocka; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 monf; varying vec4 vMonf;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvMonf = monf;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uKl; varying vec4 vMonf;\n' + KOD).replace('#include <color_fragment>', '#include <color_fragment>\nif (vMonf.w > 0.5) diffuseColor.rgb *= monster(vMonf, uKl);');
  }; return m;
}
const DUB = levande(DUBBEL), MAT = levande(MATT);
// varje yta som formen ritar i fn får mönstret: läge x, höjd u (-1 till 1) och ett eget slumptal
export function monstra(f, sort, lage, fn) {
  const M = f.monf ||= [], yta = f.yta; let n = 7;
  f.yta = function (farg, ...h) { const a = f.p.length / 3; yta.call(f, '#ffffff', ...h); const q = lage(h); n = (n * 16807 + 11) % 2147483647; const r = (n % 1000) / 1000; for (let i = a; i < f.p.length / 3; i++) M[i] = [q[0], q[1], r, RORLIG[sort]]; return f; };
  fn(f); delete f.yta; return f;
}
export function delRorlig(f, dubbel) { const m = f.del(dubbel ? DUB : MAT), n = f.p.length / 3, A = new Float32Array(n * 4); for (const i in f.monf) A.set(f.monf[i], i * 4); m.geometry.setAttribute('monf', new T.BufferAttribute(A, 4)); return m; }
