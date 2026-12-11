// Landmark: Based Bar. A low after-hours bar in plum and neon pink: a wide sign board, two glowing pink windows,
// an open door with a lit frame and a small OPEN sign. Where Based City's citizens unwind.
import * as THREE from 'three';
import { canvasTex, put, tickers } from '../core.js';
import { solid, glowSprite } from '../materials.js';
import { addLabel, place, roof } from '../world.js';
import { INFO } from '../data.js';
import { SITES } from '../plan.js';

const bar = new THREE.Group();
const W = 3.4, D = 2.4, H = 2.2, ZC = -0.3, F = ZC + D / 2;   // F: the front wall
const PINK = 0xf4a6d7, PLUM = 0x3b2a5e, PLUM_DARK = 0x2a1d47;
const wallMat = new THREE.MeshStandardMaterial({ color: PLUM, roughness: .7 });
const trimMat = new THREE.MeshStandardMaterial({ color: 0x5a4386, roughness: .6 });
const darkMat = new THREE.MeshStandardMaterial({ color: PLUM_DARK, roughness: .6 });
const neonMat = new THREE.MeshBasicMaterial({ color: PINK });
const edgePink = new THREE.LineBasicMaterial({ color: 0x9a6fc4 });
function box(w, h, d, mat) {
  const g = new THREE.BoxGeometry(w, h, d), m = new THREE.Mesh(g, mat);
  m.castShadow = true; m.receiveShadow = true;
  m.add(new THREE.LineSegments(new THREE.EdgesGeometry(g), edgePink));
  return m;
}
// the sign board: BASED BAR over BASED CITY / AFTER HOURS
const signMat = new THREE.MeshBasicMaterial({
  map: canvasTex(512, 128, (g, w, h) => {
    g.fillStyle = '#1b1442'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#9a6fc4'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8);
    g.fillStyle = '#f7a8b8'; for (const x of [22, w - 22]) { g.beginPath(); g.arc(x, h / 2, 6, 0, Math.PI * 2); g.fill(); }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = '#ff8fd6'; g.shadowBlur = 14;
    g.fillStyle = '#ffd6f5'; g.font = 'bold 62px Arial, sans-serif'; g.fillText('BASED  BAR', w / 2, 52);
    g.shadowBlur = 0;
    g.fillStyle = '#e6e6ff'; g.font = '500 20px "JetBrains Mono", "Courier New", monospace'; g.fillText('BASED CITY  /  AFTER HOURS', w / 2, 100);
  }),
});
// a pink window with dark mullions: 4 x 2 panes
const winTex = canvasTex(128, 96, (g, w, h) => {
  g.fillStyle = '#c96e98'; g.fillRect(0, 0, w, h);
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,190,225,.55)'); gr.addColorStop(1, 'rgba(120,40,90,.25)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#3b2a5e';
  g.fillRect(0, 0, w, 5); g.fillRect(0, h - 5, w, 5); g.fillRect(0, 0, 5, h); g.fillRect(w - 5, 0, 5, h);
  g.fillRect(0, h / 2 - 3, w, 6); for (const x of [w * 0.25, w * 0.5, w * 0.75]) g.fillRect(x - 3, 0, 6, h);
});
const winMat = new THREE.MeshStandardMaterial({ map: winTex, emissive: 0xffffff, emissiveMap: winTex, emissiveIntensity: 0.85, roughness: .4 });
{
  // the building, the cornice and a low roof parapet
  put(bar, box(W, H, D, wallMat), 0, H / 2, ZC);
  put(bar, box(W + 0.22, 0.18, D + 0.22, trimMat), 0, H + 0.09, ZC);
  put(bar, box(W * 0.8, 0.16, D * 0.7, darkMat), 0, H + 0.26, ZC - 0.1);
  // the sign board on a frame
  put(bar, box(2.5, 0.68, 0.08, trimMat), 0, H - 0.5, F + 0.04);
  put(bar, new THREE.Mesh(new THREE.PlaneGeometry(2.36, 0.58), signMat), 0, H - 0.5, F + 0.085);
  // two windows
  for (const x of [-1.12, 1.12]) {
    put(bar, box(0.98, 0.84, 0.06, darkMat), x, 0.78, F + 0.03);
    put(bar, new THREE.Mesh(new THREE.PlaneGeometry(0.88, 0.74), winMat), x, 0.78, F + 0.065);
  }
  // the door: a lit pink frame, a glowing interior and the door swung open
  const DW = 0.78, DH = 1.18;
  put(bar, new THREE.Mesh(new THREE.PlaneGeometry(DW, DH), new THREE.MeshBasicMaterial({ color: 0x8e4f86 })), 0, DH / 2, F + 0.01);
  for (const x of [-DW / 2 - 0.04, DW / 2 + 0.04]) put(bar, new THREE.Mesh(new THREE.BoxGeometry(0.07, DH + 0.06, 0.07), neonMat), x, DH / 2, F + 0.04);
  put(bar, new THREE.Mesh(new THREE.BoxGeometry(DW + 0.32, 0.06, 0.24), trimMat), 0, DH + 0.1, F + 0.1);
  put(bar, new THREE.Mesh(new THREE.BoxGeometry(DW + 0.18, 0.04, 0.05), neonMat), 0, DH + 0.06, F + 0.2);
  const door = new THREE.Group();
  const leaf = box(DW * 0.92, DH - 0.04, 0.05, darkMat); leaf.position.set(DW * 0.46, 0, 0); door.add(leaf);
  const inset = new THREE.Mesh(new THREE.PlaneGeometry(DW * 0.62, DH * 0.6), new THREE.MeshBasicMaterial({ color: 0x6b3f78 })); inset.position.set(DW * 0.46, 0.05, 0.03); door.add(inset);
  const openSign = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.11), new THREE.MeshBasicMaterial({
    map: canvasTex(128, 44, (g, w, h) => {
      g.fillStyle = '#1b1442'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#b3e198'; g.font = 'bold 28px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('OPEN', w / 2, h / 2 + 1);
    }),
  }));
  openSign.position.set(DW * 0.46, 0.18, 0.032); door.add(openSign);
  door.position.set(-DW / 2, DH / 2, F + 0.02); door.rotation.y = -1.05;   // hinged on the left, swung outwards
  bar.add(door);
  // a pool of pink light spilling out of the door
  const spill = glowSprite(2.2, 0.55); spill.material.color.set(PINK); put(bar, spill, 0, 0.5, F + 0.5);
  // a lamp at each end of the sign
  for (const x of [-1.32, 1.32]) put(bar, new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), new THREE.MeshBasicMaterial({ color: 0xf7a8b8 })), x, H - 0.5, F + 0.12);
  // a sidewalk mat and two stools by the door
  put(bar, new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.02, 0.5), new THREE.MeshStandardMaterial({ color: 0x5a4386, roughness: .9 })), 0, 0.01, F + 0.32);
  for (const x of [-1.5, 1.5]) {
    put(bar, solid(new THREE.CylinderGeometry(0.15, 0.15, 0.05, 14), neonMat, false), x, 0.48, F + 0.42);
    put(bar, new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.04, 0.46, 6), darkMat), x, 0.23, F + 0.42);
  }

  bar.rotation.y = Math.PI / 4;
  addLabel(bar, 'Based Bar', H + 1.4);
}
place(bar, ...SITES.bar, INFO.bar, 'bar');
roof(bar, 0, ZC - 0.1, H + 0.34, 0.5);

// the sign hums: a slow neon flicker, with a quick stutter now and then
let stutter = 0;
tickers.push((dt, t) => {
  if (stutter <= 0 && Math.random() < dt * 0.08) stutter = 0.35;
  stutter -= dt;
  const s = stutter > 0 ? (Math.sin(t * 60) > 0 ? 0.55 : 1) : 0.92 + 0.08 * Math.sin(t * 2.3);
  signMat.color.setScalar(s); neonMat.color.set(PINK).multiplyScalar(s);
});

export { bar };
