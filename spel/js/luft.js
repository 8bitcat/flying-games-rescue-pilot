// Det man ser under en flygning. Läser Flygning och ritar: ändrar aldrig fysiken.
import { T, Form, rita, led, blanda, LJUS, MATT, slang, TAU } from './form.js';
import { helikopter, krokform, delsteg } from './hangar.js';
import { varelse, ror } from './levande.js';
import { hus, husRor } from './bygd.js';
import * as L from './landskap.js';
import { slump } from './bana.js';
const mot = (a, b, k) => a + (b - a) * Math.min(1, k), klamp = (v, a, b) => Math.max(a, Math.min(b, v)), V3 = new T.Vector3(), M4 = new T.Matrix4(), Q = new T.Quaternion(), S3 = new T.Vector3(), F = new T.Color();

// Damm, gnistor, vatten och konfetti: en enda form som ritas många gånger
export class Smul {
  constructor(scen, max = 170) { this.max = max; this.l = []; this.m = new T.InstancedMesh(rita((f) => { f.lek = 0; f.boll(0, 0, 0, 1, 1, 1, '#ffffff', 5, 3); }).geometry, new T.MeshLambertMaterial({ emissive: '#ffffff', emissiveIntensity: 0.12 }), max); this.m.frustumCulled = false; this.m.count = 0; scen.add(this.m); }
  ny(x, y, z, vx, vy, vz, liv, s, farg, o = {}) { if (this.l.length >= this.max) this.l.shift(); this.l.push({ x, y, z, vx, vy, vz, liv, t: 0, s, farg, g: 0, vax: 0, platt: 1, ...o }); }
  skur(n, x, y, z, fart, farger, o = {}) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, b = Math.random(); this.ny(x, y, z, Math.cos(a) * fart * b, (o.upp ?? 1) * fart * (0.4 + Math.random() * 0.8), Math.sin(a) * fart * b * 0.7, (o.liv || 0.8) * (0.7 + Math.random() * 0.6), (o.s || 0.22) * (0.6 + Math.random() * 0.8), farger[i % farger.length], o); } }
  steg(dt) {
    this.l = this.l.filter((p) => (p.t += dt) < p.liv); this.m.count = this.l.length;
    this.l.forEach((p, i) => { p.vy -= p.g * dt; const br = Math.exp(-(p.broms || 0) * dt); p.vx *= br; p.vy *= br; p.vz *= br; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.golv != null && p.y < p.golv) { p.y = p.golv; p.vy *= -0.3; p.vx *= 0.6; } const q = p.t / p.liv, s = p.s * (1 + p.vax * q) * Math.min(1, (1 - q) * 3) * Math.min(1, p.t * 14 + 0.3); Q.setFromEuler(new T.Euler(p.t * 4 + i, p.t * 5, i)); M4.compose(V3.set(p.x, p.y, p.z), Q, S3.set(s, s * p.platt, s)); this.m.setMatrixAt(i, M4); this.m.setColorAt(i, F.set(p.farg)); });
    this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true;
  }
}
const konfetti = ['#d9533b', '#f2b632', '#5fa8a0', '#fbe9cb', '#e98aa0'];

