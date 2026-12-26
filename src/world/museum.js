import * as THREE from 'three';
import { C, mat, mesh, lathe, shadows, makeCloud, canvasTex, SPHERE } from './helpers.js';

function pear() {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(lathe([[0, 0], [0.45, 0.05], [0.7, 0.35], [0.72, 0.7], [0.55, 1.05], [0.35, 1.35], [0.27, 1.65], [0.16, 1.86], [0, 1.9]]), mat(0xcdb54e, { roughness: 0.45 })));
  g.add(mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.45, 8), mat(0x5a3b22), [0.04, 2.05, 0], [0, 0, -0.25]));
  g.position.y = -0.9;
  const w = new THREE.Group();
  w.add(g);
  return w;
}

function key() {
  const g = new THREE.Group();
  const brass = mat(C.gold, { metalness: 0.85, roughness: 0.28 });
  g.add(mesh(new THREE.TorusGeometry(0.42, 0.11, 14, 36), brass, [0, 1.15, 0]));
  g.add(mesh(new THREE.CylinderGeometry(0.08, 0.08, 2.1, 12), brass, [0, -0.25, 0]));
  g.add(mesh(new THREE.BoxGeometry(0.45, 0.14, 0.1), brass, [0.22, -1.1, 0]));
  g.add(mesh(new THREE.BoxGeometry(0.3, 0.14, 0.1), brass, [0.15, -0.82, 0]));
  g.add(mesh(new THREE.TorusGeometry(0.12, 0.04, 8, 20), brass, [0, 0.66, 0], [Math.PI / 2, 0, 0]));
  return g;
}

function teacup() {
  const g = new THREE.Group();
  const porcelain = new THREE.MeshPhysicalMaterial({ color: 0xfcfaf5, roughness: 0.2, clearcoat: 1 });
  g.add(new THREE.Mesh(lathe([[0, 0], [0.35, 0], [0.5, 0.15], [0.62, 0.55], [0.66, 0.82], [0.61, 0.82], [0.56, 0.57], [0.45, 0.22], [0, 0.13]]), porcelain));
  g.add(mesh(new THREE.TorusGeometry(0.22, 0.05, 10, 24, Math.PI * 1.1), porcelain, [0.62, 0.45, 0], [0, 0, -Math.PI / 2]));
  g.add(mesh(lathe([[0, 0], [0.9, 0], [1.05, 0.1], [1.0, 0.12], [0.5, 0.05], [0, 0.05]]), porcelain, [0, -0.08, 0]));
  const sea = mesh(new THREE.CircleGeometry(0.585, 40), mat(0x3f7fa6, { roughness: 0.12, metalness: 0.1 }), [0, 0.7, 0], [-Math.PI / 2, 0, 0]);
  g.add(sea);
  const boat = new THREE.Group();
  boat.add(mesh(new THREE.ConeGeometry(0.08, 0.2, 3), mat(0xffffff), [0, 0.12, 0]));
  boat.add(mesh(new THREE.BoxGeometry(0.16, 0.04, 0.07), mat(C.red), [0, 0.02, 0]));
  boat.position.set(0.2, 0.71, 0);
  g.add(boat);
  g.userData.tick = (t) => {
    sea.rotation.y = Math.sin(t * 1.3) * 0.06;
    sea.rotation.x = -Math.PI / 2 + Math.sin(t * 1.7) * 0.05;
    boat.position.set(Math.cos(t * 0.6) * 0.3, 0.71 + Math.sin(t * 2.5) * 0.015, Math.sin(t * 0.6) * 0.3);
    boat.rotation.y = -t * 0.6;
  };
  g.scale.setScalar(1.3);
  return g;
}

