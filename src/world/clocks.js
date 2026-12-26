import * as THREE from 'three';
import { C, mat, mesh, shadows, damp, SPHERE } from './helpers.js';

const ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];

function makeFace() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const ants = Array.from({ length: 7 }, () => ({ a: Math.random() * 6.28, r: 60 + Math.random() * 150, s: 0.2 + Math.random() * 0.4 }));
  function draw(time, t) {
    const w = 512, cx = 256;
    g.clearRect(0, 0, w, w);
    g.fillStyle = '#c9973a';
    g.beginPath(); g.arc(cx, cx, 255, 0, 6.283); g.fill();
    const grd = g.createRadialGradient(cx - 40, cx - 60, 20, cx, cx, 236);
    grd.addColorStop(0, '#fffaf0');
    grd.addColorStop(1, '#efe2c6');
    g.fillStyle = grd;
    g.beginPath(); g.arc(cx, cx, 236, 0, 6.283); g.fill();
    g.strokeStyle = '#1f1b17';
    g.lineWidth = 2;
    g.beginPath(); g.arc(cx, cx, 222, 0, 6.283); g.stroke();
    for (let i = 0; i < 60; i++) {
      const a = (i / 60) * 6.283;
      const r0 = i % 5 ? 212 : 202;
      g.lineWidth = i % 5 ? 1.5 : 3;
      g.beginPath();
      g.moveTo(cx + Math.sin(a) * r0, cx - Math.cos(a) * r0);
      g.lineTo(cx + Math.sin(a) * 222, cx - Math.cos(a) * 222);
      g.stroke();
    }
    g.fillStyle = '#1f1b17';
    g.font = '500 34px "Bodoni Moda", Didot, serif';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    ROMAN.forEach((n, i) => {
      const a = (i / 12) * 6.283;
      g.fillText(n, cx + Math.sin(a) * 172, cx - Math.cos(a) * 172);
    });
    g.font = 'italic 22px "Cormorant Garamond", serif';
    g.fillStyle = '#c8432a';
    g.fillText('Otherwhere · Nº 2048', cx, cx + 92);
    const hand = (a, len, wid, col) => {
      g.save(); g.translate(cx, cx); g.rotate(a);
      g.fillStyle = col;
      g.beginPath(); g.moveTo(-wid, 18); g.lineTo(0, -len); g.lineTo(wid, 18); g.closePath(); g.fill();
      g.restore();
    };
    const hrs = time / 3600, mins = time / 60;
    hand((hrs / 12) * 6.283, 110, 9, '#1f1b17');
    hand((mins / 60) * 6.283, 168, 6, '#1f1b17');
    hand(((time % 60) / 60) * 6.283, 190, 2, '#c8432a');
    g.fillStyle = '#c9973a';
    g.beginPath(); g.arc(cx, cx, 11, 0, 6.283); g.fill();
    g.fillStyle = '#1a1512';
    for (const ant of ants) {
      ant.a += ant.s * 0.02;
      const x = cx + Math.cos(ant.a + t * ant.s) * ant.r, y = cx + Math.sin(ant.a + t * ant.s) * ant.r;
      g.save(); g.translate(x, y); g.rotate(ant.a + t * ant.s + 3.14);
      g.beginPath(); g.ellipse(0, -5, 2.2, 3, 0, 0, 6.283); g.ellipse(0, 1, 2.8, 3.6, 0, 0, 6.283); g.ellipse(0, 7, 3.2, 4.2, 0, 0, 6.283); g.fill();
      g.restore();
    }
    tex.needsUpdate = true;
  }
  return { tex, draw };
}

/**
 * A clock that drapes over an edge or a branch.
 * Built from a ring geometry so the face has interior resolution to bend.
 */
