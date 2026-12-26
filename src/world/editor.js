import * as THREE from 'three';
import { C, mat, mesh, lathe, shadows, makeCloud, damp } from './helpers.js';

export function buildEditor(ctx) {
  const g = new THREE.Group();

  /* ── The Invisible Reader ── */
  const reader = new THREE.Group();
  reader.position.set(0, 0, 0);
  g.add(reader);

  const hat = new THREE.Group();
  const hatM = mat(0x221e1b, { roughness: 0.5 });
  const crown = lathe([[0, 1.0], [0.5, 0.98], [0.76, 0.86], [0.85, 0.56], [0.82, 0.22], [0.84, 0.06], [1.22, 0.03], [1.38, 0.1], [1.42, 0.05], [1.32, -0.02], [0.8, -0.03], [0, -0.03]], 64);
  hat.add(new THREE.Mesh(crown, hatM));
  hat.add(mesh(new THREE.CylinderGeometry(0.845, 0.84, 0.2, 64, 1, true), mat(0x4a1c14, { roughness: 0.4, side: THREE.DoubleSide }), [0, 0.16, 0]));
  hat.scale.setScalar(1.55);
  hat.position.set(0, 8.3, 0);
  reader.add(hat);

  const apple = new THREE.Group();
  const appleM = mat(0x86b24c, { roughness: 0.38 });
  apple.add(new THREE.Mesh(lathe([[0, 0.06], [0.3, 0], [0.6, 0.12], [0.78, 0.4], [0.8, 0.7], [0.68, 0.98], [0.45, 1.08], [0.2, 1.02], [0.06, 0.93], [0, 0.9]], 48), appleM));
  apple.add(mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.4, 8), mat(0x5a3b22), [0.03, 1.1, 0], [0, 0, -0.2]));
  const leafShape = new THREE.Shape();
  leafShape.moveTo(0, 0);
  leafShape.quadraticCurveTo(0.22, 0.12, 0.46, 0);
  leafShape.quadraticCurveTo(0.22, -0.12, 0, 0);
  apple.add(mesh(new THREE.ShapeGeometry(leafShape), mat(0x4f8a3a, { side: THREE.DoubleSide }), [0.06, 1.15, 0], [0.4, 0, 0.5]));
  apple.scale.setScalar(1.25);
  apple.position.set(0, 5.65, 1.25);
  reader.add(apple);

  const specs = new THREE.Group();
  const wire = mat(0x3a3026, { metalness: 0.6, roughness: 0.35 });
  const lensM = new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 0.9, roughness: 0.05, thickness: 0.05, transparent: true, opacity: 0.35 });
  for (const x of [-0.56, 0.56]) {
    specs.add(mesh(new THREE.TorusGeometry(0.42, 0.035, 10, 48), wire, [x, 0, 0]));
    specs.add(mesh(new THREE.CircleGeometry(0.4, 32), lensM, [x, 0, 0]));
    specs.add(mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.2, 6), wire, [x * 1.72, 0.05, -1.1], [Math.PI / 2, 0, 0]));
  }
  specs.add(mesh(new THREE.TorusGeometry(0.15, 0.03, 8, 20, Math.PI), wire, [0, 0.05, 0]));
  specs.position.set(0, 7.25, 1.0);
  reader.add(specs);
  shadows(reader);
  ctx.float(reader, { amp: 0.25, speed: 0.6, lift: 3 });

  let tip = 0;
  let puffs = [];
  ctx.interactive(hat, {
    hint: 'raise the hat',
    onClick: () => {
      tip = 1;
      const p = makeCloud(0.22, (Math.random() * 1000) | 0);
      p.position.set(0, 9.3, 0);
      p.userData.life = 0;
      reader.add(p);
      puffs.push(p);
    },
    label: {
      no: 'EDITOR · OBJECT Nº 02',
      title: '隐形读者的帽子',
      sub: 'Hat of the Invisible Reader',
      meta: [['主人', '正在阅读本页的你'], ['状态', '戴着，但无人可戴']],
      text: '每一位读者都会在这本杂志里留下一顶帽子。脸没有必要——反正你看书的时候，也看不见自己的脸。轻轻点它，它会礼貌地向你致意。',
    },
  });
  ctx.interactive(apple, {
    hint: 'an apple?',
    label: {
      no: 'EDITOR · OBJECT Nº 03',
      title: '遮住面孔的苹果',
      sub: 'The Apple Before the Face',
      meta: [['品种', '好奇心'], ['用途', '挡住一切显而易见的东西']],
      text: '我们总想看见被遮住的东西。苹果后面也许是一张脸，也许是另一只苹果，也许只是一个刚刚开始的下午。',
    },
  });

  /* ── Ceci n'est pas une pipe ── */
  const pipe = new THREE.Group();
  const wood = mat(0x7a4528, { roughness: 0.45 });
  const bowl = new THREE.Mesh(lathe([[0, 0], [0.3, 0.02], [0.42, 0.2], [0.46, 0.7], [0.44, 0.95], [0.36, 0.95], [0.36, 0.25], [0, 0.22]], 40), wood);
  pipe.add(bowl);
  const curve = new THREE.CubicBezierCurve3(
    new THREE.Vector3(0.35, 0.25, 0), new THREE.Vector3(1.0, 0.2, 0),
    new THREE.Vector3(1.8, 0.6, 0), new THREE.Vector3(2.7, 0.75, 0),
  );
  pipe.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 32, 0.09, 12), mat(0x1c1815, { roughness: 0.3 })));
  pipe.position.set(4.2, 4.4, 0.5);
  pipe.scale.setScalar(1.15);
  const pipeWrap = new THREE.Group();
  pipeWrap.add(pipe);
  shadows(pipeWrap);
  g.add(pipeWrap);
  ctx.float(pipeWrap, { amp: 0.35, speed: 0.8, lift: 5 });
  ctx.interactive(pipe, {
    hint: 'ceci n’est pas…',
    label: {
      no: 'EDITOR · OBJECT Nº 04',
      title: '这不是一个烟斗',
      sub: 'Ceci n’est pas une pipe',
      meta: [['构成', '1,536 个三角形'], ['致敬', '一位戴圆顶礼帽的比利时画家']],
      text: '它确实不是烟斗。它是一些三角形，被光照亮，被你的眼睛误认为烟斗。从某种意义上说，这本杂志里的一切都是如此——包括你此刻读到的这句话。',
    },
  });

  /* ── A tiny plinth with a single word ── */
  const plinth = mesh(new THREE.BoxGeometry(2.4, 1.2, 2.4), mat(C.stone), [0, 0.6, 0]);
  plinth.receiveShadow = plinth.castShadow = true;
  g.add(plinth);

  return {
    group: g,
    update(t, dt) {
      hat.rotation.y = t * 0.15;
      tip = Math.max(0, tip - dt * 0.9);
      const s = Math.sin(tip * Math.PI);
      hat.position.y = 8.3 + s * 1.2;
      hat.rotation.z = s * 0.35;
      apple.rotation.y = Math.sin(t * 0.4) * 0.4;
      specs.rotation.y = damp(specs.rotation.y, ctx.mouse.x * 0.35, 3, dt);
      specs.rotation.x = damp(specs.rotation.x, -ctx.mouse.y * 0.2, 3, dt);
      pipe.rotation.y = Math.sin(t * 0.3) * 0.6 - 0.4;
      pipe.rotation.z = Math.sin(t * 0.5) * 0.15;
      puffs = puffs.filter((p) => {
        p.userData.life += dt;
        p.position.y += dt * 1.2;
        p.scale.setScalar(0.22 + p.userData.life * 0.25);
        if (p.userData.life > 4) { reader.remove(p); return false; }
        return true;
      });
    },
  };
}
