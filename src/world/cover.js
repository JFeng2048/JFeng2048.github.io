import * as THREE from 'three';
import { C, mat, mesh, shadows, makeCloud, skyTexture, canvasTex, SPHERE, damp } from './helpers.js';

export function buildCover(ctx) {
  const g = new THREE.Group();
  const upd = [];

  /* ── The Door to Night ── */
  const door = new THREE.Group();
  door.position.set(4.6, 0, -1);
  door.rotation.y = -0.28;
  const frameM = mat(0xc4553a, { roughness: 0.65 });
  door.add(
    mesh(new THREE.BoxGeometry(0.36, 6.6, 0.5), frameM, [-1.68, 3.3, 0]),
    mesh(new THREE.BoxGeometry(0.36, 6.6, 0.5), frameM, [1.68, 3.3, 0]),
    mesh(new THREE.BoxGeometry(3.72, 0.36, 0.5), frameM, [0, 6.78, 0]),
    mesh(new THREE.BoxGeometry(4.4, 0.16, 1.5), mat(C.stone), [0, 0.08, 0.2]),
  );
  const nightMat = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 } },
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv; uniform float uTime;
      float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){
        vec3 col = mix(vec3(0.16,0.15,0.36), vec3(0.03,0.05,0.16), vUv.y);
        vec2 g = vUv * vec2(26., 57.);
        vec2 id = floor(g); vec2 f = fract(g) - .5;
        float h = hash(id);
        vec2 o = (vec2(hash(id + 1.3), hash(id + 2.1)) - .5) * .6;
        float star = step(.86, h) * smoothstep(.09, .0, length(f - o)) * (.55 + .45 * sin(uTime * 2. + h * 60.));
        col += vec3(1., .95, .85) * star;
        vec2 m = (vUv - vec2(.64, .8)) * vec2(1., 2.2);
        float moon = smoothstep(.1, .095, length(m)) * smoothstep(.085, .09, length(m - vec2(.04, .02)));
        col = mix(col, vec3(1., .94, .78), moon);
        gl_FragColor = vec4(col, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  door.add(mesh(new THREE.PlaneGeometry(3.0, 6.6), nightMat, [0, 3.3, 0]));
  const hinge = new THREE.Group();
  hinge.position.set(-1.5, 0, 0.12);
  const leafTex = skyTexture(256, 512, 11);
  const leaf = mesh(new THREE.BoxGeometry(3.0, 6.5, 0.12), mat(0xffffff, { map: leafTex, roughness: 0.6 }), [1.5, 3.26, 0]);
  const knob = mesh(SPHERE, mat(C.gold, { metalness: 0.8, roughness: 0.3 }), [2.75, 3.1, 0.14], [0, 0, 0], 0.11);
  hinge.add(leaf, knob);
  hinge.rotation.y = -1.25;
  door.add(hinge);
  shadows(door);
  g.add(door);
  let doorOpen = true;
  ctx.interactive(door, {
    hint: 'open / close',
    onClick: () => (doorOpen = !doorOpen),
    label: {
      no: 'COVER · OBJECT Nº 00',
      title: '通往夜晚的门',
      sub: 'The Door to Night',
      meta: [['材质', '木、合页、一整片夜空'], ['尺寸', '恰好容纳一个犹豫的人']],
      text: '门的这一侧是下午，另一侧永远是夜晚。绕到门后，你只会看到更多的下午——夜晚只对从正面敲门的人存在。请随手关门，以免星星跑出来。',
    },
  });
  upd.push((t, dt) => {
    nightMat.uniforms.uTime.value = t;
    hinge.rotation.y = damp(hinge.rotation.y, doorOpen ? -1.25 + Math.sin(t * 0.6) * 0.05 : -0.02, 3, dt);
  });

  /* ── Fallen cloud resting at the threshold ── */
  const fallen = makeCloud(0.75, 4);
  fallen.position.set(1.4, 0.25, 1.6);
  g.add(fallen);

  /* ── The Moon That Watches Back ── */
  const eye = new THREE.Group();
  eye.position.set(-17, 15, -26);
  const R = 6.5;
  eye.add(new THREE.Mesh(new THREE.SphereGeometry(R, 64, 32), new THREE.MeshPhysicalMaterial({ color: 0xfbf7ef, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 })));
  const irisTex = canvasTex(128, 256, (c, w, h) => {
    const grd = c.createLinearGradient(0, 0, 0, h);
    grd.addColorStop(0, '#0d0b0a');
    grd.addColorStop(0.34, '#0d0b0a');
    grd.addColorStop(0.37, '#2f5a6e');
    grd.addColorStop(0.7, '#6f9fb5');
    grd.addColorStop(0.92, '#3d6e84');
    grd.addColorStop(1, '#1b2a33');
    c.fillStyle = grd;
    c.fillRect(0, 0, w, h);
    for (let i = 0; i < 260; i++) {
      const x = Math.random() * w;
      c.strokeStyle = `rgba(${Math.random() > 0.5 ? '230,200,140' : '20,40,55'},${0.15 + Math.random() * 0.35})`;
      c.lineWidth = 0.6 + Math.random();
      c.beginPath();
      c.moveTo(x, h * 0.36);
      c.lineTo(x + (Math.random() - 0.5) * 4, h * (0.6 + Math.random() * 0.38));
      c.stroke();
    }
  });
  const iris = new THREE.Mesh(
    new THREE.SphereGeometry(R * 1.006, 64, 16, 0, Math.PI * 2, 0, 0.56),
    new THREE.MeshPhysicalMaterial({ map: irisTex, roughness: 0.25, clearcoat: 1 }),
  );
  iris.rotation.x = Math.PI / 2;
  eye.add(iris);
  g.add(eye);
  const eyeTarget = new THREE.Vector3();
  let blink = 0, nextBlink = 3;
  ctx.interactive(eye, {
    hint: 'stare back',
    onClick: () => (blink = 1),
    label: {
      no: 'CONTRIBUTING WATCHER',
      title: '月之眼',
      sub: 'The Moon That Watches Back',
      meta: [['职务', '本刊特约观察员'], ['工作时间', '每一个你以为没人看着的时刻']],
      text: '它不发光，只是注视。据说当你在深夜第三次刷新同一个页面时，它会轻轻眨一下眼——那是一种温柔的劝告。',
    },
  });
  upd.push((t, dt) => {
    eyeTarget.copy(ctx.camera.position);
    eyeTarget.x += ctx.mouse.x * 14;
    eyeTarget.y += ctx.mouse.y * 9;
    const q = eye.quaternion.clone();
    eye.lookAt(eyeTarget);
    const tq = eye.quaternion.clone();
    eye.quaternion.copy(q).slerp(tq, 1 - Math.exp(-4 * dt));
    nextBlink -= dt;
    if (nextBlink < 0) { blink = 1; nextBlink = 3 + Math.random() * 5; }
    blink = Math.max(0, blink - dt * 4.5);
    eye.scale.y = 1 - Math.sin(blink * Math.PI) * 0.92;
  });

  /* ── Staircase to Nowhere ── */
  const stairs = new THREE.Group();
  stairs.position.set(-7.5, 0, -5);
  const stepM = mat(0xf7f2e8, { roughness: 0.6 });
  const stepGeo = new THREE.BoxGeometry(2.0, 0.22, 0.85);
  const loose = [];
  for (let i = 0; i < 28; i++) {
    const a = i * 0.3;
    const s = mesh(stepGeo, stepM, [Math.cos(a) * 1.5, 0.3 + i * 0.42, Math.sin(a) * 1.5], [0, -a, 0]);
    s.userData.base = s.position.clone();
    s.userData.drift = Math.max(0, i - 17) * 0.18;
    stairs.add(s);
    loose.push(s);
  }
  const topCloud = makeCloud(1.2, 21);
  topCloud.position.set(0.5, 12.8, 0);
  stairs.add(topCloud);
  shadows(stairs);
  g.add(stairs);
  ctx.interactive(stairs, {
    hint: 'climb?',
    label: {
      no: 'COVER · OBJECT Nº 01',
      title: '通往无处的楼梯',
      sub: 'A Staircase to Nowhere in Particular',
      meta: [['台阶', '二十八级，越往上越不确定'], ['终点', '一朵云（暂定）']],
      text: '越往上走，台阶就越不愿意待在原来的位置。有人说顶端是天堂，有人说是阁楼。我们只确定一件事：下来的路，永远比上去的多一级。',
    },
  });
  upd.push((t) => {
    for (const s of loose) {
      const d = s.userData.drift;
      if (!d) continue;
      s.position.x = s.userData.base.x + Math.sin(t * 0.5 + s.position.y) * d;
      s.position.y = s.userData.base.y + Math.sin(t * 0.7 + d * 3) * d * 0.6;
      s.rotation.z = Math.sin(t * 0.4 + d) * d * 0.15;
    }
    topCloud.position.x = 0.5 + Math.sin(t * 0.3) * 0.6;
  });

  /* ── Iridescent pearls ── */
  const pearlM = new THREE.MeshPhysicalMaterial({
    color: 0xf6eee8, roughness: 0.12, metalness: 0.1, clearcoat: 1,
    iridescence: 1, iridescenceIOR: 1.35, iridescenceThicknessMinimum: 180, iridescenceThicknessMaximum: 620,
  });
  [[10, 7, -6, 1.3], [-2.5, 11, -10, 0.8], [13, 13, -16, 1.8], [-12, 4.5, 3, 0.6], [2.5, 14.5, -14, 1.0], [7.5, 2.2, 4, 0.45]].forEach(([x, y, z, s], i) => {
    const p = mesh(SPHERE, pearlM, [x, y, z], [0, 0, 0], s);
    p.castShadow = true;
    const wrap = new THREE.Group();
    wrap.add(p);
    g.add(wrap);
    ctx.float(wrap, { amp: 0.4 + s * 0.2, speed: 0.5 + i * 0.07, lift: 4 + i });
  });

  /* ── De Chirico arcade throwing long shadows ── */
  const arcade = new THREE.Group();
  arcade.position.set(16, 0, -17);
  arcade.rotation.y = -0.55;
  const colM = mat(0xeadfcd, { roughness: 0.9 });
  for (let i = 0; i < 7; i++) {
    arcade.add(mesh(new THREE.CylinderGeometry(0.42, 0.48, 9, 20), colM, [i * 3.1, 4.5, 0]));
    arcade.add(mesh(new THREE.BoxGeometry(1.2, 0.4, 1.2), colM, [i * 3.1, 9.2, 0]));
  }
  arcade.add(mesh(new THREE.BoxGeometry(3.1 * 6 + 1.6, 1.1, 1.4), colM, [9.3, 9.95, 0]));
  shadows(arcade);
  g.add(arcade);

  /* ── A red ball, forever about to roll ── */
  const ball = mesh(SPHERE, mat(C.red, { roughness: 0.4 }), [8.5, 0.55, 6], [0, 0, 0], 0.55);
  ball.castShadow = true;
  g.add(ball);
  upd.push((t) => {
    ball.position.x = 8.5 + Math.sin(t * 0.35) * 1.2;
    ball.rotation.z = -Math.sin(t * 0.35) * 1.2 / 0.55;
  });

  [[-4, 13, -18, 2.2, 31], [10, 17, -26, 2.8, 32], [-20, 9, -12, 1.8, 33]].forEach(([x, y, z, s, seed]) => {
    const c = makeCloud(s, seed);
    c.position.set(x, y, z);
    g.add(c);
    ctx.float(c, { amp: 0.6, speed: 0.25, lift: -2 });
  });

  return { group: g, update: (t, dt) => upd.forEach((f) => f(t, dt)) };
}
