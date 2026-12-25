// Entry point: the render loop.
import * as THREE from 'three';
import { reduceMotion, renderer, labelRenderer, scene, sun, camera, controls, app, tickers, CASHY_GREEN } from './core.js';
import { WIN, glowMat } from './materials.js';
import { waterTex, updateLabels, buildScatter } from './world.js';
import './data.js';
import { tower } from './buildings/tower.js';
import { tickerTex } from './buildings/feel.js';
import { ipod } from './buildings/ipod.js';
import { guideTower } from './buildings/guide.js';
import { updateFactory } from './buildings/chipFactory.js';
import { drawArcade } from './buildings/arcade.js';
import './buildings/bank.js';
import './buildings/bar.js';
import './buildings/generic.js';
import './buildings/stadium.js';
import './buildings/petStore.js';
import './buildings/dataCentre.js';
import './buildings/station.js';
import './buildings/pier.js';
import { updateOutskirts } from './outskirts.js';
import { updateTrain } from './monorail.js';
import { updateTraffic } from './traffic.js';
import { cashy, updateCashy } from './cashy.js';
import { updateStocks } from './payday.js';
import { fitHome, tourCurve, keyboardFly, clampView, updateFly } from './camera.js';
import { runPayday, glideIn } from './ui.js';
import { windowed, skipFrame } from './window.js';

// ---------- Loop ----------
let nextAuto = 7, winkAt = 4, arcadeAcc = 0;
const clock = new THREE.Clock(); let t = 0;   // our own time: it stands still while nothing is drawn, so nothing jumps afterwards
const WHITE = new THREE.Color(0xffffff);
const followTarget = new THREE.Vector3(), delta = new THREE.Vector3();
// While a visitor flies in from the home page, the home page shows a picture of the city and this page stands still underneath it.
// cityPicture() draws that picture, stops the city and hands the canvas over, all in one go, so both show exactly the same moment.
let flying = false;
if (window.name === 'city-window') {
  window.cityPicture = () => { flying = true; renderer.render(scene, camera); return renderer.domElement; };
  addEventListener('message', (e) => { if (e.source === window.parent && /^city:(arrive|window)$/.test(e.data)) flying = false; });
}
function tick() {
  if (skipFrame() || flying) { requestAnimationFrame(tick); return; }
  const dt = Math.min(clock.getDelta(), 0.05);
  t += dt;
  updateTraffic(dt, t);
  updateCashy(dt, t);
  updateStocks(dt, t);
  updateOutskirts(t, reduceMotion);
  if (!reduceMotion) {
    updateTrain(dt);
    WIN.time.value = t;
    updateFactory(dt, t);
    for (const f of tickers) f(dt, t);
    waterTex.offset.x = t * 0.004; waterTex.offset.y = t * 0.0025;
    tickerTex.offset.x = (t * 0.035) % 1;
    guideTower.userData.beam.rotation.y = t * 0.5;
    guideTower.userData.sign.position.y = 13.1 + Math.sin(t * 1.6) * 0.18;
    arcadeAcc += dt; if (arcadeAcc > 0.08) { drawArcade(arcadeAcc, t); arcadeAcc = 0; }
    if (t > winkAt) { ipod.userData.screen.map = ipod.userData.faces[1]; if (t > winkAt + 0.35) { ipod.userData.screen.map = ipod.userData.faces[0]; winkAt = t + 3 + Math.random() * 4; } }
  }
  app.flash = Math.max(0, app.flash - dt * 0.8);
  // the tower's chip: the core pulses, and everything green on the tower flashes white on Payday
  tower.userData.core.scale.setScalar(1 + app.flash * 0.3 + (reduceMotion ? 0 : 0.04 * Math.sin(t * 3)));
  tower.userData.halo.scale.setScalar(4.4 + app.flash * 6);
  tower.userData.glow.color.set(CASHY_GREEN).lerp(WHITE, app.flash * 0.85);
  glowMat.color.setRGB(0.55 + 0.45 * app.flash, 0.55 + 0.45 * app.flash, 1);

  if (windowed()) nextAuto = t + 12;   // no show in the first seconds after someone flies in
  if (!reduceMotion && !app.arriving && !windowed() && t > nextAuto) { runPayday(); nextAuto = t + 14; }

  if (app.touring) {
    app.tourU = (app.tourU + dt / 70) % 1;
    camera.position.copy(tourCurve.getPointAt(app.tourU));
    camera.lookAt(tourCurve.getPointAt((app.tourU + 0.02) % 1));
  } else {
    if (app.following) {
      followTarget.copy(cashy.position); followTarget.y += 2;
      delta.subVectors(followTarget, controls.target).multiplyScalar(Math.min(1, dt * 4));
      controls.target.add(delta); camera.position.add(delta);
    }
    keyboardFly(dt);
    updateFly(dt);
    if (!app.arriving) clampView();
    controls.update();
  }
  updateLabels();
  renderer.render(scene, camera);
  labelRenderer.render(scene, camera);
  requestAnimationFrame(tick);
}
drawArcade(0.1, 0);
buildScatter();
// Shadows are drawn once: only things that never move cast them, so the shadow map does not need a second pass every frame.
sun.shadow.autoUpdate = false; sun.shadow.needsUpdate = true;
if (!windowed()) glideIn();
else { updateLabels(); renderer.render(scene, camera); labelRenderer.render(scene, camera); }   // the first picture is slow to make: do it now, not when the shutter opens
tick();
document.body.classList.add('live');
if (window.parent !== window) window.parent.postMessage('city:ready', '*');   // the home page repeats its last message if the visitor was faster

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight); labelRenderer.setSize(innerWidth, innerHeight);
  fitHome();   // the start view and the zoom limit follow the window
  renderer.render(scene, camera);   // a resized canvas is empty until it is drawn again
});
