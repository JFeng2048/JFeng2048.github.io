import * as THREE from 'three';
import { C, mat, mesh, lathe, shadows, makeCloud, skyTexture, canvasTex, damp } from './helpers.js';

export function buildRoom(ctx) {
  const g = new THREE.Group();
  const W = 10, D = 8, H = 7;

  const planks = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#d8b48a';
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) {
      c.fillStyle = `hsl(30, 45%, ${62 + (i % 3) * 4}%)`;
      c.fillRect(0, i * 64 + 1, w, 62);
      c.strokeStyle = 'rgba(90,55,25,.12)';
      for (let k = 0; k < 6; k++) {
        c.beginPath();
        c.moveTo(0, i * 64 + 10 + k * 9);
        c.bezierCurveTo(w * 0.3, i * 64 + 4 + k * 9, w * 0.6, i * 64 + 18 + k * 9, w, i * 64 + 10 + k * 9);
        c.stroke();
      }
    }
  });
  const room = new THREE.Group();
  room.add(mesh(new THREE.BoxGeometry(W, 0.24, D), mat(0xffffff, { map: planks, roughness: 0.7 }), [0, 0.12, 0]));
  room.add(mesh(new THREE.BoxGeometry(W, H, 0.24), mat(0xeec2b0, { roughness: 0.95 }), [0, H / 2, -D / 2]));
  room.add(mesh(new THREE.BoxGeometry(0.24, H, D), mat(0xb4cbb9, { roughness: 0.95 }), [-W / 2, H / 2, 0]));
  room.add(mesh(new THREE.BoxGeometry(W, 0.3, 0.3), mat(0xf7f0e3), [0, 0.35, -D / 2 + 0.2]));

  // a window that is a painting of the window (La condition humaine)
  const win = new THREE.Group();
  const frameM = mat(0xfaf5ea, { roughness: 0.6 });
  win.add(mesh(new THREE.PlaneGeometry(3, 2.6), new THREE.MeshBasicMaterial({ map: skyTexture(256, 220, 5) }), [0, 0, 0.02]));
  win.add(mesh(new THREE.BoxGeometry(3.3, 0.18, 0.2), frameM, [0, 1.38, 0.08]), mesh(new THREE.BoxGeometry(3.3, 0.18, 0.2), frameM, [0, -1.38, 0.08]));
  win.add(mesh(new THREE.BoxGeometry(0.18, 2.9, 0.2), frameM, [-1.6, 0, 0.08]), mesh(new THREE.BoxGeometry(0.18, 2.9, 0.2), frameM, [1.6, 0, 0.08]));
  win.add(mesh(new THREE.BoxGeometry(0.08, 2.6, 0.12), frameM, [0, 0, 0.08]), mesh(new THREE.BoxGeometry(3, 0.08, 0.12), frameM, [0, 0, 0.08]));
  win.position.set(1.8, 4.1, -D / 2 + 0.13);
  room.add(win);

  // easel-painting on the side wall that shows this very room (rendered live, recursively)
  const rtA = new THREE.WebGLRenderTarget(512, 384);
  const rtB = new THREE.WebGLRenderTarget(512, 384);
  let rtRead = rtA, rtWrite = rtB;
  const paintMat = new THREE.MeshBasicMaterial({ map: rtRead.texture, toneMapped: false });
  const painting = new THREE.Group();
  painting.add(mesh(new THREE.PlaneGeometry(3.2, 2.4), paintMat, [0, 0, 0.06]));
  painting.add(mesh(new THREE.BoxGeometry(3.6, 2.8, 0.1), mat(C.gold, { metalness: 0.7, roughness: 0.35 }), [0, 0, 0]));
  painting.position.set(-W / 2 + 0.18, 4.2, -0.4);
  painting.rotation.y = Math.PI / 2;
  room.add(painting);
  const paintCam = new THREE.PerspectiveCamera(42, 4 / 3, 0.1, 200);

  // armchair
  const chair = new THREE.Group();
  const velvet = mat(C.red, { roughness: 0.9 });
  chair.add(mesh(new THREE.BoxGeometry(2.2, 0.6, 2), velvet, [0, 0.75, 0]));
  chair.add(mesh(new THREE.BoxGeometry(2.2, 2.1, 0.45), velvet, [0, 1.75, -0.8]));
  chair.add(mesh(new THREE.BoxGeometry(0.4, 1.1, 2), velvet, [-1.1, 1.1, 0]), mesh(new THREE.BoxGeometry(0.4, 1.1, 2), velvet, [1.1, 1.1, 0]));
  for (const [x, z] of [[-0.9, -0.8], [0.9, -0.8], [-0.9, 0.8], [0.9, 0.8]]) chair.add(mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.45, 8), mat(0x3a2a1c), [x, 0.45, z]));
  chair.position.set(-2.2, 0.0, 0.2);
  chair.rotation.y = 0.45;
  room.add(chair);

  // floor lamp
  const lamp = new THREE.Group();
  lamp.add(mesh(new THREE.CylinderGeometry(0.04, 0.04, 4.2, 8), mat(C.ink), [0, 2.35, 0]));
  lamp.add(mesh(new THREE.CylinderGeometry(0.4, 0.45, 0.08, 24), mat(C.ink), [0, 0.28, 0]));
  lamp.add(mesh(lathe([[0.35, 0], [0.8, -0.7], [0.82, -0.72], [0.37, 0.02]], 32), mat(C.ochre, { side: THREE.DoubleSide, emissive: 0xffc77a, emissiveIntensity: 0.25 }), [0, 4.75, 0]));
  lamp.position.set(3.6, 0, -1.8);
  room.add(lamp);

  // small stool with a book, open
  room.add(mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.9, 20), mat(C.celadon), [0.4, 0.69, 1.6]));
  room.add(mesh(new THREE.BoxGeometry(0.9, 0.06, 0.65), mat(0xfaf5ea), [0.4, 1.17, 1.6], [0, 0.3, 0.05]));
  shadows(room);
  g.add(room);

  // the indoor cloud + rain
  const cloud = makeCloud(0.85, 12);
  cloud.position.set(0.6, 5.3, 0.4);
  g.add(cloud);
  const N = 520;
  const rain = new Float32Array(N * 6);
  const speed = new Float32Array(N);
  const resetDrop = (i, y) => {
    const x = 0.6 + (Math.random() - 0.5) * 3.2, z = 0.4 + (Math.random() - 0.5) * 1.6;
    rain.set([x, y, z, x, y - 0.28, z], i * 6);
    speed[i] = 6 + Math.random() * 3;
  };
  for (let i = 0; i < N; i++) resetDrop(i, 0.3 + Math.random() * 4.7);
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rain, 3));
  const rainMat = new THREE.LineBasicMaterial({ color: 0x6f97b8, transparent: true, opacity: 0.75 });
  g.add(new THREE.LineSegments(rainGeo, rainMat));

  const puddle = mesh(new THREE.CircleGeometry(2.1, 48), mat(0x9cc0d6, { roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.85 }), [0.6, 0.255, 0.4], [-Math.PI / 2, 0, 0], [1, 0.55, 1]);
  puddle.receiveShadow = true;
  g.add(puddle);
  const ripples = Array.from({ length: 7 }, (_, i) => {
    const r = mesh(new THREE.RingGeometry(0.9, 1, 40), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 }), [0, 0.262, 0], [-Math.PI / 2, 0, 0]);
    r.userData.t = i / 7;
    r.userData.o = new THREE.Vector2();
    g.add(r);
    return r;
  });

  const flash = new THREE.PointLight(0xdde8ff, 0, 18, 1.5);
  flash.position.set(0.6, 5, 1);
  g.add(flash);
  let thunder = 0, heavy = 1;
  ctx.interactive(cloud, {
    hint: 'tickle the cloud',
    onClick: () => {
      thunder = 1;
      heavy = heavy > 0.6 ? 0.25 : 1;
    },
    label: {
      no: 'WEATHER BULLETIN',
      title: '客厅上空的低压云',
      sub: 'A Low-Pressure System, Indoors',
      meta: [['湿度', '百分之九十，含少量怀旧'], ['预计离开', '当有人打开窗户——但窗户是画的']],
      text: '被你戳了一下，它打了个雷，然后换了一种心情。室内的云比室外的更敏感：它们听得见翻书声，也听得见叹气。',
    },
  });
  ctx.interactive(painting, {
    hint: 'look closer',
    label: {
      no: 'MISE EN ABYME',
      title: '画中之室',
      sub: 'The Room Inside the Room',
      meta: [['画家', '这个房间自己'], ['层数', '无穷，但越往里越困']],
      text: '画里有一间正在下雨的房间，房间的墙上挂着一幅画，画里还有一间正在下雨的房间。最里面的那一层，据说是晴天。',
    },
  });

  let frame = 0;
  const tmp = new THREE.Vector3();
  return {
    group: g,
    update(t, dt) {
      thunder = Math.max(0, thunder - dt * 1.8);
      flash.intensity = thunder > 0 ? (Math.sin(thunder * 40) > 0 ? 60 * thunder : 8 * thunder) : 0;
      cloud.position.x = 0.6 + Math.sin(t * 0.4) * 0.25;
      cloud.position.y = 5.3 + Math.sin(t * 0.9) * 0.08 + ctx.levity * 0.8;
      rainMat.opacity = damp(rainMat.opacity, 0.75 * heavy, 2, dt);
      const fall = 1 - ctx.levity * 1.6; // under levity, rain falls upward
      for (let i = 0; i < N; i++) {
        const dy = speed[i] * dt * fall * (0.4 + heavy * 0.6);
        rain[i * 6 + 1] -= dy;
        rain[i * 6 + 4] -= dy;
        const y = rain[i * 6 + 1];
        if (y < 0.3) resetDrop(i, 5);
        else if (y > 9) resetDrop(i, 0.6);
      }
      rainGeo.attributes.position.needsUpdate = true;
      for (const r of ripples) {
        r.userData.t += dt * 0.7;
        if (r.userData.t > 1) {
          r.userData.t = 0;
          r.userData.o.set((Math.random() - 0.5) * 2.2, (Math.random() - 0.5) * 0.9);
        }
        const k = r.userData.t;
        r.position.set(0.6 + r.userData.o.x, 0.262, 0.4 + r.userData.o.y);
        r.scale.setScalar(0.05 + k * 0.45);
        r.material.opacity = (1 - k) * 0.6 * heavy;
      }

      // live recursive painting, refreshed every few frames
      if (++frame % 3 === 0) {
        g.localToWorld(paintCam.position.set(3.5, 4.6, 12.5));
        paintCam.lookAt(g.localToWorld(tmp.set(-0.5, 3.0, 0)));
        const prevTarget = ctx.renderer.getRenderTarget();
        paintMat.map = rtRead.texture;
        ctx.renderer.setRenderTarget(rtWrite);
        ctx.renderer.render(ctx.scene, paintCam);
        ctx.renderer.setRenderTarget(prevTarget);
        [rtRead, rtWrite] = [rtWrite, rtRead];
        paintMat.map = rtRead.texture;
      }
    },
  };
}
