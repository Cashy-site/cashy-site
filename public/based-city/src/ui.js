// Cards, City Guide, Payday counter, entrance and picking.
import * as THREE from 'three';
import { reduceMotion, renderer, camera, HOME_POS, HOME_TGT, controls, app, hooks } from './core.js';
import { labels, PLACES, BY_KEY } from './world.js';
import { guideTower } from './buildings/guide.js';
import { cashy } from './cashy.js';
import { throwStocks } from './payday.js';
import { setFollow, setTour, tweenTo, flyTo } from './camera.js';

// ---------- Selection and the City Guide ----------
const info = document.getElementById('info'), guide = document.getElementById('guide'), guideBtn = document.getElementById('guide-btn');
function closeInfo() {
  info.hidden = true;
  for (const l of labels) l.el.classList.remove('is-active');
}
function setGuide(on) { guide.hidden = !on; guideBtn.setAttribute('aria-expanded', String(on)); }
// Open a place's card. Every field of its text is optional: no link means no button.
// fromCity: the visitor clicked the building or its label in the 3D view (not the guide list).
// A place with "openOnClick" then also opens its https link in a new tab (the Based Bank).
function select(g, fromCity = false) {
  if (g === guideTower) { closeInfo(); setGuide(true); flyTo(g); return; }
  if (innerWidth < 720) setGuide(false);
  const d = g.userData.info || {};
  document.getElementById('info-name').textContent = d.name || '';
  const tag = document.getElementById('info-tag');
  tag.textContent = d.tag || ''; tag.style.visibility = d.tag ? '' : 'hidden';
  document.getElementById('info-text').textContent = d.text || '';
  document.getElementById('info-with-wrap').hidden = !d.withCashy;
  document.getElementById('info-with').textContent = d.withCashy || '';
  const link = document.getElementById('info-link'), play = document.getElementById('info-play');
  link.hidden = !d.link; if (d.link) { link.href = d.link; link.textContent = (d.linkLabel || 'Visit website') + ' ↗'; }
  play.hidden = !d.play; if (d.play) play.href = d.play;
  document.getElementById('info-actions').hidden = !d.link && !d.play;
  info.hidden = false;
  for (const l of labels) l.el.classList.toggle('is-active', l.owner === g);
  if (fromCity && d.openOnClick && /^https:\/\//.test(d.link || '')) window.open(d.link, '_blank', 'noopener');
}
// ---------- Flying to a building ----------
// The camera rises over the roofs first, then comes down facing the front door, so it never cuts through the tower.
function landAt(g) {
  setFollow(false); setTour(false);
  const box = new THREE.Box3().setFromObject(g), c = box.getCenter(new THREE.Vector3()), s = box.getSize(new THREE.Vector3());
  const front = new THREE.Vector3(0.35, 0, 1).normalize().applyQuaternion(g.getWorldQuaternion(new THREE.Quaternion()));
  const d = Math.max(9, Math.max(s.x, s.y, s.z) * 2.3), above = c.clone().addScaledVector(front, 14); above.y = 46;
  tweenTo(above, c.clone(), 1.1, 'inout', () => { const p = c.clone().addScaledVector(front, d * 0.9); p.y = c.y + d * 0.34; tweenTo(p, c.clone(), 1.3, 'out'); });
}
document.getElementById('info-close').addEventListener('click', closeInfo);
guideBtn.addEventListener('click', () => { if (guide.hidden && innerWidth < 720) closeInfo(); setGuide(guide.hidden); });
document.getElementById('guide-close').addEventListener('click', () => setGuide(false));
// the guide list: clicking a place moves the camera to it and opens its card
// [key, kind, optional one-line description]
const GUIDE_ITEMS = [['tower', 'Cashy × NVDA'], ['feel', 'Partner'], ['ipod', 'Partner'], ['pet', 'Future neighbour'], ['factory', 'How it works'], ['arcade', 'Now playing', 'Three games, weekly prizes.'],
  ['bank', 'Now open', 'Turn forgotten dust on Base into $CASHY.'],
  ['bar', 'Leisure'], ['stadium', 'Leisure'], ['datacentre', 'Industrial'], ['station', 'Transport'], ['pier', 'Harbour'], ['cashy', 'Mascot']];
{
  const ul = document.getElementById('guide-list'); ul.textContent = '';
  for (const [key, kind, desc] of GUIDE_ITEMS) {
    const g = BY_KEY[key]; if (!g) continue;
    const li = document.createElement('li'), b = document.createElement('button'), s = document.createElement('span');
    b.type = 'button'; b.textContent = (g.userData.info || {}).name || key; s.textContent = kind;
    b.appendChild(s);
    if (desc) { const sm = document.createElement('small'); sm.textContent = desc; b.appendChild(sm); b.classList.add('has-desc'); }
    b.addEventListener('click', () => { select(g); if (g === cashy) setFollow(true); else landAt(g); });
    li.appendChild(b); ul.appendChild(li);
  }
}

// ---------- Paid to holders ----------
// The same figure as on the home page. It is updated by hand in /data/numbers.json (see README).
fetch(new URL('../../data/numbers.json', import.meta.url)).then((r) => r.json()).then(({ paidUsd, paidAsOf }) => {
  if (!(paidUsd > 0)) return;
  document.getElementById('paid').textContent = `$${Math.floor(paidUsd).toLocaleString('en-US')}`;
  document.getElementById('paid-date').textContent = `as of ${new Date(`${paidAsOf}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}`;
}).catch(() => {});

// ---------- The Payday show: certificates over the streets. A show only, it stands for no real payout. ----------
const toast = document.getElementById('toast');
let toastTimer;
function runPayday(byHand = false) {
  if (byHand) {
    toast.textContent = 'It’s raining $NVDA. Real Paydays come about once a day.';
    toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
  }
  throwStocks(reduceMotion ? 12 : 40);
  app.flash = 1;
}
document.getElementById('payday').addEventListener('click', () => runPayday(true));

// ---------- Entrance ----------
const intro = document.getElementById('intro');
let introTimers = [], replay = false;
function endIntro() {
  introTimers.forEach(clearTimeout); introTimers = [];
  intro.classList.add('out');
  introTimers.push(setTimeout(() => { intro.hidden = true; }, 900));
  // glide down from above the city. The zoom limit is lifted for the glide and set again when it lands.
  controls.maxDistance = Infinity;
  camera.position.set(HOME_POS.x * 0.35, 150, HOME_POS.z * 0.35 + 0.1);
  controls.target.set(0, 0, 0);
  tweenTo(HOME_POS.clone(), HOME_TGT.clone(), 2.6, 'out', () => { app.introActive = false; controls.enabled = !app.touring; controls.maxDistance = app.homeDist; });
}
function playIntro() {
  setFollow(false); setTour(false); setGuide(false); closeInfo();
  if (reduceMotion) { intro.hidden = true; return; }
  app.introActive = true; controls.enabled = false;
  intro.hidden = false; intro.classList.remove('out');
  // restart the CSS animations
  intro.querySelectorAll('.intro-eyebrow, .intro-title .word span, .intro-bar i, .intro-skip').forEach((el) => { el.style.animationName = 'none'; void el.offsetWidth; el.style.animationName = ''; });
  // The entrance lasts 2.3 s from page load. On a slow device, building the city can take longer than that,
  // so the first time it still stays up for a moment after the city is ready instead of vanishing at once.
  introTimers.push(setTimeout(endIntro, replay ? 2300 : Math.max(700, 2300 - performance.now())));
  replay = true;
}
document.getElementById('intro-skip').addEventListener('click', endIntro);
document.getElementById('replay').addEventListener('click', playIntro);

// ---------- Picking: tap a building or the ground ----------
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
let downAt = null;
renderer.domElement.addEventListener('pointerdown', (e) => { downAt = [e.clientX, e.clientY]; if (!app.introActive) app.flyTween = null; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (app.introActive || !downAt || Math.hypot(e.clientX - downAt[0], e.clientY - downAt[1]) > 6) return;
  ptr.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ray.setFromCamera(ptr, camera);
  const hits = ray.intersectObjects(PLACES, true);
  for (const h of hits) {
    let o = h.object;
    while (o && !o.userData.info) o = o.parent;
    if (o) { select(o, true); return; }
  }
  closeInfo();
});

// The home page can send the visitor straight to one building ("city:go:bank").
addEventListener('message', (e) => {
  if (e.source !== window.parent || window.parent === window) return;
  const key = /^city:go:(\w+)$/.exec(e.data)?.[1];
  if (key && BY_KEY[key]) { select(BY_KEY[key]); landAt(BY_KEY[key]); }
  if (e.data === 'city:window') { // back on the home page: show the whole city again
    setFollow(false); setTour(false); setGuide(false); closeInfo(); app.flyTween = null;
    camera.position.copy(HOME_POS); controls.target.copy(HOME_TGT);
  }
});

hooks.select = select;
hooks.escape = () => { closeInfo(); setGuide(false); };

export { runPayday, playIntro };
