import * as THREE from 'three';
import { C, mat, mesh, shadows, makeCloud, rng, damp } from './helpers.js';

function makeRock() {
  const geo = new THREE.IcosahedronGeometry(5, 4);
  const p = geo.attributes.position;
  const colors = [];
  const top = new THREE.Color(0x9bb58f), side = new THREE.Color(0xcbbba3), deep = new THREE.Color(0x9c8b76);
  const v = new THREE.Vector3(), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = 1 + 0.12 * Math.sin(v.x * 1.3) * Math.sin(v.z * 1.7) + 0.07 * Math.sin(v.y * 3.1 + v.x);
    v.multiplyScalar(n);
    if (v.y > 0) v.y *= 0.22;
    else v.y *= 1.5 + 0.25 * Math.sin(v.x * 2 + v.z);
    p.setXYZ(i, v.x, v.y, v.z);
    if (v.y > 0.6) c.copy(top);
    else c.copy(side).lerp(deep, THREE.MathUtils.clamp(-v.y / 8, 0, 1));
    colors.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat(0xffffff, { vertexColors: true, flatShading: true, roughness: 0.95 }));
}

function makeCastle() {
  const g = new THREE.Group();
  const wall = mat(0xf0e6d4, { roughness: 0.9 });
  const roof = mat(C.red, { roughness: 0.7 });
  [[-1.6, 0, 3.2, 0.55], [1.5, 0.4, 2.6, 0.5], [0.2, -1.4, 4.2, 0.7], [-0.3, 1.5, 2.2, 0.45]].forEach(([x, z, h, r]) => {
    g.add(mesh(new THREE.CylinderGeometry(r, r * 1.05, h, 16), wall, [x, h / 2, z]));
    g.add(mesh(new THREE.ConeGeometry(r * 1.3, r * 2.4, 16), roof, [x, h + r * 1.2, z]));
  });
  g.add(mesh(new THREE.BoxGeometry(3.2, 1.6, 2.6), wall, [0, 0.8, 0.2]));
  g.add(mesh(new THREE.BoxGeometry(0.5, 0.8, 0.05), mat(C.ink), [0, 0.4, 1.52]));
  return g;
}

function planeGeometry() {
  const v = new Float32Array([
    0, 0, 1, -0.65, 0.05, -0.6, 0, 0, -0.5,
    0, 0, 1, 0, 0, -0.5, 0.65, 0.05, -0.6,
    0, 0, 1, 0, -0.22, -0.55, 0, 0, -0.5,
  ]);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(v, 3));
  g.computeVertexNormals();
  return g;
}

