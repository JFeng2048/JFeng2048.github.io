import './style.css';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { createSky, createGround, createGiants, HORIZON } from './world/environment.js';
import { buildCover } from './world/cover.js';
import { buildEditor } from './world/editor.js';
import { buildMuseum } from './world/museum.js';
import { buildClocks } from './world/clocks.js';
import { buildRoom } from './world/room.js';
import { buildGhosts } from './world/ghosts.js';
import { buildClassifieds } from './world/classifieds.js';
import { buildMasthead } from './world/masthead.js';
import { initUI } from './ui.js';

/* Each "station" is a spread of the magazine: where the scene lives and how the camera frames it
   (camera offset left/right leaves room for the paper leaf on the opposite side). */
const STATIONS = [
  { build: buildCover, c: [0, 0, 0], cam: [0, 5.5, 27], look: [0, 7.8, 0] },
  { build: buildEditor, c: [-72, 0, -62], cam: [-5.5, 7, 15.5], look: [-5.5, 6.4, 0] },
  { build: buildMuseum, c: [15, 0, -135], cam: [8, 11, 28], look: [7.5, 4.8, 0] },
  { build: buildClocks, c: [-30, 0, -205], cam: [-6.5, 5.8, 17.5], look: [-6.2, 3, 0] },
  { build: buildRoom, c: [30, 0, -275], cam: [6.5, 6.5, 20], look: [6, 3.4, 0] },
  { build: buildGhosts, c: [-20, 0, -345], cam: [-5.5, 6.5, 24], look: [-5.2, 6, 0] },
  { build: buildClassifieds, c: [20, 0, -415], cam: [14, 6, 34], look: [14, 15, 0] },
  { build: buildMasthead, c: [0, 0, -485], cam: [-4.5, 6.5, 21], look: [-4.2, 6.6, 0] },
];

const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(HORIZON, 48, 175);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.4;

const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 0.1, 3000);
camera.position.set(0, 6, 27);

const sky = createSky();
scene.add(sky, createGround());

const hemi = new THREE.HemisphereLight(0xe4edf5, 0xdcc6a8, 1.35);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0dc, 2.6);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -34, right: 34, top: 34, bottom: -34, near: 1, far: 160 });
sun.shadow.bias = -0.0004;
sun.shadow.normalBias = 0.03;
scene.add(sun, sun.target);
const SUN_OFFSET = new THREE.Vector3(-42, 30, -6);

/* ── shared context for scene modules ── */
const ui = initUI({
  onLevity: (on) => (levityTarget = on ? 1 : 0),
  onJump: (i) => scrollToStation(i),
});
const raycaster = new THREE.Raycaster();
const ctx = {
  scene, camera, renderer, raycaster, ui,
  mouse: new THREE.Vector2(),
  pointerActive: false,
  levity: 0,
  scrollVel: 0,
  loose: [],
  interactives: [],
  interactive(obj, opts) {
    obj.userData.ia = opts;
    this.interactives.push(obj);
  },
  float(obj, { amp = 0.3, speed = 1, lift = 3, phase = Math.random() * 6.28 } = {}) {
    this.loose.push({ obj, baseY: obj.position.y, baseRx: obj.rotation.x, baseRz: obj.rotation.z, amp, speed, lift, phase });
  },
};
let levityTarget = 0;

const giants = createGiants();
scene.add(giants.group);

const modules = STATIONS.map((s) => {
  const m = s.build(ctx);
  m.group.position.set(...s.c);
  scene.add(m.group);
  return m;
});

/* ── camera rail ── */
const camPts = [], lookPts = [];
function layoutStations() {
  const narrow = innerWidth / innerHeight < 0.9;
  camPts.length = lookPts.length = 0;
  for (const s of STATIONS) {
    const [cx, cy, cz] = s.c;
    const cam = narrow ? [0, s.cam[1] + 2, s.cam[2] * 1.65] : s.cam;
    const look = narrow ? [0, s.look[1] + 1, 0] : s.look;
    camPts.push(new THREE.Vector3(cx + cam[0], cy + cam[1], cz + cam[2]));
    lookPts.push(new THREE.Vector3(cx + look[0], cy + look[1], cz + look[2]));
  }
}
layoutStations();

let centers = [];
function measure() {
  centers = ui.sections.map((el) => {
    const r = el.getBoundingClientRect();
    return r.top + scrollY + r.height / 2;
  });
}
measure();

function scrollProgress() {
  const y = scrollY + innerHeight / 2;
  if (y <= centers[0]) return 0;
  for (let i = 0; i < centers.length - 1; i++) {
    if (y < centers[i + 1]) return i + (y - centers[i]) / (centers[i + 1] - centers[i]);
  }
  return centers.length - 1;
}
function scrollToStation(i) {
  const el = ui.sections[i];
  const r = el.getBoundingClientRect();
  const top = i === 0 ? 0 : r.top + scrollY + r.height / 2 - innerHeight / 2;
  window.scrollTo({ top, behavior: 'smooth' });
}