function fish() {
  const g = new THREE.Group();
  const scales = mat(0xd65a37, { roughness: 0.35, metalness: 0.15 });
  g.add(mesh(SPHERE, scales, [0, 0, 0], [0, 0, 0], [1.05, 0.52, 0.28]));
  g.add(mesh(new THREE.ConeGeometry(0.45, 0.7, 4), scales, [-1.25, 0, 0], [0, 0, Math.PI / 2], [1, 1, 0.25]));
  g.add(mesh(new THREE.ConeGeometry(0.25, 0.5, 3), scales, [0, 0.55, 0], [0, 0, -0.4], [1, 1, 0.2]));
  for (const z of [-0.23, 0.23]) {
    g.add(mesh(SPHERE, mat(0xffffff), [0.62, 0.12, z], [0, 0, 0], 0.1));
    g.add(mesh(SPHERE, mat(0x111111), [0.67, 0.13, z * 1.12], [0, 0, 0], 0.055));
  }
  return g;
}

function pawn() {
  const ivory = mat(0xf3ead6, { roughness: 0.35 });
  const g = new THREE.Group();
  const body = new THREE.Mesh(lathe([[0, 0], [0.6, 0], [0.62, 0.12], [0.5, 0.22], [0.38, 0.32], [0.24, 0.9], [0.4, 1.0], [0.4, 1.06], [0.18, 1.12], [0, 1.12]]), ivory);
  g.add(body, mesh(SPHERE, ivory, [0, 1.4, 0], [0, 0, 0], 0.34));
  g.position.y = -0.8;
  const w = new THREE.Group();
  w.add(g);
  w.scale.setScalar(1.15);
  return w;
}

const EXHIBITS = [
  { make: pear, label: { title: '一只沉思的梨', sub: 'A Pear, Considering', meta: [['材质', '果肉、迟疑'], ['年代', '某个周二的上午']], text: '它本该在 1666 年落在某位科学家的头上，但它临时改变了主意。科学史因此推迟了几分钟，而梨获得了永恒的悬念。' } },
  { make: key, label: { title: '无门之钥', sub: 'The Key to No Door', meta: [['材质', '黄铜、乡愁'], ['来源', '一扇已经搬走的门']], text: '它能打开的那扇门已于上个世纪搬走，没有留下新地址。钥匙仍然每天练习转动，以免忘记自己的形状。' } },
  { make: teacup, label: { title: '茶杯中的海', sub: 'A Teacup Containing a Small Sea', meta: [['材质', '骨瓷、潮汐、一艘纸船'], ['注意', '满月涨潮，请勿加糖']], text: '杯中的海有自己的天气。那艘小船已经航行了四十年，始终没有找到杯沿——船长认为这说明世界是圆的。' } },
  { make: fish, swim: true, label: { title: '把天空误认作海的鱼', sub: 'A Fish Who Mistook the Sky for Water', meta: [['材质', '鳞片、自信'], ['速度', '每小时两朵云']], text: '它从未发现自己的错误，所以也从未感到不幸。馆方决定不告诉它。我们也请你保守这个秘密。' } },
  { make: pawn, label: { title: '拒绝前进的卒', sub: 'The Pawn Who Refused to Advance', meta: [['材质', '象牙色树脂、固执'], ['战绩', '零胜零负，永不被吃']], text: '棋盘上唯一拒绝向前走的棋子。它说：“既然只能前进，那我选择向上。”于是它离开了棋盘，也离开了所有的规则。' } },
  { make: () => makeCloud(0.55, 88), label: { title: '一朵借来的云', sub: 'A Borrowed Cloud', meta: [['材质', '水汽、押金'], ['借期', '1997 年夏天至今']], text: '借自某个已经结束的暑假，至今尚未归还。偶尔，它会在展馆里下一场很小的雨，像是在想家。' } },
];

