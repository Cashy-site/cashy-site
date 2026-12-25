// The home page's 3D: the opening, Cashy, the window onto Based City and the flight into it.
import * as THREE from 'three';
import { HELLO, IDLE, BACK_TO_TAB, BACK_TO_TOP, LATE, POKES } from './cashy-lines.js';

const $ = id => document.getElementById(id);
const app = $('app'), canvas = $('stage');
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const spow = (v, p) => Math.sign(v) * Math.abs(v) ** p;

/* ---------- renderer ---------- */
// Without WebGL the page falls back to a plain first screen (.flat in index.html).
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); } catch (e) { document.documentElement.classList.add('flat'); throw e; }
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(27, 1, 0.1, 200);

/* ---------- studio light, built in code so nothing is downloaded ---------- */
{
  const s = new THREE.Scene();
  const box = (c, i, w, h, x, y, z) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  s.add(new THREE.Mesh(new THREE.SphereGeometry(30, 32, 16), new THREE.MeshBasicMaterial({ color: '#c9ced8', side: 1 })));
  box('#ffffff', 9, 9, 6, -9, 10, 9);
  box('#ffffff', 5, 3, 12, 13, 4, 6);
  box('#ffffff', 3, 14, 2, 0, 14, -2);
  box('#3a3aff', 7, 8, 9, 6, 2, -12);
  box('#ffffff', 1.3, 20, 20, 0, -12, 0);
  const p = new THREE.PMREMGenerator(renderer);
  scene.environment = p.fromScene(s, 0.02).texture;
  scene.environmentIntensity = 0.55;
}
const key = new THREE.DirectionalLight('#fff7e8', 2.5);
key.position.set(-1.2, 9, 5); key.castShadow = true;
key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 7; key.shadow.bias = -0.0004; key.shadow.normalBias = 0.03;
Object.assign(key.shadow.camera, { left: -6, right: 6, top: 7, bottom: -3, near: 1, far: 30 });
const rim = new THREE.DirectionalLight('#5b74ff', 7); rim.position.set(5, 4, -6);
const rim2 = new THREE.DirectionalLight('#8fa2ff', 5); rim2.position.set(-6, 5, -5); scene.add(rim2);
scene.add(key, rim, new THREE.HemisphereLight('#ffffff', '#cfe6c2', 0.75));

/* ---------- helpers ---------- */
const tex = (w, h, draw, srgb = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const noise = tex(256, 256, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5200; i++) { const v = 90 + rnd() * 80 | 0; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.beginPath(); g.arc(rnd() * w, rnd() * h, .6 + rnd() * 2.2, 0, 7); g.fill(); } }, false);
noise.wrapS = noise.wrapT = THREE.RepeatWrapping;
const crease = tex(512, 512, (g, w, h) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, h); for (let i = 0; i < 9000; i++) { const v = 96 + rnd() * 64 | 0; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); } g.lineCap = 'round'; for (let i = 0; i < 70; i++) { const x = rnd() * w, y = rnd() * h, l = 30 + rnd() * 90, a = rnd() * .9 - .45; for (const [o, c, q] of [[0, '30,30,30', 5], [4, '225,225,225', 4]]) { g.strokeStyle = `rgba(${c},.28)`; g.lineWidth = q; g.beginPath(); g.moveTo(x, y + o); g.quadraticCurveTo(x + l * .5, y + o + a * 40 - 8, x + l, y + o + a * 60); g.stroke(); } } }, false);
crease.wrapS = crease.wrapT = THREE.RepeatWrapping;
const mat = (o) => new THREE.MeshPhysicalMaterial(o);
const leather = mat({ color: '#17171d', roughness: .46, bumpMap: crease, bumpScale: 2.4, clearcoat: .28, clearcoatRoughness: .42, side: 2 });
const lapelM = mat({ color: '#1c1c24', roughness: .36, clearcoat: .5, clearcoatRoughness: .3 }), laceM = mat({ color: '#9a9aac', roughness: .6 });
const denim = mat({ color: '#1b1b26', roughness: .85, bumpMap: noise, bumpScale: .5 });
const cuffM = mat({ color: '#2c2c39', roughness: .9, bumpMap: noise, bumpScale: .5 });
const shoeM = mat({ color: '#1a1a21', roughness: .62, bumpMap: noise, bumpScale: .5 });
const soleM = mat({ color: '#f7f8fc', roughness: .55 });
const tabM = mat({ color: '#0000ff', roughness: .5 });
const teeM = mat({ color: '#0000ff', roughness: .8, bumpMap: noise, bumpScale: .25 });
const skin = mat({ color: '#b4d790', roughness: .58, sheen: .4, sheenColor: '#e9ffd8' });
const steel = mat({ color: '#dfe3ec', roughness: .2, metalness: 1 });
const black = mat({ color: '#07070b', roughness: .3 });
const mesh = (g, m, p) => { const o = new THREE.Mesh(g, m); o.castShadow = true; o.receiveShadow = true; if (p) p.add(o); return o; };
const group = (p, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); p.add(g); return g; };

