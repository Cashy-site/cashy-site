// Landmark: Based Bank. Open in preview at bank.cashy.world: a lit door and a NOW OPEN · PREVIEW board out front.
// Clicking the building opens the bank in a new tab ("openOnClick" in data/base-city.json).
import * as THREE from 'three';
import { canvasTex, signTex, put } from '../core.js';
import { topMat, plainWhite, block, solid, glowSprite } from '../materials.js';
import { addLabel, place, roof } from '../world.js';
import { INFO } from '../data.js';
import { SITES } from '../plan.js';

// ---------- Landmark: Bank (a small temple) ----------
const bank = new THREE.Group();
{
  [[4.2, 0], [3.95, 0.18], [3.7, 0.36]].forEach(([w, y]) => put(bank, block(w, 0.18, w * 0.86, false), 0, y + 0.09, 0));
  put(bank, block(2.5, 2.4, 2.0, 2), 0, 0.54 + 1.2, 0);
  const colGeo = new THREE.CylinderGeometry(0.12, 0.14, 2.4, 12), capGeo = new THREE.BoxGeometry(0.34, 0.1, 0.34);
  const cols = [];
  for (let i = 0; i < 6; i++) { cols.push([-1.6 + i * 0.64, 1.38], [-1.6 + i * 0.64, -1.38]); }
  for (let i = 1; i < 4; i++) { cols.push([-1.6, -1.38 + i * 0.69], [1.6, -1.38 + i * 0.69]); }
  for (const [x, z] of cols) {
    const c = new THREE.Mesh(colGeo, plainWhite); c.castShadow = true; put(bank, c, x, 0.54 + 1.2, z);
    put(bank, new THREE.Mesh(capGeo, plainWhite), x, 0.54 + 2.45, z);
  }
  put(bank, block(3.7, 0.34, 3.2, false), 0, 0.54 + 2.4 + 0.27, 0);
  const tri = new THREE.Shape(); tri.moveTo(-1.85, 0); tri.lineTo(1.85, 0); tri.lineTo(0, 0.95); tri.closePath();
  const ped = new THREE.ExtrudeGeometry(tri, { depth: 3.2, bevelEnabled: false }); ped.translate(0, 0, -1.6);
  put(bank, solid(ped, [topMat, plainWhite]), 0, 0.54 + 2.4 + 0.44, 0);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.26), new THREE.MeshBasicMaterial({ map: signTex('BASED BANK', { w: 512, h: 88, bg: '#ffffff', fg: '#0000ff', font: 'bold 52px Georgia, serif' }) }));
  put(bank, sign, 0, 0.54 + 2.4 + 0.27, 1.61);
  // a warm, lit doorway in the cella
  put(bank, new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.5), new THREE.MeshBasicMaterial({ color: 0xfff6d8 })), 0, 0.54 + 0.75, 1.005);
  put(bank, new THREE.Mesh(new THREE.PlaneGeometry(0.96, 0.1), new THREE.MeshBasicMaterial({ color: 0x0000ff })), 0, 0.54 + 1.56, 1.006);
  const warm = glowSprite(1.8, 0.45); warm.material.color.set(0xfff0c0); put(bank, warm, 0, 0.9, 1.5);
  // the NOW OPEN · PREVIEW board on the steps
  const board = new THREE.Group();
  const boardTex = canvasTex(160, 200, (g, w, h) => {
    g.fillStyle = '#0000ff'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#ffffff'; g.lineWidth = 6; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = 'bold 34px Arial, sans-serif'; g.fillText('NOW', w / 2, 44); g.fillText('OPEN', w / 2, 80);
    g.fillStyle = '#c7c7ff'; g.font = 'bold 22px Arial, sans-serif'; g.fillText('·', w / 2, 106);
    g.fillStyle = '#a9dd8c'; g.font = 'bold 26px Arial, sans-serif'; g.fillText('PREVIEW', w / 2, 132);
    g.fillStyle = '#c7c7ff'; g.font = '500 13px "JetBrains Mono", "Courier New", monospace'; g.fillText('DUST → $CASHY', w / 2, 168);
  });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(0.56, 0.7), new THREE.MeshBasicMaterial({ map: boardTex, side: THREE.DoubleSide }));
  for (const s of [1, -1]) { const f = face.clone(); f.position.set(0, 0.36, 0.1 * s); f.rotation.x = -0.28 * s; if (s < 0) f.rotation.y = Math.PI; board.add(f); }
  board.position.set(1.35, 0.54, 2.0); board.rotation.y = -0.35;
  bank.add(board);
  addLabel(bank, 'Based Bank', 5.6);
}
place(bank, ...SITES.bank, INFO.bank, 'bank');
roof(bank, 0, 0, 4.33, 0.05);