export function buildClassifieds(ctx) {
  const g = new THREE.Group();
  const island = new THREE.Group();
  island.position.set(0, 17, -8);
  const rock = makeRock();
  shadows(rock);
  island.add(rock);
  const castle = makeCastle();
  castle.position.set(0, 0.9, 0);
  shadows(castle);
  island.add(castle);
  g.add(island);
  ctx.float(island, { amp: 0.6, speed: 0.3, lift: 6 });
  ctx.interactive(rock, {
    hint: 'a castle, adrift',
    label: {
      no: 'CLASSIFIED · FOR SALE',
      title: '比利牛斯山的城堡（二手）',
      sub: 'Castle in the Pyrenees, Slightly Airborne',
      meta: [['面积', '一块石头那么大'], ['交通', '仅限气球与想象']],
      text: '房主急售，原因是“地基不太稳定”。附赠六只气球、一片永不落地的草坪，以及从任何窗口都能看见的地平线。',
    },
  });

  /* balloons that can be released */
  const r = rng(5);
  const colors = [C.red, C.ochre, C.sky, C.rose, C.celadon, C.lilac];
  const balloons = colors.map((col, i) => {
    const a = (i / colors.length) * Math.PI * 2;
    const anchor = new THREE.Vector3(Math.cos(a) * 3.2, 0.6, Math.sin(a) * 2.6);
    const home = new THREE.Vector3(Math.cos(a) * 3.6, 8.5 + r() * 2.5, Math.sin(a) * 3);
    const b = new THREE.Group();
    b.add(mesh(new THREE.SphereGeometry(1, 32, 20), new THREE.MeshPhysicalMaterial({ color: col, roughness: 0.25, clearcoat: 1 }), [0, 0, 0], [0, 0, 0], [0.9, 1.1, 0.9]));
    b.add(mesh(new THREE.ConeGeometry(0.15, 0.25, 8), mat(col), [0, -1.1, 0], [Math.PI, 0, 0]));
    b.position.copy(home);
    shadows(b, true, false);
    island.add(b);
    const lineGeo = new THREE.BufferGeometry().setFromPoints([anchor, home]);
    const line = new THREE.Line(lineGeo, new THREE.LineBasicMaterial({ color: 0x4a4038 }));
    island.add(line);
    const state = { b, home, anchor, line, free: 0, vel: new THREE.Vector3(), phase: r() * 6 };
    ctx.interactive(b, { hint: 'let it go', onClick: () => { if (!state.free) state.free = 0.001; } });
    return state;
  });

  /* paper planes */
  const pg = planeGeometry();
  const paperM = mat(0xfdfaf3, { side: THREE.DoubleSide, roughness: 0.8 });
  const planes = Array.from({ length: 16 }, (_, i) => {
    const m = new THREE.Mesh(pg, paperM);
    m.castShadow = true;
    m.scale.setScalar(0.9 + r() * 0.6);
    m.userData = { R: 8 + r() * 10, h: 8 + r() * 14, w: (0.18 + r() * 0.2) * (r() > 0.5 ? 1 : -1), ph: r() * 6.28, tilt: r() * 2 };
    g.add(m);
    return m;
  });
  const next = new THREE.Vector3();
  const planePos = (u, t, out) => {
    const a = t * u.w + u.ph;
    return out.set(Math.cos(a) * u.R, u.h + Math.sin(a * 2 + u.tilt) * 2, -8 + Math.sin(a) * u.R * 0.7);
  };

  [[-14, 10, -4, 2, 61], [15, 24, -14, 2.4, 62], [-8, 30, -20, 3, 63]].forEach(([x, y, z, s, seed]) => {
    const c = makeCloud(s, seed);
    c.position.set(x, y, z);
    g.add(c);
  });

  const tmp = new THREE.Vector3();
  return {
    group: g,
    update(t, dt) {
      rock.rotation.y = t * 0.03;
      castle.rotation.y = t * 0.03;
      for (const s of balloons) {
        if (s.free) {
          s.free += dt;
          s.b.position.y += dt * (2 + s.free * 1.5);
          s.b.position.x += Math.sin(t + s.phase) * dt;
          s.line.visible = false;
          if (s.free > 7) {
            s.free = 0;
            s.b.position.copy(s.home).setY(-4);
          }
        } else {
          s.line.visible = true;
          tmp.copy(s.home);
          tmp.x += Math.sin(t * 0.8 + s.phase) * 0.4;
          tmp.z += Math.cos(t * 0.6 + s.phase) * 0.3;
          tmp.y += Math.sin(t * 1.1 + s.phase) * 0.25 + ctx.levity * 2;
          s.b.position.x = damp(s.b.position.x, tmp.x, 2, dt);
          s.b.position.y = damp(s.b.position.y, tmp.y, 1.2, dt);
          s.b.position.z = damp(s.b.position.z, tmp.z, 2, dt);
          const p = s.line.geometry.attributes.position;
          p.setXYZ(1, s.b.position.x, s.b.position.y - 1.2, s.b.position.z);
          p.needsUpdate = true;
        }
      }
      for (const m of planes) {
        const u = m.userData;
        planePos(u, t, m.position);
        planePos(u, t + 0.05, next);
        m.position.y += ctx.levity * 4;
        next.y += ctx.levity * 4;
        m.lookAt(g.localToWorld(next));
        m.rotateZ(Math.sin(t * 2 + u.ph) * 0.35 - Math.sign(u.w) * 0.4);
      }
    },
  };
}