// Skin a stack of rounded rings [y, rx, rz, x, z] into one smooth shape.
function loft(rings, { n = 2.5, seg = 48, gap = 0, fold = 0, foldN = 3, cap = true, sub = 7, ph = 0 } = {}) {
  const R = []; for (let i = 0; i < rings.length - 1; i++) for (let k = 0; k < sub; k++) {
    const t = k / sub, a = rings[Math.max(0, i - 1)], b = rings[i], c = rings[i + 1], d = rings[Math.min(rings.length - 1, i + 2)];
    R.push([0, 1, 2, 3, 4].map(j => { const [p, q, r, s] = [a, b, c, d].map(z => z[j] || 0); return .5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t * t * t); }));
  } R.push([0, 1, 2, 3, 4].map(j => rings.at(-1)[j] || 0));
  const pos = [], uv = [], idx = [], a0 = Math.PI / 2 + gap, a1 = Math.PI * 2.5 - gap;
  R.forEach((r, i) => { const v = i / (R.length - 1); for (let s = 0; s <= seg; s++) { const a = lerp(a0, a1, s / seg);
    const f = 1 + fold * Math.sin(v * foldN * 6.283 + Math.sin(a * 2 + ph) * 1.6 + ph) * (.5 + .5 * Math.sin(a + ph));
    pos.push((r[3] || 0) + r[1] * f * spow(Math.cos(a), 2 / n), r[0], (r[4] || 0) + r[2] * f * spow(Math.sin(a), 2 / n)); uv.push(s / seg * 4, v * 3); } });
  const up = R.at(-1)[0] > R[0][0];
  for (let i = 0; i < R.length - 1; i++) for (let s = 0; s < seg; s++) { const a = i * (seg + 1) + s, b = a + seg + 1; up ? idx.push(a, b, a + 1, b, b + 1, a + 1) : idx.push(a, a + 1, b, b, a + 1, b + 1); }
  if (cap && !gap) for (const [i, flip] of [[0, up], [R.length - 1, !up]]) { const c = pos.length / 3, r = R[i]; pos.push(r[3] || 0, r[0], r[4] || 0); uv.push(0, 0); for (let s = 0; s < seg; s++) { const a = i * (seg + 1) + s; flip ? idx.push(c, a, a + 1) : idx.push(c, a + 1, a); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (!gap) { const N = g.attributes.normal; for (let i = 0; i < R.length; i++) { const a = i * (seg + 1), b = a + seg, v = V(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } }
  return g;
}
const tube = (pts, r, m, p, closed = false, seg = 48) => { const o = mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, closed), seg, r, 10, closed), m, p); if (!closed) for (const q of [pts[0], pts.at(-1)]) mesh(new THREE.SphereGeometry(r, 12, 10), m, p).position.copy(q); return o; };
const patch = (txt, w, h, p) => { const t = tex(512, 512 * h / w | 0, (g, W, H) => { g.fillStyle = '#0d0d13'; g.fillRect(0, 0, W, H); g.strokeStyle = '#f1f1f6'; g.lineWidth = 16; g.strokeRect(22, 22, W - 44, H - 44); g.fillStyle = '#f1f1f6'; g.font = `italic 900 ${H * .62}px Arial,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, H * .54, W * .82); });
  const g = new THREE.PlaneGeometry(w, h, 12, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, -(P.getX(i) ** 2) * 1.6); g.computeVertexNormals(); return mesh(g, mat({ map: t, roughness: .7 }), p); };

/* ---------- Cashy ---------- */
const cashy = group(scene), body = group(cashy), hips = group(body, 0, 1.5, 0);
const legs = [-1, 1].map(s => {
  const L = group(cashy, s * .3, 1.62, 0); L.rotation.z = s * .1;
  mesh(loft([[0, .33, .33], [-.3, .3, .31], [-.62, .27, .28], [-.86, .27, .28]], { fold: .05, foldN: 2.6, ph: s }), denim, L);
  mesh(loft([[-.74, .285, .295], [-.76, .318, .328], [-.84, .328, .338], [-.94, .322, .332], [-.98, .3, .31], [-.94, .26, .27]], { sub: 5 }), cuffM, L);
  const F = group(L, 0, -1.6, 0); F.rotation.set(0, s * .42, -s * .1);
  // plain low sneaker: thick white sole, black upper, blue heel tab
  mesh(loft([[.0, .27, .46, 0, .19], [.03, .315, .525, 0, .2], [.13, .325, .54, 0, .2], [.2, .315, .525, 0, .19], [.225, .29, .5, 0, .19]], { n: 2.5, sub: 5 }), soleM, F);
  mesh(loft([[.2, .285, .49, 0, .19], [.3, .29, .465, 0, .17], [.41, .262, .39, 0, .11], [.51, .228, .3, 0, .03], [.6, .215, .25, 0, -.03], [.67, .222, .25, 0, -.05], [.69, .2, .225, 0, -.05]], { n: 2.25 }), shoeM, F);
  mesh(loft([[.67, .195, .22, 0, -.05], [.95, .19, .2, 0, -.05]]), denim, F);
  mesh(loft([[.27, .13, .05, 0, -.275], [.5, .11, .05, 0, -.255], [.64, .09, .045, 0, -.265]], { n: 3 }), tabM, F);
  for (let i = 0; i < 4; i++) { const y = [.445, .505, .56, .612][i], z = [.44, .355, .265, .215][i]; tube([V(-.115, y - .03, z - .045), V(0, y + .008, z + .012), V(.115, y - .03, z - .045)], .02, soleM, F, false, 12); }
  return { L, F, s };
});
mesh(loft([[-.12, .5, .34], [.06, .55, .37], [.2, .52, .36]], { n: 2.8 }), denim, hips);
const chest = group(hips);
mesh(loft([[.02, .5, .35], [.35, .54, .38], [.7, .56, .38], [.92, .46, .31], [1.02, .27, .23], [1.08, .22, .19]], { n: 2.6 }), teeM, chest);
const jacketRings = [[-.12, .64, .46], [-.05, .655, .475], [.3, .66, .48], [.65, .72, .475], [.86, .68, .42], [.99, .46, .33], [1.05, .36, .28]];
mesh(loft(jacketRings, { n: 2.7, gap: .43, fold: .02, foldN: 2.2, seg: 72 }), leather, chest);
for (const s of [-1, 1]) {
  // zip edge
  const e = []; for (const r of jacketRings.slice(0, 6)) { const a = Math.PI / 2 + s * .43; e.push(V(r[1] * spow(Math.cos(a), 2 / 2.7), r[0], r[2] * spow(Math.sin(a), 2 / 2.7) + .012)); }
  const curve = new THREE.CatmullRomCurve3(e); tube(e, .02, leather, chest);
  const teeth = new THREE.InstancedMesh(new THREE.BoxGeometry(.038, .017, .03), steel, 26), M = new THREE.Matrix4(); for (let i = 0; i < 26; i++) { const p = curve.getPoint(i / 26 * .62); M.setPosition(p.x + s * .024, p.y, p.z + .012); teeth.setMatrixAt(i, M); } chest.add(teeth);
  // lapel
  const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.lineTo(s * -.3, .34); sh.lineTo(s * -.36, .52); sh.lineTo(s * -.17, .47); sh.lineTo(s * -.12, .56); sh.lineTo(s * .06, .5); sh.closePath();
  const lp = mesh(new THREE.ExtrudeGeometry(sh, { depth: .035, bevelEnabled: true, bevelSize: .018, bevelThickness: .016, bevelSegments: 4 }), lapelM, chest); lp.position.set(s * -.245, .44, .45); lp.rotation.set(-.2, s * -.42, 0);
  const st = mesh(new THREE.SphereGeometry(.034, 16, 12), steel, lp); st.scale.z = .5; st.position.set(s * -.27, .43, .06);
}
mesh(loft([[.93, .44, .34], [1.04, .49, .4], [1.16, .57, .47, 0, -.02], [1.23, .63, .52, 0, -.04], [1.2, .66, .55, 0, -.04]], { n: 2.3, gap: .7, seg: 60 }), leather, chest);
mesh(loft([[.98, .2, .17], [1.2, .24, .16, 0, .04]]), skin, chest);
{ const pts = []; for (let i = 0; i <= 26; i++) { const a = lerp(.12, 3.02, i / 26); pts.push(V(Math.cos(a) * .27, 1.03 - Math.sin(a) * .27, .24 + Math.sin(a) * .155)); }
  const lk = new THREE.InstancedMesh(new THREE.TorusGeometry(.024, .0085, 8, 14), steel, 27), o = new THREE.Object3D(); pts.forEach((p, i) => { o.position.copy(p); const q = pts[Math.min(i + 1, 26)]; o.rotation.set(i % 2 ? 1.2 : .1, 0, Math.atan2(q.y - p.y, q.x - p.x)); o.scale.set(1.35, 1, 1); o.updateMatrix(); lk.setMatrixAt(i, o.matrix); }); lk.castShadow = true; chest.add(lk); }
{ // slanted pocket zips, side seams and a hem strap that sit on the jacket surface
  const on = (x, y) => { let i = 0; while (i < jacketRings.length - 2 && jacketRings[i + 1][0] < y) i++; const a = jacketRings[i], b = jacketRings[i + 1], t = clamp((y - a[0]) / (b[0] - a[0])), rx = lerp(a[1], b[1], t), rz = lerp(a[2], b[2], t); return V(x, y, rz * (1 - Math.min(.99, Math.abs(x / rx)) ** 2.7) ** (1 / 2.7) * 1.02 + .006); };
  for (const s of [-1, 1]) { tube([on(s * .4, .34), on(s * .46, .24), on(s * .52, .12)], .014, steel, chest, false, 16); mesh(new THREE.BoxGeometry(.028, .085, .02), steel, chest).position.copy(on(s * .397, .3)); tube([on(s * .33, -.03), on(s * .45, -.03), on(s * .56, -.03)], .026, lapelM, chest, false, 16); }
  const bk = mesh(new THREE.TorusGeometry(.05, .012, 8, 4), steel, chest); bk.position.copy(on(.46, -.03)); bk.position.z += .02; bk.rotation.z = Math.PI / 4; }
{ const p = patch('CASHY', .3, .12, chest); p.position.set(.5, .66, .455); p.rotation.set(-.08, .46, .04); }

{ // Feel.cash logo, the file the site already uses
  const g = new THREE.PlaneGeometry(.36, .36, 16, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, -(P.getX(i) ** 2) * .3); g.computeVertexNormals();
  const t = new THREE.TextureLoader().load('home/img/feel-cash-logo.webp', () => { if (still) draw(); }); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = mesh(g, new THREE.MeshBasicMaterial({ map: t, color: '#ededed', toneMapped: false }), chest); m.position.set(0, .45, .403); m.castShadow = false; }
function hand(p, s) {
  const H = group(p); const palm = mesh(new THREE.SphereGeometry(.15, 24, 18), skin, H); palm.scale.set(1, 1.05, .68); palm.position.y = -.1;
  H.f = [0, 1, 2, 3].map(i => { const f = group(H, (i - 1.5) * .068, -.19, 0); mesh(new THREE.CapsuleGeometry(.038, .07, 6, 12), skin, f).position.y = -.045; const t = group(f, 0, -.1, 0); mesh(new THREE.CapsuleGeometry(.035, .05, 6, 12), skin, t).position.y = -.03; f.t = t; return f; });
  const th = group(H, s * -.12, -.08, .03); th.rotation.set(-.2, 0, s * -.75); mesh(new THREE.CapsuleGeometry(.042, .1, 6, 12), skin, th).position.y = -.07; H.th = th; return H;
}
const arms = [-1, 1].map(s => {
  const S = group(chest, s * .66, .8, 0);
  mesh(new THREE.SphereGeometry(.225, 28, 20), leather, S);
  mesh(loft([[.02, .225, .225], [-.2, .215, .215], [-.45, .185, .19], [-.58, .185, .19]], { fold: .06, foldN: 3, ph: s * 2 }), leather, S);
  const E = group(S, 0, -.56, 0); mesh(new THREE.SphereGeometry(.186, 24, 18), leather, E);
  mesh(loft([[0, .186, .19], [-.2, .18, .185], [-.4, .165, .17], [-.5, .175, .18], [-.53, .16, .165]], { fold: .06, foldN: 2.6, ph: s }), leather, E);
  const H = hand(E, s); H.position.y = -.5; return { S, E, H, s };
});
{ const p = patch('8453', .27, .13, arms[1].S); p.position.set(.13, -.2, .2); p.rotation.y = .5; }

/* the note itself */
const head = group(chest, 0, 1.07, .02);
const HH = 1.74;
function at(q, v) {
  const w = lerp(.84, 1.6, v ** .92), R = 1.02, f = (q - .46) * w / R, k = smooth(.32, 1, v), e = clamp((q - .7) / .3), l = clamp((.2 - q) / .2);
  return V(R * Math.sin(f) + k * (.3 * e * e + .02) - .05 * k * l, v * HH + v ** 1.6 * (.075 * Math.sin(q * 5.4 - .9) + .17 * q) + k * (.12 * e - .3 * e ** 3) + .07 * k * l,
    .3 + R * (Math.cos(f) - 1) - .13 * v * v + .05 * Math.sin(v * 3.1) + k * (.52 * e * e - .62 * e ** 4) - .1 * k * l * l);
}
function frameAt(u, v) { const e = .004, x = at(Math.min(1, u + e), v).sub(at(Math.max(0, u - e), v)).normalize(), y = at(u, Math.min(1, v + e)).sub(at(u, Math.max(0, v - e))), z = x.clone().cross(y).normalize(); return { p: at(u, v), x, y: z.clone().cross(x), z }; }
function surf(u, v, off = 0) { const f = frameAt(u, v); return f.p.addScaledVector(f.z, off); }
const noteTex = tex(1024, 1100, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#d3e8b0'); gr.addColorStop(.5, '#bfdd9a'); gr.addColorStop(1, '#a4cd80'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.lineWidth = 1.6; g.strokeStyle = 'rgba(47,104,42,.16)'; for (let k = 0; k < 46; k++) { g.beginPath(); for (let x = 0; x <= w; x += 12) g.lineTo(x, k * 26 + Math.sin(x / 60 + k * .5) * 13); g.stroke(); }
  g.strokeStyle = '#2f6a2c'; g.lineWidth = 9; g.strokeRect(38, 38, w - 76, h - 76); g.lineWidth = 3; g.strokeRect(58, 58, w - 116, h - 116);
  const rosette = (x, y, r) => { g.save(); g.translate(x, y); g.strokeStyle = '#3f7f38'; g.lineWidth = 2.4; for (let k = 0; k < 18; k++) { g.rotate(Math.PI / 9); g.beginPath(); g.ellipse(0, r * .42, r * .3, r * .58, 0, 0, 7); g.stroke(); } g.restore(); };
  const leafy = (x, y, sx, sy) => { g.save(); g.translate(x, y); g.scale(sx, sy); g.strokeStyle = '#2f6a2c'; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(20, 130, 120, 235); g.stroke(); for (let i = 0; i < 6; i++) for (const sd of [-1, 1]) { const t = .12 + i * .16, px = 40 * t + 80 * t * t, py = 250 * t - 15 * t * t; g.save(); g.translate(px, py); g.rotate(-.5 + sd * .95 + t * -.3); g.fillStyle = sd > 0 ? '#5c9e4c' : '#4a8a3e'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(24, 24, 0, 74); g.quadraticCurveTo(-24, 24, 0, 0); g.fill(); g.lineWidth = 2.5; g.stroke(); g.beginPath(); g.moveTo(0, 8); g.lineTo(0, 56); g.stroke(); g.restore(); } g.restore(); };
  rosette(150, 150, 78); leafy(96, 250, .8, .85); leafy(w - 96, h - 96, -.85, -.95); leafy(96, h - 96, .85, -.95); leafy(w - 96, 96, -.95, .95);
  g.fillStyle = '#245a22'; g.font = '900 62px Arial,sans-serif'; g.textAlign = 'center'; g.fillText('8453', 262, 134); g.fillText('8453', w - 268, h - 88);
  for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${rnd() > .5 ? '255,255,235' : '30,70,25'},.05)`; g.fillRect(rnd() * w, rnd() * h, 2, 2); }
});
{
  const U = 72, W = 44, T = .035, pos = [], uv = [], idx = [], N = (U + 1) * (W + 1);
  for (const o of [T, -T]) for (let j = 0; j <= W; j++) for (let i = 0; i <= U; i++) { const p = surf(i / U, j / W, o); pos.push(p.x, p.y, p.z); uv.push(i / U, j / W); }
  const q = (a, b, c, d) => idx.push(a, b, c, b, d, c), I = (i, j) => j * (U + 1) + i;
  for (let j = 0; j < W; j++) for (let i = 0; i < U; i++) { q(I(i, j), I(i + 1, j), I(i, j + 1), I(i + 1, j + 1)); q(N + I(i + 1, j), N + I(i, j), N + I(i + 1, j + 1), N + I(i, j + 1)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const half = idx.length / 2, fr = [], bk = []; for (let i = 0; i < idx.length; i += 12) { fr.push(...idx.slice(i, i + 6)); bk.push(...idx.slice(i + 6, i + 12)); } g.setIndex([...fr, ...bk]); g.addGroup(0, half, 0); g.addGroup(half, half, 1);
  mesh(g, [mat({ map: noteTex, roughness: .62, sheen: .3, sheenColor: '#f3ffe6' }), mat({ color: '#7ba765', roughness: .75 })], head);
  const edge = []; for (let i = 0; i < 40; i++) edge.push(surf(i / 40, 0)); for (let i = 0; i < 40; i++) edge.push(surf(1, i / 40)); for (let i = 40; i > 0; i--) edge.push(surf(i / 40, 1)); for (let i = 40; i > 0; i--) edge.push(surf(0, i / 40));
  tube(edge, T * 1.12, mat({ color: '#b5d691', roughness: .65 }), head, true, 320);
}
// a stroke that hugs the paper and tapers at its ends
const stroke = (pts, r, taper, o = .04, m = black) => { const c = new THREE.CatmullRomCurve3(pts.map(([u, v]) => surf(u, v, o))), n = 48, g = new THREE.TubeGeometry(c, n, r, 14), P = g.attributes.position, q = V(0, 0, 0); for (let i = 0; i <= n; i++) { const a = c.getPointAt(i / n), k = taper(i / n); for (let j = 0; j <= 14; j++) { const x = i * 15 + j; q.fromBufferAttribute(P, x).sub(a).multiplyScalar(k).add(a); P.setXYZ(x, q.x, q.y, q.z); } } g.computeVertexNormals(); return mesh(g, m, head); };
const bell = (a, b) => t => Math.max(.04, Math.min(1, t / a, (1 - t) / b) ** .6);
stroke([[.14, .755], [.21, .8], [.3, .785], [.385, .725], [.43, .675]], .056, bell(.4, .16));
stroke([[.505, .68], [.55, .75], [.62, .815], [.7, .835], [.765, .8]], .056, bell(.16, .42));
stroke([[.31, .285], [.39, .238], [.49, .232], [.58, .268], [.655, .335]], .03, bell(.3, .12));
stroke([[.63, .352], [.662, .34], [.684, .312]], .021, bell(.4, .4));
// The lenses are flat, so a mirror finish lights up a whole lens for a frame or two whenever he turns his head. Only the close-up in the peephole keeps the mirror.
const shinyLens = mat({ color: '#05050b', roughness: .07, clearcoat: 1, clearcoatRoughness: .03, envMapIntensity: 1.5 }), lensM = mat({ color: '#0b0b13', roughness: .5, specularIntensity: .25, envMapIntensity: .5 });
{
  const VV = .572;
  const place = (o, u, v, off, tilt) => { const f = frameAt(u, v); o.matrixAutoUpdate = true; o.position.copy(f.p.addScaledVector(f.z, off)); o.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(f.x, f.y, f.z)); o.rotateZ(tilt); };
  for (const s of [-1, 1]) {
    const a = new THREE.Shape(), w = .268, h = .13, k = .045;
    a.moveTo(-w + k, h); a.lineTo(w - k, h); a.quadraticCurveTo(w, h, w - .005, h - k); a.lineTo(w - .05, -h + k); a.quadraticCurveTo(w - .065, -h, w - .065 - k, -h); a.lineTo(-w + .05 + k, -h); a.quadraticCurveTo(-w + .05, -h, -w + .035, -h + k); a.lineTo(-w, h - k); a.quadraticCurveTo(-w, h, -w + k, h);
    const L = group(head); place(L, s < 0 ? .275 : .665, VV + s * .012, .045, -.02);
    mesh(new THREE.ExtrudeGeometry(a, { depth: .035, bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 5, curveSegments: 10 }), lensM, L);
    for (const [x, ww] of [[-.09, .055], [0, .022]]) { const f = new THREE.Shape(); f.moveTo(x, -.1); f.lineTo(x + ww, -.1); f.lineTo(x + ww + .09, .1); f.lineTo(x + .09, .1); const m = new THREE.Mesh(new THREE.ShapeGeometry(f), new THREE.MeshBasicMaterial({ color: '#c9d4ff', transparent: true, opacity: .42 })); m.position.z = .0565; L.add(m); }
  }
  const arm = pts => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, .036, 10); mesh(g, black, head); };
  arm([surf(.1, VV + .03, .07), surf(.04, VV + .032, .06), surf(0, VV + .034, .035).add(V(-.045, 0, -.02)), surf(0, VV + .03, -.16).add(V(-.03, 0, 0))]);
  arm([surf(.84, VV + .05, .07), surf(.93, VV + .052, .06), surf(1, VV + .054, .035).add(V(.045, 0, -.02)), surf(1, VV + .05, -.16).add(V(.03, 0, 0))]);
  const br = new THREE.CatmullRomCurve3([surf(.43, VV + .035, .075), surf(.47, VV + .055, .09), surf(.51, VV + .043, .075)]); mesh(new THREE.TubeGeometry(br, 12, .027, 10), lensM, head);
}

