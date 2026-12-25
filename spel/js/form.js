// Papperssaxen: bygger fasetterade former av trianglar med en färg per yta. Allt i spelet klipps till här.
import * as T from '../vendor/three.module.js';
export { T };
const farger = new Map();
export const rgb = (h) => { let c = farger.get(h); if (!c) { c = new T.Color(h); farger.set(h, c); } return c; };
export const blanda = (a, b, t) => '#' + new T.Color(a).lerp(new T.Color(b), t).getHexString();
export const TAU = Math.PI * 2;
const v = new T.Vector3(), A = new T.Vector3(), B = new T.Vector3(), C = new T.Vector3();
let brus = 1; const skiftning = () => { brus = (brus * 16807) % 2147483647; return brus / 2147483647 - 0.5; };

// Materialen delas av alla: ett matt, ett dubbelsidigt, ett glas och ett som lyser av sig själv
export const MATT = new T.MeshLambertMaterial({ vertexColors: true });
export const DUBBEL = new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide });
export const GLAS = new T.MeshLambertMaterial({ color: '#bfe3ea', transparent: true, opacity: 0.38, side: T.DoubleSide, depthWrite: false });
export const LJUS = new T.MeshBasicMaterial({ vertexColors: true });

export class Form {
  constructor(lek = 0.05) { this.p = []; this.c = []; this.m = new T.Matrix4(); this.lek = lek; this.ton = null; }
  // markskugga: allt som ritas i fn mörknar mjukt ner mot y0 (s = hur mycket, h = hur högt upp)
  mark(y0, h, s, fn) { const forr = this.ton, y = v.set(0, y0, 0).applyMatrix4(this.m).y; this.ton = (q) => (1 - s * (1 - Math.max(0, Math.min(1, (q[1] - y) / h)))) * (forr ? forr(q) : 1); fn(this); this.ton = forr; return this; }
  // allt som ritas i fn hamnar flyttat, vridet och skalat
  vid(x, y, z, fn, rx = 0, ry = 0, rz = 0, s = 1) {
    const forr = this.m; this.m = forr.clone().multiply(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), typeof s === 'number' ? new T.Vector3(s, s, s) : new T.Vector3(...s)));
    fn(this); this.m = forr; return this;
  }
  yta(farg, ...h) {
    if (farg === null) return this;                                   // månghörning med hörnen moturs
    const k = rgb(farg), l = 1 + skiftning() * this.lek, r = k.r * l, g = k.g * l, b = k.b * l;
    const q = h.map((a) => v.set(a[0], a[1], a[2]).applyMatrix4(this.m).toArray());
    if (this.ton) { const t = q.map(this.ton); for (let i = 1; i < q.length - 1; i++) { this.p.push(...q[0], ...q[i], ...q[i + 1]); for (const n of [0, i, i + 1]) this.c.push(r * t[n], g * t[n], b * t[n]); } return this; }
    for (let i = 1; i < q.length - 1; i++) { this.p.push(...q[0], ...q[i], ...q[i + 1]); this.c.push(r, g, b, r, g, b, r, g, b); }
    return this;
  }
  // låda med mittpunkt i x,z och botten i y. smal = hur mycket toppen drar ihop sig
  lada(x, y, z, b, h, d, farg, smal = 1, tak = farg) {
    const B2 = b / 2, D = d / 2, s = smal, n = [[-B2, 0, D], [B2, 0, D], [B2, 0, -D], [-B2, 0, -D]].map((q) => [q[0] + x, y, q[2] + z]), u = [[-B2, h, D], [B2, h, D], [B2, h, -D], [-B2, h, -D]].map((q) => [q[0] * s + x, y + h, q[2] * s + z]);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; this.yta(farg, n[i], n[j], u[j], u[i]); }
    return this.yta(tak, u[0], u[1], u[2], u[3]).yta(farg, n[3], n[2], n[1], n[0]);
  }
  // rör, kon eller tunna längs y. r1 nere, r2 uppe
  ror(x, y, z, r1, r2, h, n, farg, tak = farg, vrid = 0) {
    const P = (r, i, yy) => [x + Math.cos(vrid + i / n * TAU) * r, yy, z - Math.sin(vrid + i / n * TAU) * r];
    for (let i = 0; i < n; i++) { const a = P(r1, i, y), b = P(r1, i + 1, y), c = P(r2, i + 1, y + h), d = P(r2, i, y + h); if (r2 < 0.001) this.yta(farg, a, b, c); else if (r1 < 0.001) this.yta(farg, a, c, d); else this.yta(farg, a, b, c, d); }
    const ring = (r, yy) => Array.from({ length: n }, (_, i) => P(r, i, yy));
    if (r2 > 0.001) this.yta(tak, ...ring(r2, y + h)); if (r1 > 0.001) this.yta(farg, ...ring(r1, y).reverse());
    return this;
  }
  // kantig boll. farg får vara en funktion av riktningen
  boll(x, y, z, rx, ry, rz, farg, n = 8, ringar = 5) {
    const P = (i, j) => { const f = j / ringar * Math.PI, u = i / n * TAU + (j % 2 ? Math.PI / n : 0), s = Math.sin(f); return [x + Math.cos(u) * s * rx, y + Math.cos(f) * ry, z - Math.sin(u) * s * rz]; }, F = (h) => (typeof farg === 'function' ? farg(h.reduce((s, q) => s + (q[0] - x) / rx, 0) / h.length, h.reduce((s, q) => s + (q[1] - y) / ry, 0) / h.length, h.reduce((s, q) => s + (q[2] - z) / rz, 0) / h.length) : farg);
    for (let j = 0; j < ringar; j++) for (let i = 0; i < n; i++) {
      const o = j % 2 ? 0 : 1, a = P(i, j), b = P(i + 1, j);
      if (j === 0) { const e = P(i, 1), g = P(i + 1, 1); this.yta(F([a, e, g]), a, e, g); } else if (j === ringar - 1) { const e = P(0, ringar); this.yta(F([a, e, b]), a, e, b); } else if (o) { const e = P(i, j + 1), g = P(i - 1, j + 1); this.yta(F([a, g, e]), a, g, e); this.yta(F([a, e, b]), a, e, b); } else { const e = P(i, j + 1), g = P(i + 1, j + 1); this.yta(F([a, e, g]), a, e, g); this.yta(F([a, g, b]), a, g, b); }
    }
    return this;
  }
  // skrov längs x: snitt [x, ymitt, ry, rz] och färg(x, u, i, j) där u är vinkeln (0 = mot kameran, .25 = uppåt)
  skrov(snitt, n, farg) {
    const P = (q, j) => { const u = j / n * TAU, c = Math.cos(u), s = Math.sin(u); return [q[0], q[1] + Math.sign(s) * Math.abs(s) ** 0.85 * q[2], Math.sign(c) * Math.abs(c) ** 0.85 * q[3]]; };
    for (let i = 0; i < snitt.length - 1; i++) for (let j = 0; j < n; j++) {
      const a = snitt[i], b = snitt[i + 1], h = [P(a, j), P(b, j), P(b, j + 1), P(a, j + 1)], f = farg((a[0] + b[0]) / 2, (j + 0.5) / n, i, j); if (f) (a[0] < b[0] ? this.yta(f, ...h) : this.yta(f, ...h.reverse()));
    }
    const andar = (q, om) => { const l = Array.from({ length: n }, (_, j) => P(q, j)); const c = farg(q[0], 0.9, 0, 0); if (c) this.yta(c, ...(om ? l.reverse() : l)); };
    const [f, s] = [snitt[0], snitt.at(-1)], okar = f[0] < s[0]; andar(f, !okar); andar(s, okar); return this;
  }
  // platt figur (punkter i xy) med tjocklek d i z
  skiva(pts, d, farg, kant = farg) {
    if (pts.reduce((s, p, i) => { const q = pts[(i + 1) % pts.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0) < 0) pts = pts.slice().reverse();
    const f = pts.map((p) => [p[0], p[1], d / 2]), b = pts.map((p) => [p[0], p[1], -d / 2]);
    this.yta(farg, ...f); this.yta(farg, ...b.slice().reverse());
    for (let i = 0; i < pts.length; i++) { const j = (i + 1) % pts.length; this.yta(kant, b[i], b[j], f[j], f[i]); }
    return this;
  }
  tom() { return !this.p.length; }
  klipp() {
    const g = new T.BufferGeometry(), P = new Float32Array(this.p), N = new Float32Array(P.length);
    for (let i = 0; i < P.length; i += 9) { A.fromArray(P, i); B.fromArray(P, i + 3); C.fromArray(P, i + 6); B.sub(A); C.sub(A); B.cross(C).normalize(); for (let k = 0; k < 3; k++) B.toArray(N, i + k * 3); }
    g.setAttribute('position', new T.BufferAttribute(P, 3)); g.setAttribute('normal', new T.BufferAttribute(N, 3)); g.setAttribute('color', new T.BufferAttribute(new Float32Array(this.c), 3)); return g;
  }
  del(mat = MATT, skugga = true) { const m = new T.Mesh(this.klipp(), mat); m.castShadow = skugga; m.receiveShadow = skugga; return m; }
}
export const rita = (fn, mat, skugga) => { const f = new Form(); fn(f); return f.del(mat, skugga); };
export const led = (x, y, z, ...barn) => { const g = new T.Group(); g.position.set(x, y, z); barn.forEach((b) => b && g.add(b)); return g; };
export const slang = (o) => o.traverse((q) => { q.geometry?.dispose(); });