// dwell at each spread, then fly — the plateau keeps the camera still while reading
const plateau = (f) => {
  const x = THREE.MathUtils.clamp((f - 0.2) / 0.6, 0, 1);
  return x * x * x * (x * (x * 6 - 15) + 10);
};
const camPos = new THREE.Vector3(), lookPos = new THREE.Vector3(), lookCur = new THREE.Vector3();
function railAt(p) {
  const i = Math.min(Math.floor(p), STATIONS.length - 2);
  const e = plateau(p - i);
  const arc = Math.sin(e * Math.PI);
  camPos.lerpVectors(camPts[i], camPts[i + 1], e);
  camPos.y += arc * 14;
  lookPos.lerpVectors(lookPts[i], lookPts[i + 1], e);
  lookPos.y += arc * 6;
}

/* ── pointer + interaction ── */
let hovered = null;
const ndc = new THREE.Vector2();
addEventListener('pointermove', (e) => {
  ctx.mouse.set((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  ctx.pointerActive = true;
});
document.addEventListener('pointerleave', () => (ctx.pointerActive = false));

function pick(x, y) {
  ndc.set(x, y);
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(ctx.interactives, true);
  for (const h of hits) {
    let o = h.object;
    while (o && !o.userData.ia) o = o.parent;
    if (o) return o;
  }
  return null;
}
function setHovered(o) {
  if (o === hovered) return;
  hovered?.userData.ia.onHover?.(false);
  hovered = o;
  hovered?.userData.ia.onHover?.(true);
  ui.setHover(hovered ? hovered.userData.ia : null);
}
const isUiTarget = (t) => t.closest?.('.leaf, .classifieds-wrap, a, button, .chrome, #toc, #card');
addEventListener('click', (e) => {
  if (isUiTarget(e.target)) return;
  const o = pick((e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1);
  if (!o) return;
  const ia = o.userData.ia;
  ia.onClick?.();
  if (ia.label) ui.showCard(ia.label);
});

/* ── resize ── */
addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  layoutStations();
  measure();
});
document.fonts?.ready.then(measure);
new ResizeObserver(measure).observe(document.getElementById('pages'));

/* ── loop ── */
const timer = new THREE.Timer();
timer.connect(document);
let p = scrollProgress(), prevP = p;
railAt(p);
lookCur.copy(lookPos);
camera.position.copy(camPos);
let firstFrame = true;
let hoverTarget = null;

function tick() {
  timer.update();
  const dt = Math.min(timer.getDelta(), 0.05);
  const t = timer.getElapsed();

  const target = scrollProgress();
  p += (target - p) * (1 - Math.exp(-3.2 * dt));
  ctx.scrollVel = (p - prevP) / Math.max(dt, 1e-4);
  prevP = p;
  ctx.levity += (levityTarget - ctx.levity) * (1 - Math.exp(-1.6 * dt));

  const idx = Math.round(target);
  ui.setFolio(idx, target / (STATIONS.length - 1));

  railAt(p);
  camPos.x += ctx.mouse.x * 1.2;
  camPos.y += ctx.mouse.y * 0.7;
  camera.position.lerp(camPos, 1 - Math.exp(-5 * dt));
  lookCur.lerp(lookPos, 1 - Math.exp(-5 * dt));
  camera.lookAt(lookCur);
  camera.rotateZ(ctx.levity * Math.sin(t * 0.35) * 0.06);

  sky.position.copy(camera.position);
  sun.target.position.copy(lookCur);
  sun.position.copy(lookCur).add(SUN_OFFSET);

  for (const l of ctx.loose) {
    l.obj.position.y = l.baseY + Math.sin(t * l.speed + l.phase) * l.amp + ctx.levity * l.lift * (0.7 + 0.3 * Math.sin(t * 0.4 + l.phase));
    l.obj.rotation.x = l.baseRx + ctx.levity * Math.sin(t * 0.5 + l.phase) * 0.5;
    l.obj.rotation.z = l.baseRz + ctx.levity * Math.cos(t * 0.4 + l.phase) * 0.4;
  }

  giants.update(t, dt);
  modules.forEach((m, i) => {
    const near = Math.abs(p - i) < 1.25;
    m.group.visible = Math.abs(p - i) < 2.2;
    if (near) m.update(t, dt);
  });

  camera.updateMatrixWorld();
  raycaster.setFromCamera(ctx.mouse, camera);
  if (matchMedia('(hover: hover)').matches) {
    hoverTarget = ctx.pointerActive ? pick(ctx.mouse.x, ctx.mouse.y) : null;
    setHovered(hoverTarget);
  }

  renderer.render(scene, camera);
  if (firstFrame) {
    firstFrame = false;
    Promise.race([document.fonts?.ready ?? Promise.resolve(), new Promise((r) => setTimeout(r, 2500))]).then(() =>
      setTimeout(() => ui.hideLoader(), 350),
    );
  }
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
