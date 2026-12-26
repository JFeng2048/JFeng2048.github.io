import * as THREE from 'three';

export const C = {
  paper: 0xf1ebe0,
  ink: 0x24201c,
  red: 0xc8432a,
  ochre: 0xd9a441,
  celadon: 0x9bb7a4,
  sky: 0xa9c4d8,
  rose: 0xe6b7a9,
  lilac: 0xb9aed3,
  white: 0xfbf8f2,
  stone: 0xe0d5c3,
  gold: 0xd4a84a,
};

export const SPHERE = new THREE.SphereGeometry(1, 32, 20);

export const mat = (color, o = {}) =>
  new THREE.MeshStandardMaterial({ color, roughness: 0.78, metalness: 0, ...o });

export const lathe = (pts, seg = 48) =>
  new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), seg);

export function mesh(geo, material, pos = [0, 0, 0], rot = [0, 0, 0], scale) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(...pos);
  m.rotation.set(...rot);
  if (scale !== undefined) Array.isArray(scale) ? m.scale.set(...scale) : m.scale.setScalar(scale);
  return m;
}

export function shadows(obj, cast = true, receive = true) {
  obj.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = cast;
      o.receiveShadow = receive;
    }
  });
  return obj;
}

export function rng(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  draw(g, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const cloudMat = mat(0xffffff, { roughness: 1, emissive: 0xf4efe6, emissiveIntensity: 0.18 });
export function makeCloud(scale = 1, seed = 1) {
  const g = new THREE.Group();
  const r = rng(seed);
  const n = 6 + Math.floor(r() * 4);
  for (let i = 0; i < n; i++) {
    const k = i - (n - 1) / 2;
    const s = new THREE.Mesh(SPHERE, cloudMat);
    const rad = 0.75 + r() * 0.7 + (1 - Math.abs(k) / n) * 0.5;
    s.scale.set(rad, rad * 0.85, rad);
    s.position.set(k * 0.85 + (r() - 0.5) * 0.3, rad * 0.35 + r() * 0.3, (r() - 0.5) * 0.9);
    g.add(s);
  }
  g.scale.setScalar(scale);
  return shadows(g, true, false);
}

/** Paints a small Magritte sky — used on door leaves and windows. */
export function skyTexture(w = 256, h = 512, seed = 3) {
  return canvasTex(w, h, (g) => {
    const grd = g.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#7fa6c9');
    grd.addColorStop(1, '#cfe0ea');
    g.fillStyle = grd;
    g.fillRect(0, 0, w, h);
    const r = rng(seed);
    for (let c = 0; c < 6; c++) {
      const cx = r() * w, cy = r() * h * 0.9 + h * 0.05, s = 18 + r() * 26;
      for (let i = 0; i < 7; i++) {
        g.fillStyle = `rgba(255,255,255,${0.75 + r() * 0.25})`;
        g.beginPath();
        g.ellipse(cx + (i - 3) * s * 0.55, cy - Math.sin((i / 6) * Math.PI) * s * 0.45, s * 0.55, s * 0.42, 0, 0, Math.PI * 2);
        g.fill();
      }
    }
  });
}

export const lerp = THREE.MathUtils.lerp;
export const damp = (a, b, lambda, dt) => lerp(a, b, 1 - Math.exp(-lambda * dt));