function meltClock(radius, faceMat, mode) {
  const geo = new THREE.RingGeometry(0.0001, radius, 72, 22);
  const pos = geo.attributes.position;
  const base = Float32Array.from(pos.array);
  const m = new THREE.Mesh(geo, faceMat);
  m.castShadow = true;
  m.receiveShadow = true;
  const bendR = mode === 'branch' ? 0.17 : 0.1;
  const edge = mode === 'edge' ? radius * 0.25 : 0;
  function deform(melt, t) {
    const a = pos.array;
    for (let i = 0; i < a.length; i += 3) {
      const x0 = base[i], z0 = -base[i + 1];
      let x = x0, y = 0, z = z0;
      if (mode === 'ground') {
        const r = Math.hypot(x0, z0) / radius;
        x = x0 * (1 + 0.28 * melt) + Math.sin(z0 * 2 + t * 0.7) * 0.1 * melt * r;
        z = z0 * (1 + 0.12 * melt);
        y = 0.18 * (1 - r * r) * (1 - melt * 0.6) + Math.sin(r * 9 - t * 1.4) * 0.025 * melt;
      } else {
        const sign = mode === 'branch' ? Math.sign(x0) || 1 : 1;
        const d = mode === 'branch' ? Math.abs(x0) : x0 - edge;
        if (d > 0) {
          const L = d * (1 + 0.4 * melt);
          const th = L / bendR;
          let dx, dy;
          if (th < Math.PI / 2) { dx = bendR * Math.sin(th); dy = -(bendR - bendR * Math.cos(th)); }
          else { dx = bendR; dy = -bendR - (L - (bendR * Math.PI) / 2); }
          const hang = Math.max(0, -dy - bendR);
          dy -= melt * hang * hang * 0.12 * (1 + 0.6 * Math.sin(z0 * 3.1 + t * 1.2));
          x = (mode === 'branch' ? 0 : edge) + sign * THREE.MathUtils.lerp(d, dx, melt);
          y = THREE.MathUtils.lerp(0, dy, melt);
          z = z0 * (1 - 0.18 * melt * Math.min(1, hang * 0.6));
          x += sign * Math.sin(z0 * 4 + t) * 0.02 * hang;
        }
      }
      a[i] = x; a[i + 1] = y; a[i + 2] = z;
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  }
  return { mesh: m, deform, melt: 0.75, hover: false };
}

export function buildClocks(ctx) {
  const g = new THREE.Group();
  const face = makeFace();
  const faceMat = new THREE.MeshStandardMaterial({ map: face.tex, roughness: 0.5, side: THREE.DoubleSide });
  const clocks = [];

  // stone block
  const stone = mesh(new THREE.BoxGeometry(4, 2.6, 4), mat(0xd9cbb5, { roughness: 0.95 }), [2.2, 1.3, 0]);
  shadows(stone);
  g.add(stone);
  const A = meltClock(1.5, faceMat, 'edge');
  A.mesh.position.set(2.2, 2.615, 2 - 1.5 * 0.25 - 0.005);
  A.mesh.rotation.y = -Math.PI / 2;
  g.add(A.mesh);
  clocks.push(A);

  // dead tree with a branch
  const bark = mat(0x8b7a66, { roughness: 1 });
  const tree = new THREE.Group();
  tree.add(mesh(new THREE.CylinderGeometry(0.22, 0.42, 5.2, 10), bark, [-3.4, 2.6, -0.6], [0, 0, 0.05]));
  tree.add(mesh(new THREE.CylinderGeometry(0.1, 0.17, 4.2, 8), bark, [-1.6, 4.85, -0.6], [0, 0, Math.PI / 2 - 0.12]));
  tree.add(mesh(new THREE.CylinderGeometry(0.05, 0.12, 2, 6), bark, [-3.8, 5.6, -0.6], [0, 0, 0.6]));
  shadows(tree);
  g.add(tree);
  const B = meltClock(1.25, faceMat, 'branch');
  B.mesh.position.set(-1.4, 5.0, -0.6);
  B.mesh.rotation.set(0, Math.PI / 2, 0.12);
  g.add(B.mesh);
  clocks.push(B);

  // ground puddle-clock
  const Cc = meltClock(1.4, faceMat, 'ground');
  Cc.mesh.position.set(-1.2, 0.03, 3.2);
  Cc.mesh.rotation.y = 0.5;
  g.add(Cc.mesh);
  clocks.push(Cc);

  // floating pocket watch (still rigid — it hasn't noticed yet)
  const watch = new THREE.Group();
  const goldM = mat(C.gold, { metalness: 0.85, roughness: 0.25 });
  const body = mesh(new THREE.CylinderGeometry(1.1, 1.1, 0.28, 48), [goldM, new THREE.MeshStandardMaterial({ map: face.tex, roughness: 0.4 }), goldM], [0, 0, 0], [Math.PI / 2, 0, 0]);
  watch.add(body);
  watch.add(mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.3, 16), goldM, [0, 1.25, 0]));
  watch.add(mesh(new THREE.TorusGeometry(0.2, 0.05, 8, 20), goldM, [0, 1.48, 0]));
  for (let i = 0; i < 9; i++) {
    const link = mesh(new THREE.TorusGeometry(0.1, 0.03, 6, 12), goldM, [Math.sin(i * 0.45) * 0.4, 1.68 + i * 0.17, 0], [0, i % 2 ? Math.PI / 2 : 0, 0]);
    watch.add(link);
  }
  watch.position.set(-6.5, 6.5, -2.5);
  watch.rotation.y = 0.4;
  shadows(watch);
  const watchWrap = new THREE.Group();
  watchWrap.add(watch);
  g.add(watchWrap);
  ctx.float(watchWrap, { amp: 0.5, speed: 0.5, lift: 4 });

  const label = {
    no: 'FEATURE II · SPECIMEN',
    title: '永恒的记忆（仿）',
    sub: 'The Persistence of Memory, After Hours',
    meta: [['熔点', '约 37.2℃，即一个人的体温'], ['走时', '取决于你的耐心']],
    text: '时间并不是一条河，而是一块蜂蜜。它在被注视时融化得最快——所以如果你想让下午变长，就请一直看着它。',
  };
  clocks.forEach((c) => ctx.interactive(c.mesh, { hint: 'melting…', label, onHover: (h) => (c.hover = h) }));
  ctx.interactive(watch, { hint: 'still ticking', label: { ...label, title: '尚未察觉的怀表', sub: 'The Watch That Hasn’t Noticed Yet', text: '它还以为自己是坚硬的。没有人忍心告诉它，下午已经开始了。' } });

  let time = 4 * 3600 + 15 * 60;
  return {
    group: g,
    update(t, dt) {
      const anyHover = clocks.some((c) => c.hover);
      const rate = (anyHover ? -40 : 6) * (1 + Math.min(Math.abs(ctx.scrollVel) * 60, 400));
      time += dt * rate;
      if (time < 0) time += 43200;
      face.draw(time, t);
      for (const c of clocks) {
        c.melt = damp(c.melt, c.hover ? 1 : 0.72 + Math.sin(t * 0.6) * 0.06, 2, dt);
        c.deform(Math.min(1.15, c.melt + ctx.levity * -0.5), t);
      }
      watch.rotation.y = 0.4 + Math.sin(t * 0.5) * 0.5;
      watch.rotation.z = Math.sin(t * 0.7) * 0.15;
    },
  };
}