/* coin */
const coin = group(scene); const coinSpin = group(coin);
{ const f = tex(512, 512, (g, w) => { g.fillStyle = '#0000ff'; g.fillRect(0, 0, w, w); g.strokeStyle = '#fff'; g.lineWidth = 22; g.beginPath(); g.arc(256, 256, 214, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.font = '900 150px Arial,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('8453', 256, 266, 350); });
  const m = mat({ map: f, roughness: .25, clearcoat: 1 }), e = mat({ color: '#f4f6ff', metalness: .9, roughness: .22 }); const c = mesh(new THREE.CylinderGeometry(.19, .19, .045, 56), [e, m, m], coinSpin); c.rotation.x = 0; }

/* ---------- the door ---------- */
// A wide billboard. Its size follows the screen (see size()). The opening is a real hole in the canvas: the live Based City page runs underneath.
const D = { x: 0, z: -1.7, w: 9, h: 4, y: 1.2, f: .2 };
const door = group(scene), doorM = mat({ color: '#0000d6', roughness: .55, envMapIntensity: .12, clearcoat: .25, clearcoatRoughness: .4 });
const holeM = new THREE.ShaderMaterial({ blending: THREE.NoBlending, vertexShader: 'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', toneMapped: false,
  // on: 0 = a hole, 1 = a photo of the city (see takePhoto), placed on the screen at box (left, top, width, height) in canvas pixels
  uniforms: { on: { value: 0 }, map: { value: null }, box: { value: new THREE.Vector4(0, 0, 1, 1) }, high: { value: 1 } },
  fragmentShader: 'uniform float on,high;uniform vec4 box;uniform sampler2D map;void main(){vec2 p=(vec2(gl_FragCoord.x,high-gl_FragCoord.y)-box.xy)/box.zw,a=abs(p-.5);gl_FragColor=on<.5?vec4(0.):max(a.x,a.y)>.5?vec4(.0549,.1059,.3137,1.):vec4(texture2D(map,vec2(p.x,1.-p.y)).rgb,1.);}' });
let win;
function buildDoor() {
  door.children.slice().forEach(c => { c.geometry.dispose(); door.remove(c); }); door.position.set(D.x, 0, D.z);
  const box = (P, a, y0, y1) => { P.moveTo(-a, y0); P.lineTo(a, y0); P.lineTo(a, y1); P.lineTo(-a, y1); P.closePath(); return P; };
  const o = box(new THREE.Shape(), D.w / 2 + D.f, D.y - D.f, D.y + D.h + D.f); o.holes.push(box(new THREE.Path(), D.w / 2, D.y, D.y + D.h));
  const f = mesh(new THREE.ExtrudeGeometry(o, { depth: .5, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 4 }), doorM, door); f.position.z = -.25; f.castShadow = false;
  win = new THREE.Mesh(new THREE.PlaneGeometry(D.w + .1, D.h + .1), holeM); win.position.set(0, D.y + D.h / 2, -.2); door.add(win);
}
const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShadowMaterial({ color: '#0a0a40', opacity: .2 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
/* ---------- notes that fly when you poke him ---------- */
const BN = 34, bills = new THREE.InstancedMesh(new THREE.PlaneGeometry(.46, .24), new THREE.MeshStandardMaterial({ map: tex(256, 134, (g, w, h) => { g.fillStyle = '#c6eba9'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2f6a2c'; g.lineWidth = 8; g.strokeRect(9, 9, w - 18, h - 18); g.fillStyle = '#0000ff'; g.font = '900 62px Arial'; g.textAlign = 'center'; g.fillText('8453', w / 2, 89); }), side: 2, roughness: .7 }), BN);
bills.frustumCulled = false; bills.castShadow = true; scene.add(bills); const BP = Array.from({ length: BN }, () => ({ p: V(0, -9, 0), v: V(0, 0, 0), r: V(0, 0, 0) }));
const burst = () => BP.forEach(b => { b.p.set(cashy.position.x + (Math.random() - .5) * .8, 2.2 + Math.random(), 1); b.v.set((Math.random() - .5) * 6, 4 + Math.random() * 4.5, (Math.random() - .2) * 3); b.r.set(Math.random() * 6, Math.random() * 6, Math.random() * 6); });

/* ---------- layout, input ---------- */
let W = 1, H = 1, dist = 15, wide = true;
const openEl = $('open'), heroEl = $('hero'), shutter = $('shutter'), SC = .82; let U = 1; cashy.scale.setScalar(SC);
function size() {
  const dive = app.classList.contains('dive'), w0 = W, h0 = H, r = Math.min(devicePixelRatio || 1, innerWidth > 860 ? 2 : 1.75); W = canvas.clientWidth; H = canvas.clientHeight; wide = innerWidth > 860;
  if (!dive) U = wide ? H : H - heroEl.offsetHeight + 6; // on phones the text sits under the scene, so the scene uses the part above it
  const same = W === w0 && H === h0 && r === renderer.getPixelRatio(); if (same && dive) return false; // nothing to rebuild when the dive starts
  if (!same) { renderer.setPixelRatio(r); renderer.setSize(W, H, false); } // this empties the canvas, so only when needed
  camera.aspect = W / H; dist = 13.1 * H / U;
  const hh = (dist - D.z) * Math.tan(27 * Math.PI / 360), hu = hh * U / H, top = 2.45 + hu - (wide ? .48 : .5); // half the visible height at the billboard
  D.w = 2 * hh * camera.aspect * (wide ? .945 : .9) - D.f * 2; D.y = 2.45 - hu * (wide ? .4 : .52); D.h = top - D.y; buildDoor(); return true;
}
// ---------- the opening: scroll pulls the camera back from the blue shutter, the shutter rolls up, Cashy hops in ----------
const still0 = matchMedia('(prefers-reduced-motion: reduce)').matches;
let sp = 0, raw = 0, pre = 0; const PRE = .17; const endY = () => Math.max(0, openEl.offsetHeight - app.offsetHeight), scrolled = () => still0 || endY() < 4 ? 1 : clamp(scrollY / endY());
const io = q => q * q * q * (q * (6 * q - 15) + 10);
const mouse = { x: 0, y: 0 }, look = { x: 0, y: 0 };
addEventListener('pointermove', e => { mouse.x = e.clientX / innerWidth * 2 - 1; mouse.y = e.clientY / innerHeight * 2 - 1; });
let hover = 0, poke = -9, diveT = -1, now = 0, last = performance.now();
const enter = $('enter'); for (const [e, v] of [['pointerenter', 1], ['focus', 1], ['pointerleave', 0], ['blur', 0]]) enter.addEventListener(e, () => hover = v);
const ray = new THREE.Raycaster(), hit = e => { const r = canvas.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), camera); if (ray.intersectObject(cashy, true).length) return 'cashy'; if (ray.intersectObject(win).length) return 'door'; };
canvas.addEventListener('click', e => { if (sp < .9) { if (sp < .1) { if (inSlot(e)) poke1(); else $('down').click(); } return; } const h = hit(e); if (h === 'cashy') { poke = now; burst(); } else if (h === 'door') go(); });
canvas.addEventListener('pointermove', e => canvas.style.cursor = sp > .9 ? hit(e) ? 'pointer' : '' : sp < .1 ? 'pointer' : '');
const cityBox = $('city'), cityFrame = $('cityframe');
history.scrollRestoration = 'manual';
const tell = m => cityFrame.contentWindow?.postMessage(m, '*');
let goal = '', backTo = 0, pace = 0;
// In flight the window in Cashy's own scene shows the city. The live city is a whole web page: browsers cannot zoom and cut that out at full
// screen without dropping it for a few frames, which is a blink. So as soon as the name has faded, a live picture of the city takes over (it
// looks exactly the same) and the page itself is put in its final place underneath, where nothing moves it until the landing.
const PU = holeM.uniforms; let shot = null, shots = 0, lag = 0, half = matchMedia('(pointer: coarse)').matches;
function takePhoto() {
  const pic = cityFrame.contentWindow?.cityPicture?.(); if (!pic) return; // the city is not there yet: fly to the page itself
  if (shot && (shot.w !== pic.width || shot.h !== pic.height)) { shot.dispose(); shot = null; }
  if (!shot) { shot = new THREE.CanvasTexture(pic); shot.w = pic.width; shot.h = pic.height; shot.generateMipmaps = false; shot.minFilter = THREE.LinearFilter; PU.map.value = shot; }
  shot.needsUpdate = true; renderer.initTexture(shot); // copied at once: the city canvas is only readable right after it was drawn
}
function livePhoto(dt) { // every frame, or every second one during the flight where that is too much work
  lag = lerp(lag, Math.min(dt, .034), .12); if (lag > .0205) half = true; if (shot && ++shots % (half && !arrived ? 2 : 1) === 0) takePhoto();
}
function showPhoto(x, y, k) {
  if (!PU.on.value) { PU.on.value = 1; renderer.setClearColor('#ffffff', 1); cityBox.style.clipPath = cityFrame.style.transform = 'none'; } // from here on nothing shines through the canvas
  const rx = canvas.width / W, ry = canvas.height / H; PU.high.value = canvas.height; PU.box.value.set(x * rx, y * ry, innerWidth * k * rx, innerHeight * k * ry);
}
function dropPhoto() { PU.on.value = 0; PU.map.value = null; renderer.setClearColor(0, 0); shot?.dispose(); shot = null; }
// Fly into the city. `place` is a building key from the street further down the page.
function go(place = '') {
  if (diveT >= 0) return; goal = place; backTo = scrollY; hover = 1; pace = PRE / .5;
  const t0 = performance.now(), start = () => {
    if (!still && (Math.abs(scrollY - endY()) > 2 || sp < .985) && performance.now() - t0 < 2400) return requestAnimationFrame(start); // let the opening finish instead of cutting to its end
    pace = 0; scrollTo(0, endY()); sp = raw = 1; wake(true);
    const bar = innerWidth - document.documentElement.clientWidth; document.documentElement.classList.add('locked'); app.style.right = bar + 'px'; // the scrollbar goes, its place stays until the city is in front
    diveT = now; app.classList.add('dive'); if (!still) { lag = 0; takePhoto(); } const resized = size(); if (still) arrive(); else if (resized) { act(now, 0); draw(); } };
  if (Math.abs(scrollY - endY()) > 2) scrollTo({ top: endY(), behavior: still ? 'auto' : 'smooth' }); start();
}
document.querySelectorAll('[data-place]').forEach(b => b.addEventListener('click', () => go(b.dataset.place)));
// nothing is drawn while the first screen is out of view
let awake = true, cityUp = true;
function cityOn(on) { if (on !== cityUp) { cityUp = on; tell(on ? 'city:wake' : 'city:sleep'); } }
function wake(on) { if (on === awake || arrived || still) return; awake = on; if (!on) cityOn(false); last = performance.now(); renderer.setAnimationLoop(on ? loop : null); }
new IntersectionObserver(([e]) => { if (diveT < 0) wake(e.isIntersecting); }).observe(openEl);
function arrive() { // no menu, no second click: the city is already running, so just hand over the screen
  arrived = true; if (!shot) renderer.setAnimationLoop(null); app.classList.add('in'); app.style.right = '';
  cityBox.style.clipPath = cityFrame.style.transform = 'none';
  tell('city:arrive'); if (goal) tell('city:go:' + goal); cityFrame.focus({ preventScroll: true });
  history.pushState({ city: 1 }, '', '/based-city/'); }
function land() { renderer.setAnimationLoop(null); dropPhoto(); tell('city:free'); } // the picture has faded: the city page carries on by itself
function leave() { if (diveT < 0) return; tell('city:window'); dropPhoto(); diveT = -1; arrived = false; hover = 0; app.style.right = ''; app.classList.remove('dive', 'in'); document.documentElement.classList.remove('locked'); size(); scrollTo(0, goal ? backTo : endY()); last = performance.now(); if (still) frame(); else renderer.setAnimationLoop(loop); }
enter.addEventListener('click', e => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); go(); });
addEventListener('message', e => { if (e.source === cityFrame.contentWindow && e.data === 'city:exit') history.back(); });
addEventListener('popstate', e => { if (e.state?.city) location.reload(); else leave(); });
addEventListener('message', e => { if (e.source !== cityFrame.contentWindow || e.data !== 'city:ready') return; cityUp = true; if (arrived) { tell('city:arrive'); if (goal) tell('city:go:' + goal); } });
addEventListener('resize', () => { size(); if (arrived) return; if (!still) act(now, 0); draw(); }); // drawn at once: a resized canvas is empty until then

/* ---------- acting ---------- */
// [shoulder x,y,z, elbow x,y,z] for the screen-left arm and the screen-right arm
const POSE = { flip: [[-.18, -.35, -.42], [-1.5, 0, -.12]], hip: [[-.12, -.1, .86], [-.62, 0, -1.78]], show: [[-.35, .5, 1.42], [-.15, .2, .28]] };
const cur = { a: POSE.flip.flat(), b: POSE.hip.flat(), curl: .9 };
const setArm = (A, p) => { A.S.rotation.set(p[0], p[1], p[2]); A.E.rotation.set(p[3], p[4], p[5]); };
const curl = (H, c, th = 0) => { H.f.forEach((f, i) => { f.rotation.x = -c * (1 + i * .06); f.t.rotation.x = -c * 1.15; }); H.th.rotation.x = -.2 - th; };
const T = 2.1; let arrived = false; const tmp = V(0, 0, 0);
// keep the live city page exactly behind the door opening
const cp = V(0, 0, 0), big = $('big');
function fitCity(e) {
  const P = [[-1, 1], [1, 1], [1, 0], [-1, 0]].map(([x, y]) => { cp.set(D.x + x * D.w / 2, D.y + y * D.h, D.z - .2).project(camera); return [(cp.x + 1) / 2 * W, (1 - cp.y) / 2 * H]; });
  const xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), vw = innerWidth, vh = innerHeight, w = x1 - x0, h = y1 - y0;
  const poly = `polygon(${P.map(p => p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + 'px').join(',')})`;
  const dv = diveT >= 0 ? e : 0; // in the billboard the city is zoomed a little and sits low, so the name has the sky to itself
  const k0 = Math.max(w / vw, h / vh) * (wide ? 1.16 : 1.4), k = lerp(k0, 1, dv), cx = lerp((x0 + x1) / 2 - look.x * 14 - w * (wide ? .065 : 0), vw / 2, dv), cy = lerp(y0 + h * (wide ? .5 : .52) + k * vh * (wide ? .13 : .1), vh / 2, dv);
  if (shot && now - diveT > .45) return showPhoto(cx - vw * k / 2, cy - vh * k / 2, k);
  cityBox.style.clipPath = poly; cityFrame.style.transform = `translate(${(cx - vw * k / 2).toFixed(1)}px,${(cy - vh * k / 2).toFixed(1)}px) scale(${k.toFixed(4)})`;
  if (diveT >= 0) return;
  const up = io(clamp((sp - .44) / .32)), sx = Math.max(x0 - 2, -40), sy = Math.max(y0 - 2, -40), sr = Math.min(x1 + 2, W + 40); // never larger than the screen needs
  shutter.style.cssText = `left:${sx}px;top:${sy}px;width:${sr - sx}px;height:${Math.min(y1 + 2, H + 60) - sy}px;transform:translateY(${(-up * 101).toFixed(2)}%);--s:${clamp(1 - e * 1.2).toFixed(3)}`;
  // the name: fills the first screen, ends up in the sky above him
  const tw = lerp(w * (wide ? .7 : .84), wide ? W * .91 : W * .86, e), fs0 = big.fs ||= big.offsetWidth, sc = tw / fs0;
  const capH = big.offsetHeight * sc; big.style.transform = `translate(${lerp((x0 + x1) / 2 + look.x * 8, W / 2, e).toFixed(1)}px,${lerp(y0 + h * .075 + capH / 2, H * (wide ? .33 : .27), e).toFixed(1)}px) scale(${sc.toFixed(4)}) translate(-51.8%,-50%)`;
}
/* ---------- the peephole: Cashy looks at the visitor through a slot in the shutter ----------
   A small scene of its own, drawn over the blue first screen. What he says is in cashy-lines.js. */
const ov = new THREE.Scene(), ovCam = new THREE.PerspectiveCamera(20, 1, .1, 100); ov.environment = scene.environment; ov.environmentIntensity = .6;
{ const a = new THREE.DirectionalLight('#fff7e8', 2.4), b = new THREE.DirectionalLight('#6f86ff', 5); a.position.set(-4, 8, 9); b.position.set(6, 3, -5); ov.add(a, b, new THREE.HemisphereLight('#ffffff', '#cfd6ff', .8)); }
ovCam.position.z = 5 / Math.tan(10 * Math.PI / 180); // the screen is 10 units high at z = 0
const peek = group(ov), peekHead = head.clone(true); peekHead.traverse(o => { if (o.material === lensM) o.material = shinyLens; }); peek.add(peekHead); peekHead.position.set(0, -1.15, 0);
const slotEl = $('peephole'), saidEl = $('said'); let box = [0, 0, 1, 1];

// Each beat: when he starts talking, and what the slot and his head do meanwhile. All times in seconds from the start of the beat.
const beatOf = l => typeof l === 'string' ? { say: l } : l;
const show = { i: 0, t0: 0, beat: null, ready: false, idle: 0, gap: 0, pokes: 0, next: null };
const TALK = say => 1.7 + say.length * .055; // reading time
function plan(b) {
  const at = b.act === 'leave' ? 4.6 : b.act === 'look' ? 1.7 : b.act === 'reopen' ? .75 : .25;
  return { ...b, at, end: at + TALK(b.say) };
}
function nextBeat(t) {
  let b = show.next; show.next = null;
  if (!b && show.i < HELLO.length) b = HELLO[show.i++];
  if (!b) {
    if (show.idle === 2 && !show.late && new Date().getHours() < 5) { show.late = true; b = LATE; }
    else b = IDLE[show.idle++ % IDLE.length];
  }
  show.beat = plan(beatOf(b)); show.t0 = t; show.ready = true;
  // he gets less chatty the longer nothing happens, but answers a "shut" quickly
  show.gap = show.i < HELLO.length || !show.idle ? .35 : show.beat.act === 'shut' ? 2.2 : Math.min(7, 2 + show.idle * .22);
}
const interrupt = say => { show.next = say; show.t0 = -99; };
const st = { here: 0, lean: 0, side: 0, turn: 0, shut: false };
function opening(t, dt) {
  peek.visible = sp < .05 && diveT < 0; if (!peek.visible) { show.left = true; slotEl.style.opacity = saidEl.style.opacity = 0; return; }
  if (show.left && pre < .02) { if (show.ready) interrupt(BACK_TO_TOP); show.left = false; st.here = 0; }
  if (!show.start) show.start = t; if (t - show.start < .9) { st.shut = true; } else if (!show.ready || (pre < .05 && t - show.t0 > show.beat.end + show.gap)) nextBeat(t);
  const b = show.beat, s = b ? t - show.t0 : 0, k = 1 - Math.exp(-dt * 9), slow = 1 - Math.exp(-dt * 4);
  if (b) st.shut = b.act === 'shut' ? s > .1 : b.act === 'reopen' ? s < .2 : false;
  const away = !b || (b.act === 'leave' && s > .7 && s < 3.9) || st.shut, talking = b && s > b.at && s < b.end;
  st.here = lerp(st.here, away ? 0 : 1, k); st.lean = lerp(st.lean, b && b.act === 'lean' && s < b.end ? 1 : 0, slow);
  st.side = lerp(st.side, b && b.act === 'leave' && s < 3.9 ? 1 : 0, slow);
  const w = wide ? Math.min(W * .44, H * .82) : W * .8, h = w * .31, y = H * (wide ? .69 : .56); box = [W / 2 - w / 2, y - h / 2, w, h];
  slotEl.style.cssText = `left:${box[0]}px;top:${box[1]}px;width:${w}px;height:${h}px;opacity:${1 - smooth(.75, 1, pre)}`; slotEl.classList.toggle('open', !st.shut);
  const cover = st.shut ? 0 : smooth(.34, .6, pre), slat = slotEl.firstElementChild; // scrolling away closes the shutter by hand: a timed slide is too slow for a click from the very top, and the dark hole would cut to blue
  slat.style.transition = cover ? 'none' : ''; slat.style.transform = cover ? `translateX(${(-101 * (1 - cover)).toFixed(1)}%)` : '';
  const u = 10 / H, size = w * u * (.5 + st.lean * .16), up = st.here - smooth(.14, .4, pre);
  peek.scale.setScalar(size); peek.position.set(Math.sin(t * .7) * .06 * size + st.side * w * u * .75, (H / 2 - y) * u - (1 - up) * h * u * 1.5 * (1 - st.side * .8) + Math.sin(t * 1.9) * .015 * size + (talking ? Math.abs(Math.sin(t * 9)) * .012 * size : 0), -.9 * size);
  // he watches the pointer; without one he glances around by himself
  const still = Math.abs(mouse.x) + Math.abs(mouse.y) < .02, glance = b && b.act === 'look' && s < 1.7 ? Math.sin(s / 1.7 * Math.PI * 2) * .75 : b && b.act === 'leave' && s < 3.9 ? .7 : still ? Math.sin(t * .9) * .4 : mouse.x * .55;
  st.turn = lerp(st.turn, glance, k * .8); peekHead.rotation.set(still ? 0 : (mouse.y - .4) * .16, st.turn - .1, .04 - st.turn * .08);
  const txt = talking ? b.say : ''; if (txt && saidEl.textContent !== txt) { saidEl.textContent = txt; saidEl.classList.remove('pop'); void saidEl.offsetWidth; saidEl.classList.add('pop'); }
  saidEl.style.left = (wide ? W / 2 + w * .16 : W / 2 - w / 2) + 'px'; saidEl.style.top = box[1] + h + (wide ? 16 : 20) + 'px'; saidEl.style.opacity = txt ? 1 - smooth(.1, .3, pre) : 0; if (!txt) saidEl.classList.remove('pop');
}
function drawOpening() {
  if (pre > .6) return; ovCam.aspect = W / H; ovCam.updateProjectionMatrix(); renderer.autoClear = false; renderer.setScissorTest(true); renderer.setScissor(box[0], H - box[1] - box[3], box[2], box[3]);
  renderer.setClearColor('#04042a', 1); renderer.clear(); renderer.setClearColor(0, 0); renderer.render(ov, ovCam); renderer.setScissorTest(false); renderer.autoClear = true;
}
const inSlot = e => { const r = canvas.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return x > box[0] && x < box[0] + box[2] && y > box[1] && y < box[1] + box[3]; };
function poke1() { const say = POKES[Math.min(show.pokes++, POKES.length - 1)]; interrupt(say); if (show.pokes >= POKES.length) { show.pokes = 0; setTimeout(() => { if (scrollY < 40) $('down').click(); }, 1500); } }
{ let hid = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) hid = Date.now(); else if (hid && Date.now() - hid > 8000 && show.ready && show.i >= HELLO.length && pre < .05) interrupt(BACK_TO_TAB); }); }
new ResizeObserver(() => { big.fs = 0; if (still && last) draw(); }).observe(big);
function act(t, dt) {
  const d = diveT >= 0 ? t - diveT : -1, k = 1 - Math.exp(-dt * 7), pt = t - poke, inn = clamp((sp - .55) / .37), hop = inn < 1 ? Math.abs(Math.sin(inn * Math.PI * 3)) * (1 - inn * .45) : 0, jump = Math.max(hop * .8, pt < .75 ? Math.sin(pt / .75 * Math.PI) : 0);
  const was = raw; raw = still0 || d >= 0 ? 1 : lerp(raw, scrolled(), 1 - Math.exp(-dt * 11)); if (pace) { raw = Math.min(raw, was + dt * pace); if (raw >= PRE) pace += dt * 8; } // a click from the very top: half a second for the peephole to close (faster is a flicker), then gently up to speed
  if (raw > .9985) raw = 1; if (raw < .0015 && !pace) raw = 0;
  pre = clamp(raw / PRE); sp = clamp((raw - PRE) / (1 - PRE)); cityOn(awake && (sp > .3 || d >= 0)); opening(t, dt);
  app.style.setProperty('--c', smooth(.84, .98, sp).toFixed(3)); app.style.setProperty('--h', (1 - smooth(0, .5, pre)).toFixed(3)); app.classList.toggle('set', sp > .84); cashy.visible = coin.visible = inn > 0;
  const beat = Math.sin(t * 3), sway = Math.sin(t * 1.5);
  cashy.position.set(-(1 - inn) * (D.w / 2 + 2.6), jump * .95, .7); cashy.rotation.y = .1 + smooth(0, .25, 1 - inn) * 1.05 + (pt < .75 ? smooth(0, .75, pt) * 6.283 : 0) + (d > 0 ? smooth(0, .5, d) * .35 : 0);
  if (d > 0) cashy.position.x -= smooth(.25, 1.1, d) * 1.5;
  hips.position.set(sway * .035, 1.5 + beat * .012, 0); hips.rotation.z = sway * .03; chest.rotation.y = -sway * .04; chest.scale.y = 1 + beat * .006;
  for (const l of legs) { l.L.rotation.x = jump * .5 * l.s; l.L.position.x = l.s * .3 + sway * .018; } legs[1].F.rotation.x = d < 0 ? -Math.max(0, Math.sin(t * 6)) * .16 : 0;
  // coin toss
  const c = (t % T) / T, up = c < .62 ? c / .62 : -1, hgt = up >= 0 ? 4 * up * (1 - up) : 0, dip = up < 0 ? Math.sin((c - .62) / .38 * Math.PI) : 0;
  const s = clamp(hover || d >= 0 ? 1 : 0); const ga = POSE.flip.flat(), gb = (s ? POSE.show : POSE.hip).flat();
  cur.a = cur.a.map((v, i) => lerp(v, ga[i], k)); cur.b = cur.b.map((v, i) => lerp(v, gb[i], k)); cur.curl = lerp(cur.curl, s ? .12 : 1.25, k);
  const a = cur.a.slice(); a[3] += dip * .2 - (up >= 0 && up < .15 ? .22 * (1 - up / .15) : 0); setArm(arms[0], a); setArm(arms[1], cur.b); arms[0].H.rotation.set(.1, 0, 0); curl(arms[0].H, .32, .1); arms[1].H.rotation.set(0, s ? -.5 : 0, 0); curl(arms[1].H, cur.curl);
  cashy.updateMatrixWorld(true); tmp.set(0, -.2, .15); arms[0].H.localToWorld(tmp); coin.position.set(tmp.x, tmp.y + .03 + hgt * 1.35, tmp.z); coinSpin.rotation.x = up >= 0 ? up * 6.283 * 3 : 0; coinSpin.rotation.z = up >= 0 ? .25 * hgt : 0;
  // head follows the pointer, or glances at the door
  look.x = lerp(look.x, s ? .75 : mouse.x * .5 - .1, k * .7); look.y = lerp(look.y, s ? -.05 : mouse.y * .2 - hgt * .07, k * .7);
  head.rotation.set(look.y + .02, look.x - .12, -look.x * .1 + sway * .02 + .03);
  BP.forEach((b, i) => { b.v.y -= 9 * dt; b.v.multiplyScalar(1 - dt * 1.1); b.p.addScaledVector(b.v, dt); b.r.x += dt * 5; b.r.y += dt * 3; const o = act.o ||= new THREE.Object3D(); o.position.copy(b.p); o.rotation.set(b.r.x, b.r.y, b.r.z); o.updateMatrix(); bills.setMatrixAt(i, o.matrix); }); bills.instanceMatrix.needsUpdate = true;
  // camera
  const e = d >= 0 ? io(clamp((d - .15) / 1.75)) : 1 - io(clamp(sp / .6)), cy = D.y + D.h / 2, aim = V(0, 2.45, 0);
  camera.position.set(lerp(aim.x + look.x * .9, D.x, Math.min(1, e * 1.5)), lerp(2.6 - look.y * .5, cy, e), lerp(dist, D.z + .9, e)); aim.lerp(V(D.x, cy, D.z), Math.min(1, e * 1.4)); camera.lookAt(aim); camera.fov = lerp(27, d >= 0 ? 62 : 90, e * e);
  camera.setViewOffset(W, H, 0, (H - U) / 2 * (1 - Math.min(1, e * 1.5)), W, H); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
  if (!arrived) fitCity(e);
  if (d >= 0) livePhoto(dt);
  if (d > 1.9 && !arrived) arrive(); else if (arrived && shot && d > 2.45) land();
}
function draw() { renderer.render(scene, camera); if (peek.visible) drawOpening(); if (!draw.ok) { draw.ok = 1; app.classList.add('ready'); document.documentElement.classList.remove('flat'); } }
const loop = t => { if (!document.hidden) frame(t); };
function frame(ts = performance.now()) { const dt = Math.min(.05, (ts - last) / 1000); last = ts; now += dt; act(now, dt); draw(); }
size();
if (still) { now = .5; for (let i = 0; i < 40; i++) act(.5, .05); draw(); }
else {
  // The first picture of Cashy and the window is slow to make. Do it now, behind the closed shutter, and not when he hops in.
  const warm = camera.clone(); warm.clearViewOffset(); warm.position.set(0, 3, 24); warm.lookAt(0, 2.4, 0); cashy.visible = coin.visible = true; cashy.position.set(0, 0, .7); coin.position.set(0, 3, 2); scene.updateMatrixWorld(true); renderer.render(scene, warm);
  renderer.setAnimationLoop(loop);
}

