import * as THREE from 'three';
import { mat, mesh, lathe, shadows, SPHERE } from './helpers.js';

const ARROW = [
  'B...........',
  'BB..........',
  'BWB.........',
  'BWWB........',
  'BWWWB.......',
  'BWWWWB......',
  'BWWWWWB.....',
  'BWWWWWWB....',
  'BWWWWWWWB...',
  'BWWWWWWWWB..',
  'BWWWWWWWWWB.',
  'BWWWWWWBBBBB',
  'BWWWBWWB....',
  'BWWBBWWB....',
  'BWB..BWWB...',
  'BB...BWWB...',
  'B.....BWWB..',
  '......BWWB..',
  '.......BB...',
];

function makeGhost(phase) {
  const g = new THREE.Group();
  const geo = lathe([[0, 2.2], [0.45, 2.13], [0.8, 1.9], [0.98, 1.45], [1.02, 0.95], [1.06, 0.45], [1.16, 0]].reverse(), 48);
  const sheet = new THREE.Mesh(geo, mat(0xfdfbf6, { roughness: 0.95, side: THREE.DoubleSide, transparent: true, opacity: 0.94 }));
  sheet.castShadow = true;
  g.add(sheet);
  const black = mat(0x15120f, { roughness: 0.4 });
  g.add(mesh(SPHERE, black, [-0.3, 1.55, 0.86], [0, 0, 0], [0.11, 0.16, 0.08]));
  g.add(mesh(SPHERE, black, [0.3, 1.55, 0.86], [0, 0, 0], [0.11, 0.16, 0.08]));
  g.add(mesh(SPHERE, black, [0, 1.18, 0.93], [0, 0, 0], [0.09, 0.06, 0.04]));
  const pos = geo.attributes.position;
  const base = Float32Array.from(pos.array);
  g.userData.wave = (t) => {
    const a = pos.array;
    for (let i = 0; i < a.length; i += 3) {
      const x = base[i], y = base[i + 1], z = base[i + 2];
      const f = Math.max(0, 1 - y / 1.1);
      const ang = Math.atan2(z, x);
      const s = 1 + 0.13 * f * Math.sin(ang * 7 + t * 3 + phase);
      a[i] = x * s;
      a[i + 2] = z * s;
      a[i + 1] = y + f * 0.14 * Math.sin(ang * 5 - t * 2.2 + phase);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  };
  return g;
}

export function buildGhosts(ctx) {
  const g = new THREE.Group();

  /* ── The Pointer: a monument of pixels ── */
  const S = 0.58;
  const cells = [];
  ARROW.forEach((row, r) => [...row].forEach((ch, c) => ch !== '.' && cells.push({ r, c, white: ch === 'W' })));
  const cubeGeo = new THREE.BoxGeometry(S * 0.94, S * 0.94, S * 1.6);
  const inst = new THREE.InstancedMesh(cubeGeo, mat(0xffffff, { roughness: 0.55 }), cells.length);
  inst.castShadow = inst.receiveShadow = true;
  const ink = new THREE.Color(0x1f1b17), white = new THREE.Color(0xfbf8f2);
  const monument = new THREE.Group();
  monument.position.set(0, 0.6, 0);
  monument.rotation.y = 0.32;
  const plinth = mesh(new THREE.BoxGeometry(8.2, 0.6, 3), mat(0xe6dccb), [2.9, -0.3, 0]);
  plinth.castShadow = plinth.receiveShadow = true;
  monument.add(plinth, inst);
  g.add(monument);

  const items = cells.map(({ r, c, white: w }, i) => {
    inst.setColorAt(i, w ? white : ink);
    return {
      home: new THREE.Vector3(c * S, (ARROW.length - 1 - r) * S + S / 2, 0),
      off: new THREE.Vector3(),
      rot: new THREE.Vector3(),
      seed: Math.random() * 100,
    };
  });
  inst.instanceColor.needsUpdate = true;
  const dummy = new THREE.Object3D();
  const world = new THREE.Vector3(), closest = new THREE.Vector3(), push = new THREE.Vector3();
  const inv = new THREE.Matrix4();
  let glitch = 0;

  ctx.interactive(inst, {
    hint: 'it is shy',
    onClick: () => (glitch = 1),
    label: {
      no: 'MONUMENT · Nº 1984',
      title: '光标纪念碑',
      sub: 'Monument to the Pointer',
      meta: [['材质', '二百一十六个像素'], ['朝向', '永远指向左上方']],
      text: '它指了一辈子的路，却从未被允许走开。所有点击过的手指，都在这里留下了一点体温。请不要靠得太近——它会害羞。',
    },
  });

  /* ── Ghosts ── */
  const specs = [
    { r: 7.5, h: 3.2, speed: 0.22, phase: 0, spinner: false, label: { title: '第三十七个标签页', sub: 'The 37th Tab', text: '“稍后阅读。”它记得你说过这句话。它不催你，只是偶尔在你关机时，轻轻叹一口气。' } },
    { r: 9, h: 6.8, speed: -0.16, phase: 2.1, spinner: true, label: { title: '加载圈修行者', sub: 'The Spinner', text: '它头顶的光环从未停止旋转。已经完成了百分之九十九——那最后的百分之一，是它留给宇宙的悬念。' } },
    { r: 6, h: 9.5, speed: 0.28, phase: 4.2, spinner: false, label: { title: '四〇四之灵', sub: 'The 404', text: '它住在一个不存在的地址里，却比任何人都清楚自己在哪里。若你迷路至此，它会为你点亮一盏小小的灯。' } },
  ];
  const ghosts = specs.map((s, i) => {
    const ghost = makeGhost(s.phase);
    ghost.userData.spec = s;
    if (s.spinner) {
      const halo = new THREE.Group();
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const dot = mesh(SPHERE, new THREE.MeshBasicMaterial({ color: 0x1f1b17, transparent: true }), [Math.cos(a) * 0.55, 0, Math.sin(a) * 0.55], [0, 0, 0], 0.09);
        dot.userData.k = k;
        halo.add(dot);
      }
      halo.position.y = 2.7;
      ghost.add(halo);
      ghost.userData.halo = halo;
    }
    ctx.interactive(ghost, { hint: 'boo?', label: { no: `GHOST · SPECIMEN ${['i', 'iii', 'ii'][i]}`, meta: [['出没', '深夜与断电之间'], ['危险程度', '零，但会让人想家']], ...s.label } });
    g.add(ghost);
    return ghost;
  });

  return {
    group: g,
    update(t, dt) {
      // shy pixels: push away from the cursor ray
      const ray = ctx.raycaster.ray;
      monument.updateMatrixWorld();
      inv.copy(monument.matrixWorld).invert();
      glitch = Math.max(0, glitch - dt * 0.6);
      items.forEach((it, i) => {
        world.copy(it.home).applyMatrix4(monument.matrixWorld);
        ray.closestPointToPoint(world, closest);
        const d = world.distanceTo(closest);
        const radius = 2.6;
        let tx = 0, ty = 0, tz = 0;
        if (d < radius && ctx.pointerActive) {
          push.subVectors(world, closest).normalize().multiplyScalar((radius - d) * 1.4);
          push.z += (radius - d) * 0.9;
          push.transformDirection(inv).multiplyScalar((radius - d) * 1.6);
          tx = push.x; ty = push.y; tz = push.z;
        }
        if (glitch > 0) {
          const k = Math.sin(it.seed + t * 20) > 0.6 ? glitch : 0;
          tx += k * (Math.sin(it.seed) * 3);
          tz += k * (Math.cos(it.seed * 3) * 3);
        }
        ty += ctx.levity * (1.5 + Math.sin(it.seed) * 2 + Math.sin(t + it.seed) * 0.5);
        const l = 1 - Math.exp(-5 * dt);
        it.off.x += (tx - it.off.x) * l;
        it.off.y += (ty - it.off.y) * l;
        it.off.z += (tz - it.off.z) * l;
        const mag = it.off.length();
        dummy.position.copy(it.home).add(it.off);
        dummy.rotation.set(mag * 0.5 * Math.sin(it.seed), mag * 0.6 * Math.cos(it.seed), 0);
        dummy.updateMatrix();
        inst.setMatrixAt(i, dummy.matrix);
      });
      inst.instanceMatrix.needsUpdate = true;
      inst.computeBoundingSphere();

      ghosts.forEach((gh) => {
        const s = gh.userData.spec;
        const a = t * s.speed + s.phase;
        gh.position.set(2 + Math.cos(a) * s.r, s.h + Math.sin(t * 0.8 + s.phase) * 0.5 + ctx.levity * 2, Math.sin(a) * s.r * 0.6);
        gh.rotation.y = Math.atan2(ctx.camera.position.x - gh.getWorldPosition(world).x, ctx.camera.position.z - world.z) * 0.6;
        gh.rotation.z = Math.sin(t * 1.1 + s.phase) * 0.1;
        gh.userData.wave(t);
        const halo = gh.userData.halo;
        if (halo) {
          halo.rotation.y = -t * 2;
          halo.children.forEach((d) => (d.material.opacity = 0.15 + 0.85 * (((d.userData.k + t * 8) % 8) / 8)));
        }
      });
    },
  };
}