export function buildMuseum(ctx) {
  const g = new THREE.Group();
  const upd = [];

  const checker = canvasTex(512, 512, (c, w) => {
    const n = 16, s = w / n;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        c.fillStyle = (x + y) % 2 ? '#efe6d6' : '#c9b8a6';
        c.fillRect(x * s, y * s, s, s);
      }
  });
  const floor = mesh(new THREE.CircleGeometry(14, 96), mat(0xffffff, { map: checker, roughness: 0.55 }), [0, 0.02, 0], [-Math.PI / 2, 0, 0]);
  floor.receiveShadow = true;
  g.add(floor);
  g.add(mesh(new THREE.TorusGeometry(14, 0.12, 8, 120), mat(C.ink), [0, 0.04, 0], [Math.PI / 2, 0, 0]));

  const stoneM = mat(0xeee5d6, { roughness: 0.85 });
  const N = EXHIBITS.length;
  EXHIBITS.forEach((ex, i) => {
    const a = (i / N) * Math.PI * 2 + Math.PI / 2 + 0.3;
    const R = 9;
    const x = Math.cos(a) * R, z = Math.sin(a) * R;
    const h = 3 + ((i * 7) % 4) * 0.6;
    const col = new THREE.Group();
    col.position.set(x, 0, z);
    col.add(mesh(new THREE.BoxGeometry(1.6, 0.35, 1.6), stoneM, [0, 0.17, 0]));
    col.add(mesh(new THREE.CylinderGeometry(0.52, 0.58, h, 18), stoneM, [0, h / 2 + 0.35, 0]));
    col.add(mesh(new THREE.BoxGeometry(1.4, 0.3, 1.4), stoneM, [0, h + 0.5, 0]));
    shadows(col);
    g.add(col);

    const obj = ex.make();
    const holder = new THREE.Group();
    holder.position.set(x, h + 2.5, z);
    holder.add(obj);
    shadows(holder, true, false);
    g.add(holder);
    ctx.float(holder, { amp: 0.3, speed: 0.7 + i * 0.1, lift: 3 + i * 0.8 });
    ctx.interactive(obj, {
      hint: 'read the label',
      label: { no: `EXHIBIT Nº 0${i + 1}`, ...ex.label },
    });
    const phase = i * 1.3;
    upd.push((t) => {
      if (ex.swim) {
        obj.position.set(Math.cos(t * 0.8 + phase) * 1.8, Math.sin(t * 1.6) * 0.3, Math.sin(t * 0.8 + phase) * 1.8);
        obj.rotation.y = -(t * 0.8 + phase) - Math.PI / 2;
        obj.rotation.x = Math.sin(t * 6) * 0.08;
      } else {
        obj.rotation.y = t * 0.35 + phase;
        obj.rotation.z = Math.sin(t * 0.6 + phase) * 0.12;
      }
      obj.userData.tick?.(t);
    });
  });

  /* ── The Column That Forgot Its Order ── */
  const drums = new THREE.Group();
  const drumM = mat(0xf4ede0, { roughness: 0.7, flatShading: true });
  drums.add(mesh(new THREE.BoxGeometry(3.2, 0.6, 3.2), drumM, [0, 0.3, 0]));
  const pieces = [];
  for (let i = 0; i < 7; i++) {
    const d = mesh(new THREE.CylinderGeometry(1.05, 1.1, 1.3, 16), drumM, [0, 1.25 + i * 1.75, 0]);
    d.userData.i = i;
    drums.add(d);
    pieces.push(d);
  }
  const capital = mesh(new THREE.BoxGeometry(2.8, 0.6, 2.8), drumM, [0, 14, 0]);
  drums.add(capital);
  pieces.push(capital);
  shadows(drums);
  g.add(drums);
  ctx.interactive(drums, {
    hint: 'the column',
    label: {
      no: 'CENTREPIECE',
      title: '忘记了柱式的柱子',
      sub: 'The Column That Forgot Its Order',
      meta: [['柱式', '多立克？爱奥尼？记不清了'], ['承重', '只承担一点点天空']],
      text: '它曾经支撑一座神殿。神殿倒塌之后，它决定不再承担任何重量——包括它自己的。各段石鼓之间的空隙，是它为自己留下的呼吸。',
    },
  });
  upd.push((t) => {
    const lev = ctx.levity;
    for (const p of pieces) {
      const i = p.userData.i ?? 7;
      const gap = 0.25 + Math.sin(t * 0.5 + i * 0.6) * 0.2 + lev * 0.6;
      p.position.y = 1.25 + i * (1.5 + gap);
      p.rotation.y = t * 0.12 * (i % 2 ? 1 : -1);
      p.rotation.z = Math.sin(t * 0.4 + i) * 0.04 * i;
    }
  });

  return { group: g, update: (t, dt) => upd.forEach((f) => f(t, dt)) };
}