export class Luftvy {
  // u = { heli, lack, hjalm, krok, vimpel, hus: {kitchen: 3 …}, folk: [..] }
  constructor(flygning, u) {
    this.f = flygning; this.u = u; const b = flygning.b, H = this.H = L.stamning({ omr: b.omr, natt: b.natt, dimma: b.dimma, storm: b.storm != null });
    const s = this.scen = new T.Scene(); s.background = L.himmel(H); this.kam = new T.PerspectiveCamera(36, 0.5, 1, 420); this.t = 0; this.fart = 0; this.rikt = 1; this.vand = 0; this.visaS = 1; this.skak = 0; this.V = 52; this.lyssna = {};
    this.dimma = s.fog = new T.Fog(H.c, 90, 320); this.ljus = L.belys(s, H, 30);
    s.add(L.terrang(b), L.fjarran(b, H)); if (b.handelse) { this.sken = L.norrsken(b); s.add(this.sken); } this.sol = L.solen(b, H); s.add(this.sol); this.moln = L.moln(b, H); s.add(this.moln);
    const hav = b.omr === 'coast' || (b.omr === 'lake' && b.typ === 'boat'), LA = L.LAND[b.omr], vf = blanda(LA.v, H.a, H.natt ? 0.55 : 0.12); this.vatten = [];
    if (hav) this.vatten.push(L.vatten(b, b.fran - 60, b.till + 60, 42, -88, vf)); else if (b.sjo) this.vatten.push(L.vatten(b, b.sjo.x - b.sjo.r - 3, b.sjo.x + b.sjo.r + 3, 42, -40, vf)); this.vatten.forEach((v) => s.add(v));
    this.smul = new Smul(s); this.basen(); this.malen(); this.faror(); this.vadret();
    this.helin = helikopter(u.heli, { lack: u.lack, hjalmar: u.hjalm, krok: u.krok, niva: u.niva, svans: u.svans }); this.kropp = led(0, 0, 0, this.helin); s.add(this.kropp); this.vajern();
    if (H.natt) { this.lampa = new T.PointLight('#ffe2a0', 260, 34, 1.6); s.add(this.lampa); const k = new T.Mesh(new T.ConeGeometry(5.5, 17, 14, 1, true).translate(0, -8.5, 0), new T.MeshBasicMaterial({ color: '#ffe9ae', transparent: true, opacity: 0.1, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })); this.stral = led(1.4, -0.6, 0, k); this.kropp.add(this.stral); }
    const mal = flygning.malNu(); this.kx = flygning.x + Math.sign(mal.x || 1) * 2.5; this.ky = 9; this.yaw = 0.3 * Math.sign(mal.x || 1); this.passagerare = []; this.kamera(1, true);
  }
  basen() {
    const s = this.scen, p = L.plattan(); p.position.y = 0; s.add(p); this.husen = []; const strut = this.strut = L.strut(); strut.position.set(-8.6, 0, -4.5); s.add(strut);
    const l = Object.entries(this.u.hus || {}).filter(([, n]) => n > 0).slice(-8), plats = [[-13.5, -10], [12.5, -10], [-7, -14], [6, -14], [0, -17], [-19, -14], [18.5, -14.5], [-13, -20]];
    l.forEach(([k, n], i) => { const h = hus(k, n); h.position.set(plats[i][0], 0.02, plats[i][1]); h.rotation.y = -plats[i][0] * 0.02; s.add(h); this.husen.push(h); });
    if (!l.length) { const h = L.lada3(); h.position.set(-6, 0, -9); s.add(h); }
    this.folk = (this.u.folk || ['juniper']).slice(0, 3).map((k, i) => { const g = varelse(k); g.position.set([-6.6, 6.8, -4.4][i], 0.1, [-3.4, -4, -7][i]); g.rotation.y = [0.7, -0.7, 0.3][i]; s.add(g); return g; });
  }
  malen() {
    const { b } = this.f, s = this.scen; this.mal = [];
    const alla = [...b.mal, ...(b.get ? [b.get] : [])];
    alla.forEach((m, i) => {
      const g = new T.Group(), o = { m, g, sort: 'levande' };
      if (m.vem === 'crate') { g.add(L.lada3()); o.sort = 'lada'; } else if (m.vem === 'flag') { g.add(L.lager()); const p = o.v = varelse(['hiker', 'scout', 'climber', 'photographer'][i % 4]); p.position.set(3, 0, 0.6); p.rotation.y = -0.4; g.add(p); const t = o.tagen = L.paket3(); t.userData.skarm.visible = false; t.visible = false; t.position.set(0, 0.4, 0); g.add(t); o.sort = 'lager'; }
      else if (m.vem === 'fire') { o.sort = 'eld'; o.lagor = [0, 1, 2, 3].map((n) => { const q = rita((f) => f.ror(0, 0, 0, 0.85 - n * 0.12, 0.02, 2.6 - n * 0.35, 6, ['#ff7a34', '#ffb347', '#ff9440', '#ffe08a'][n]), LJUS, false); q.position.set([-0.7, 0.55, 0, 0.1][n], 0, [0, 0.2, -0.5, 0.6][n]); g.add(q); return q; }); g.add(rita((f) => { for (let n = 0; n < 5; n++) f.vid(0, 0.15, 0, () => f.lada(0.7, 0, 0, 1.6, 0.26, 0.26, '#4a3a38'), 0, n * 1.26, 0.25); })); }
      else if (m.vem === 'ring') { g.add(L.ring3()); o.sort = 'ring'; } else { const v = o.v = varelse(m.vem); v.rotation.y = -0.35; g.add(v); if (m.bat) { v.position.y = 0.45; const q = o.bat = L.bat(i); s.add(q); } else if (!m.gomd && m.vem !== 'patient') g.add(rita((f) => f.vid(-1.6, 0, -0.6, () => f.lada(0, 0, 0, 0.08, 1.9, 0.08, '#b98252').skiva([[0.04, 1.2], [1.05, 1.5], [0.04, 1.85]], 0.04, '#d9533b')))); }
      s.add(g); this.mal.push(o);
    });
    if (b.plats) { this.plats = L.plats3(); this.plats.position.set(b.plats.x, b.plats.y, 0); s.add(this.plats); }
    // ringen runt den man ska fästa kroken i
    this.sikte = new T.Mesh(new T.TorusGeometry(1, 0.07, 4, 24), new T.MeshBasicMaterial({ color: '#fff6e2', transparent: true, opacity: 0.85, depthTest: false })); this.sikte.renderOrder = 5; s.add(this.sikte);
    this.punkt = new T.Mesh(new T.RingGeometry(0.55, 0.8, 16).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#fff6e2', transparent: true, opacity: 0.6, depthWrite: false, depthTest: false })); this.punkt.renderOrder = 4; s.add(this.punkt);
    this.lod = new T.Mesh(new T.PlaneGeometry(0.09, 1).translate(0, -0.5, 0), new T.MeshBasicMaterial({ color: '#fff6e2', transparent: true, opacity: 0.28, depthWrite: false })); s.add(this.lod);
  }
  faror() {
    this.far = this.f.b.faror.map((d) => { const g = new T.Group(); let barn = []; if (d.typ === 'birds' || d.typ === 'gulls') { barn = Array.from({ length: 5 }, (_, i) => { const q = L.fagel(d.typ); q.position.set([0, -1.5, -1.4, -2.7, 1][i], [0, 0.8, -0.8, 0.3, 1.2][i], [0, 0.7, -0.6, 0.2, -0.9][i]); g.add(q); return q; }); } else if (d.typ === 'balloon') g.add(L.ballong()); else if (d.typ === 'snow') { g.add(L.snoblock()); const sk = this.ring(2.6, '#4a6a9a'); sk.position.set(d.x, d.y + 0.12, 0); this.scen.add(sk); g.userData.sk = sk; } else { const p = L.pust(); p.position.set(d.x, d.y, 0); this.scen.add(p); } this.scen.add(g); return { d, g, barn }; });
  }
  ring(r, c) { const m = new T.Mesh(new T.CircleGeometry(r, 14).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.35, depthWrite: false })); return m; }
  vadret() {
    const { b } = this.f, H = this.H, n = b.storm != null ? 420 : b.handelse ? 340 : b.omr === 'glacier' ? 170 : 0;
    if (n) { const P = new Float32Array(n * (b.storm != null ? 6 : 3)), R = slump(b.fro); this.dropp = Array.from({ length: n }, () => [R() * 60 - 30, R() * 80 - 40, R() * 34 - 14, 0.6 + R()]); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(P, 3)); this.nederbord = b.storm != null ? new T.LineSegments(g, new T.LineBasicMaterial({ color: '#dfe8f4', transparent: true, opacity: 0.45, fog: false })) : new T.Points(g, new T.PointsMaterial({ color: '#ffffff', size: 0.34, fog: false })); this.nederbord.frustumCulled = false; this.scen.add(this.nederbord); }
    if (Math.abs(b.vind || 0) > 0.5) { this.strak = Array.from({ length: 9 }, (_, i) => { const m = new T.Mesh(new T.PlaneGeometry(3.6 + (i % 3) * 1.6, 0.09), new T.MeshBasicMaterial({ color: '#fffaf0', transparent: true, opacity: 0, depthWrite: false, fog: false })); m.userData = { x: Math.random() * 50 - 25, y: Math.random() * 44 - 20, z: Math.random() * 10 - 6 }; this.scen.add(m); return m; }); }
    if (b.dimma) { this.slojor = Array.from({ length: 7 }, (_, i) => { const m = new T.Mesh(new T.IcosahedronGeometry(6 + (i % 3) * 2, 1).scale(1.8, 0.55, 0.6), new T.MeshBasicMaterial({ color: H.c, transparent: true, opacity: 0.2, depthWrite: false, fog: false })); m.position.set(b.fran + (i + 0.5) * (b.till - b.fran) / 7, 12 + (i * 5) % 16, 7); this.scen.add(m); return m; }); }
  }
  vajern() {
    const guld = this.u.krok === 'gold'; this.vajer = rita((f) => { f.lek = 0; f.lada(0, -1, 0, 0.09, 1, 0.09, guld ? '#d9a834' : '#3a3440'); }, MATT); this.kroken = new T.Group();
    this.kroken.add(rita((f) => krokform(f, delsteg(this.u.niva?.hook), guld))); this.sele = rita((f) => { for (let i = 0; i < 9; i++) f.vid(0, -1, 0, () => f.lada(0, 0.42, 0, 0.36, 0.12, 0.2, '#e2703a'), 0, 0, i / 9 * TAU); }); this.kroken.add(this.sele);
    if (this.f.b.typ === 'water') { this.sele.visible = false; this.hink = rita((f) => f.ror(0, -1.9, 0, 0.75, 1.1, 1.3, 9, '#d9533b', '#8f3227').lada(0, -0.7, 0, 0.06, 0.6, 1.9, '#3a3440')); this.vyta = rita((f) => f.ror(0, 0, 0, 1, 1, 0.06, 9, '#6fd0e8')); this.kroken.add(this.hink, this.vyta); }
    this.scen.add(this.vajer, this.kroken); this.dropp3 = [];
  }
  // händelserna från flygningen: allt som pustar, stänker och glittrar
  hand(n, d) {
    const f = this.f, p = this.smul, k = f.krok;
    if (n === 'lyft') p.skur(14, f.x, f.markY(f.x) + 0.2, 0.5, 7, [this.dammfarg()], { upp: 0.25, s: 0.5, vax: 1.6, broms: 2 });
    if (n === 'fast') { p.skur(12, k.x, k.y, 0.6, 5, ['#fff2b8', '#f2b632'], { g: 8 }); this.pop = 1; }
    if (n === 'ombord') { p.skur(12, f.x, f.y - 0.5, 1.4, 4, ['#fff2b8', '#e98aa0', '#fbe9cb'], { liv: 0.7 }); this.passagerare.push(d); this.dorren(); this.studs = 1; }
    if (n === 'slapp' || n === 'plask') { const x = d.x, y = d.y; if (!d.skarm) p.skur(n === 'plask' ? 7 : 12, x, y + 0.2, 0.4, 6, ['#8fdcf0', '#e6f7fb'], { g: 16, s: 0.26 }); else p.skur(8, x, y + 0.2, 0.5, 4, [this.dammfarg()], { upp: 0.4, vax: 1.5, s: 0.4 }); }
    if (n === 'slackt') { p.skur(22, d.x, d.y + 1, 0.5, 5, ['#f3efe8', '#d8d6d6'], { upp: 1.4, vax: 2, s: 0.55, liv: 1.5, broms: 1.5 }); } if (n === 'full') p.skur(10, k.x, 0.2, 0.6, 5, ['#8fdcf0', '#e6f7fb'], { g: 14 });
    if (n === 'levererat' || n === 'lada') p.skur(20, d.x, d.y + 1.2, 0.8, 8, konfetti, { g: 10, s: 0.2, liv: 1.1 }); if (n === 'ring') { p.skur(22, d.x, d.y, 0.4, 9, ['#fff2b8', '#f2b632', '#ffffff'], { g: 5, s: 0.22 }); const o = this.mal.find((q) => q.m === d); if (o) o.pop = 1; }
    if (n === 'stot') { this.skak = 1; this.blink = 0.9; const c = d.vad === 'trad' ? ['#5f8a5a', '#8db866', '#d99a3c'] : d.vad === 'birds' || d.vad === 'gulls' ? ['#fffaf0', '#c9ccd4'] : d.vad === 'snow' ? ['#ffffff', '#d5e6f4'] : [this.dammfarg(), '#c9b8a0']; p.skur(18, f.x, f.y - 1, 0.8, 8, c, { g: 9, s: 0.32, liv: 1 }); }
    if (n === 'land') { p.skur(d.mjuk ? 10 : 20, f.x, 0.3, 0.6, d.mjuk ? 5 : 9, [this.dammfarg()], { upp: 0.22, s: 0.5, vax: 1.6, broms: 2 }); this.studs = d.mjuk ? 0.6 : 1.6; }
    if (n === 'klar') this.slutet(d);
  }
  dammfarg() { return { meadows: '#d8c9a4', forest: '#c8b48c', lake: '#d8c9a4', glacier: '#ffffff', volcano: '#a89088', coast: '#e6d9bc' }[this.f.b.omr]; }
  dorren() { (this.huvuden || []).forEach((g) => { this.helin.remove(g); slang(g); }); this.huvuden = this.passagerare.slice(-this.helin.userData.platser.length).map((m, i) => { const g = varelse(m.vem === 'patient' ? 'hiker' : m.vem), P = this.helin.userData.platser[i]; g.scale.multiplyScalar(0.46); g.position.set(P[0], P[1] - 0.12, P[2] - 0.12); this.helin.add(g); return g; }); }
  // hemma igen: de räddade hoppar ut och jublar, eller så bogseras vi hem under en fallskärm
  slutet(k) {
    this.slut = { t: 0, ok: k.ok }; const f = this.f; if (f.b.typ === 'long' && f.y > 4) { this.slut.luft = 1; this.smul.skur(44, f.x, f.y + 1, 1.5, 9, konfetti, { g: 5, s: 0.22, liv: 2.4 }); return; } if (!k.ok) { const q = L.paket3().userData.skarm; q.scale.setScalar(2.2); q.position.y = 0.4; this.kropp.add(q); return; }
    (this.huvuden || []).forEach((g) => { g.visible = false; }); this.ute = this.passagerare.slice(-6).map((m, i) => { const g = varelse(m.vem === 'patient' ? 'hiker' : m.vem); this.scen.add(g); g.position.set(f.x - 0.4, 0.2, 1.3); g.userData.till = [f.x + (i % 2 ? 1 : -1) * (3.6 + Math.floor(i / 2) * 1.7), 2.6 + (i % 3) * 0.7]; g.userData.vanta = 0.25 + i * 0.28; return g; }); this.smul.skur(40, f.x, 6, 1.5, 9, konfetti, { g: 6, s: 0.22, liv: 2.2, golv: 0.25 });
  }
  steg(dt) {
    const f = this.f, { b } = f, s = this.smul; this.t += dt; const t = this.t;
    // helikoptern
    this.fart = mot(this.fart, this.slut && this.slut.t > 1.2 ? 0.25 : f.lyftat || this.varm ? 1 : 0.42, dt * 1.6); const riktMal = f.malNu(), dx = riktMal.x - f.x; if (Math.abs(f.vx) > 2.5) this.vand = f.vx > 0 ? 0 : 1; else if (!f.lyftat && Math.abs(dx) > 5) this.vand = dx > 0 ? 0 : 1;
    this.vandS = mot(this.vandS ?? this.vand, this.vand, dt * 4); this.helin.rotation.y = -0.34 + this.vandS * (Math.PI + 0.68); this.studs = Math.max(0, (this.studs || 0) - dt * 3); const gung = Math.sin(t * 2.1) * 0.07 * (f.lyftat ? 1 : 0);
    if (this.slut && !this.slut.ok) { this.slut.y ??= f.y; this.slut.y = Math.max(f.markY(f.x) + 1.5, this.slut.y - dt * 3); } this.kropp.position.set(f.x, (this.slut && !this.slut.ok ? this.slut.y : f.y) + gung, 0); this.kropp.rotation.z = f.lut + Math.sin(t * 1.3) * 0.012; this.kropp.scale.set(1 + this.studs * 0.05, 1 - this.studs * 0.09 * Math.sin(this.studs * 6), 1); this.helin.userData.snurra(dt, this.fart); this.blink = Math.max(0, (this.blink || 0) - dt); this.helin.visible = !(this.blink > 0 && Math.floor(this.blink * 12) % 2);
    if (this.helin.userData.pilot) this.helin.userData.pilot.rotation.z = -f.vx * 0.012; if (this.lampa) this.lampa.position.set(f.x + (this.vand ? -3 : 3), f.y - 1, 7);
    const under = f.y - 1.5 - f.markY(f.x); if (f.lyftat && under < 7 && Math.random() < dt * 26) { const y = f.markY(f.x), v = Math.abs(y) < 0.01 && b.sjo && Math.abs(f.x - b.sjo.x) < b.sjo.r; const r = Math.random() < 0.5 ? -1 : 1; s.ny(f.x + r, y + 0.2, 1.5, r * (6 + Math.random() * 4), 0.6, Math.random() * 2, 0.7, 0.3, v ? '#cfeef6' : this.dammfarg(), { vax: 2, broms: 2 }); }
    // vajern och kroken
    const inne = f.lage === 'inne', K = f.krok, ax = f.x, ay = f.y - 1.4; this.vajer.visible = this.kroken.visible = !inne && !(this.slut && !this.slut.ok); this.vajer.position.set(ax, ay, 0); this.vajer.scale.set(1, f.L, 1); this.vajer.rotation.z = f.vinkel; this.kroken.position.set(K.x, K.y, 0); this.kroken.rotation.z = f.vinkel; if (this.sele) this.sele.visible = !f.last && b.typ !== 'water';
    if (this.vyta) { this.vyta.visible = f.vatten > 0.02; this.vyta.position.y = -1.8 + f.vatten * 1.15; this.vyta.scale.setScalar(0.75 + f.vatten * 0.3); }
    // lod och sikte: var kroken hamnar
    const my = f.markY(K.x), visa = f.lyftat && !this.slut; this.punkt.visible = this.lod.visible = visa && b.typ !== 'show'; this.punkt.position.set(K.x, my + 0.12, 0); this.punkt.scale.setScalar(1 + Math.sin(t * 5) * 0.08); this.lod.position.set(K.x, K.y, 0); this.lod.scale.y = Math.max(0.01, K.y - my); this.sikte.visible = false;
    // de som väntar
    for (const o of this.mal) {
      const { m, g } = o; if (m.gomd && this.slut && m.lage !== 'ombord') { /* står kvar */ }
      const x = f.malX(m), y = f.malY(m); if (o.bat) { o.bat.position.set(x, y - 0.85, 0); o.bat.rotation.z = Math.sin(t * 1.5 + m.fas) * 0.07 * m.gung; }
      if (o.sort === 'levande') {
        g.visible = m.lage === 'vantar' || m.lage === 'hanger'; if (!g.visible) continue;
        if (m.lage === 'hanger') { g.position.set(K.x, K.y - (m.vem === 'patient' ? 1 : 2.05), 0.1); g.rotation.set(0, t * 0.9, f.vinkel); ror(o.v, 'hang', t); } else { g.position.set(x, y, 0); g.rotation.set(0, 0, 0); ror(o.v, m.gomd ? 'sta' : 'vinka', t); if (f.lyftat && !m.gomd && Math.abs(x - f.x) < 16 && !this.slut) this.visaSikte(m, x, y, t); }
      } else if (o.sort === 'lada') { const h = m.lage === 'hanger'; g.position.set(h ? K.x : m.x, h ? K.y - 1.95 : m.y, 0); g.rotation.z = h ? f.vinkel : 0; if (m.lage === 'vantar' && Math.abs(m.x - f.x) < 14 && f.lyftat && !f.last) this.visaSikte(m, m.x, m.y, t); }
      else if (o.sort === 'lager') { g.position.set(m.x, m.y, 0); ror(o.v, m.lage === 'klar' ? 'jubla' : 'vinka', t); if (m.lage === 'klar' && !o.tagen.visible) { o.tagen.visible = true; o.tagen.position.x = (m.lx ?? m.x) - m.x; } }
      else if (o.sort === 'eld') { g.position.set(m.x, m.y, 0); const br = m.lage === 'vantar'; o.lagor.forEach((q, i) => { q.visible = br; q.scale.set(1 + Math.sin(t * 11 + i) * 0.12, 0.85 + Math.sin(t * 14 + i * 2) * 0.22, 1); q.rotation.z = Math.sin(t * 7 + i) * 0.13; }); if (Math.random() < dt * (br ? 7 : 1.5)) s.ny(m.x, m.y + 2, 0, (b.vind || 0) * 0.6 + Math.random() - 0.5, 3.5, 0, 2.4, 0.5, br ? '#6b6470' : '#d8d6d6', { vax: 2.4, broms: 0.3 }); }
      else { g.position.set(m.x, m.y, 0); o.pop = Math.max(0, (o.pop || 0) - dt * 2); g.visible = m.lage === 'vantar' || o.pop > 0; g.scale.setScalar(m.lage === 'vantar' ? 1 + Math.sin(t * 3 + m.x) * 0.03 : 1 + (1 - o.pop) * 0.7); g.rotation.z = Math.sin(t * 1.3 + m.x) * 0.06; }
    }
    // paket och vatten i luften
    f.droppar.forEach((d, i) => { let g = this.dropp3[i]; if (!g || g.userData.skarm3 !== !!d.skarm) { if (g) this.scen.remove(g); g = d.skarm ? L.paket3() : rita((q) => q.boll(0, 0, 0, 0.42, 0.6, 0.42, '#8fdcf0', 6, 4)); g.userData.skarm3 = !!d.skarm; this.scen.add(g); this.dropp3[i] = g; } g.visible = true; g.position.set(d.x, d.y + 0.5, 0); if (d.skarm) { g.rotation.z = -d.vx * 0.03; g.userData.skarm.scale.setScalar(Math.min(1, -d.vy / 6)); } }); for (let i = f.droppar.length; i < this.dropp3.length; i++) this.dropp3[i].visible = false;
    // farorna
    for (const o of this.far) { const p = f.faraNu(o.d), g = o.g; if (o.d.typ === 'geyser') { const q = p.q; if (q > 0.55 && Math.random() < dt * (q > 0.72 ? 80 : 10)) s.ny(o.d.x + (Math.random() - 0.5) * 1.4, o.d.y + 0.4, 0, (Math.random() - 0.5) * 2, q > 0.72 ? 19 : 3, 0, q > 0.72 ? 0.75 : 0.7, 0.55, '#e6f7f4', { vax: 1.8, g: q > 0.72 ? 9 : 0 }); continue; } g.position.set(p.x, p.y, 0); if (o.barn.length) { const vx = p.x - (o.fx ?? p.x); o.fx = p.x; g.rotation.y = mot(g.rotation.y, vx >= 0 ? 0 : Math.PI, dt * 4); o.barn.forEach((q, i) => q.userData.flaxa(t + i * 0.23)); } else if (o.d.typ === 'snow') { g.visible = p.q > 0.42; g.scale.setScalar(Math.min(1, (p.q - 0.42) * 7)); g.rotation.z = p.q > 0.6 ? t * 2 : Math.sin(t * 40) * 0.05; const sk = g.userData.sk; sk.material.opacity = p.q > 0.35 ? 0.25 + 0.2 * Math.sin(t * 9) : 0; if (o.q > 0.9 && p.q < 0.1) { s.skur(16, o.d.x, o.d.y + 0.3, 0.5, 8, ['#ffffff', '#d5e6f4'], { g: 10, s: 0.5 }); this.sag?.('duns', o.d); } o.q = p.q; } else g.rotation.z = Math.sin(t * 0.8) * 0.05; if (o.d.typ === 'geyser') o.q = p.q; }
    // basen, väder, vatten och moln
    this.husen.forEach((h) => { h.visible = Math.abs(this.kx) < 70; if (h.visible) husRor(h, t, dt); }); this.folk.forEach((g, i) => ror(g, this.slut?.ok ? 'jubla' : f.t < 4 ? 'vinka' : i ? 'sta' : 'jobba', t)); const vi = f.vinden(); this.strut.userData.strut.rotation.set(0, vi < 0 ? Math.PI - 0.3 : 0.3, -(1.1 - Math.min(1.1, Math.abs(vi) * 0.32)) + Math.sin(t * 5) * 0.05); this.vatten.forEach((v) => v.userData.vag(t, 1 + (b.svar || 0) * 1.4)); this.moln.children.forEach((m) => { m.position.x += (m.userData.v + vi * 0.3) * dt; if (m.position.x > b.till + 70) m.position.x = b.fran - 60; });
    if (this.ute) for (const g of this.ute) { const u = g.userData; if ((u.vanta -= dt) > 0) { g.visible = false; continue; } g.visible = true; const ex = u.till[0] - g.position.x, ez = u.till[1] - g.position.z, l = Math.hypot(ex, ez); if (l > 0.15) { const v = Math.min(l, dt * 4.2); g.position.x += ex / l * v; g.position.z += ez / l * v; g.rotation.y = Math.atan2(ex, ez); ror(g, 'ga', t); } else { g.rotation.y = mot(g.rotation.y, 0, dt * 6); ror(g, 'jubla', t); } }
    if (this.slut) this.slut.t += dt; this.sken?.userData.bolja(t); this.vader(dt, vi); s.steg(dt); this.kamera(dt);
  }
  visaSikte(m, x, y, t) { const f = this.f, nara = f.narM === m; this.sikte.visible = f.lage !== 'bar' && f.b.typ !== 'show'; this.sikte.position.set(x, y + (f.lage === 'ner' ? 1.3 : 1.2), 0.1); this.sikte.scale.setScalar((f.lage === 'ner' ? f.e.krok : 1.9) * (nara ? 1 - f.nara * 1.2 : 1 + Math.sin(t * 6) * 0.05)); this.sikte.material.color.set(nara ? '#9bf08a' : f.lage === 'ner' ? '#ffe08a' : '#fff6e2'); }
  vader(dt, vi) {
    const X = this.kx, Y = this.ky; if (this.nederbord) { const P = this.nederbord.geometry.attributes.position, rad = this.nederbord.isLineSegments; this.dropp.forEach((d, i) => { d[1] -= dt * (rad ? 46 : 5) * d[3]; d[0] += dt * vi * (rad ? 4 : 2); if (d[1] < -40) d[1] += 80; if (d[0] > 30) d[0] -= 60; if (d[0] < -30) d[0] += 60; if (rad) { P.setXYZ(i * 2, X + d[0], Y + d[1], d[2]); P.setXYZ(i * 2 + 1, X + d[0] + vi * 0.13, Y + d[1] - 1.5, d[2]); } else P.setXYZ(i, X + d[0] + Math.sin(this.t + i) * 0.5, Y + d[1], d[2]); }); P.needsUpdate = true; }
    if (this.strak) this.strak.forEach((m, i) => { const u = m.userData, v = vi * 6; u.x += v * dt; if (u.x > 26) u.x -= 52; if (u.x < -26) u.x += 52; m.position.set(X + u.x, Y + u.y + Math.sin(this.t * 1.5 + i) * 0.4, u.z); m.material.opacity = Math.min(0.42, Math.abs(vi) * 0.13) * (1 - Math.abs(u.x) / 26); });
  }
  kamera(dt, genast) {
    const f = this.f, k = genast ? 1 : dt, mal = f.malNu(), vinsch = f.vinschar() && !f.last, slut = this.slut?.ok, dx = klamp(mal.x - f.x, -30, 30), r = Math.abs(dx) > 9 ? Math.sign(dx) : this.rikt * 0.4; if (Math.abs(dx) > 9) this.rikt = Math.sign(dx);
    // nära den som väntar: gå in och sänk blicken så att både kroken och den som väntar syns
    const vid3 = f.vinschar() && f.b.typ !== 'water' ? f.last || f.kanTa().find((m) => Math.abs(f.malX(m) - f.krok.x) < 5.5) : null, nara = !!vid3 && !slut && f.last?.vem !== 'crate'; if (nara) this.djup = f.last ? f.L + 3.4 : f.y - f.malY(vid3);
    const V = slut && this.slut.luft ? 30 : slut ? 27 : nara ? klamp(this.djup + 16, 27, 42) : !f.lyftat && f.t < 0.1 ? 34 : vinsch ? 43 : Math.min(56, 48 + Math.abs(f.vx) * 0.35), tx = f.x + (slut ? 0 : vinsch ? klamp(dx, -6, 6) * 0.35 : r * (f.lyftat ? 6.5 : 2.5) + f.vx * 0.12), ty = slut ? (this.slut.luft ? f.y : 3.4) : nara ? f.y - this.djup * 0.5 - 1.2 : Math.max(f.y - (vinsch ? 8.5 : 6.5), f.markY(f.x) + 3);
    this.V = mot(this.V, V, k * (slut ? 2.4 : 1.7)); this.kx = mot(this.kx, tx, k * 2.6); this.ky = mot(this.ky, ty, k * 2.8); this.yaw = mot(this.yaw, slut ? 0.18 : r * 0.36, k * 0.9); this.skak = Math.max(0, this.skak - dt * 2.4);
    // första gången i ett område: hela bilden först, sedan in till helikoptern
    let bV = this.V, bx = this.kx, by = this.ky; if (this.intro > 0) { this.intro -= dt * (f.lyftat ? 3.5 : 1); const q = klamp(this.intro / 2.2, 0, 1), u = q * q * (3 - 2 * q); bV += (104 - bV) * u; bx += (klamp(mal.x * 0.5, -50, 50) - bx) * u; by += (17 - by) * u; }
    const D = bV / 2 / Math.tan(18 * Math.PI / 180), lu = slut ? 0.2 : 0.13, sk = this.skak * this.skak * 0.9, K = this.kam; K.position.set(bx - Math.sin(this.yaw) * D * Math.cos(lu) + Math.sin(this.t * 61) * sk, by + Math.sin(lu) * D + Math.cos(this.t * 53) * sk, Math.cos(this.yaw) * D * Math.cos(lu)); K.lookAt(bx, by, 0);
    this.dimma.near = this.H.dimma ? D - 4 : D + 16; this.dimma.far = this.H.dimma ? D + 42 : D + 230; const { sol } = this.ljus; sol.target.position.set(this.kx, this.ky - 2, 0); sol.position.set(this.kx - 16, this.ky + 26, 24); this.sol.position.set(this.kx + 26 + Math.sin(this.yaw) * 60, this.ky + 34, -150);
  }
  plats(x, y, z = 0) { V3.set(x, y, z).project(this.kam); return { x: (V3.x + 1) / 2 * innerWidth, y: (1 - V3.y) / 2 * innerHeight, bak: V3.z > 1 }; }
  bort() { this.scen.traverse((o) => { if (o.geometry && !o.isSprite) o.geometry.dispose(); }); this.scen.background?.dispose?.(); }
}
