import * as THREE from 'three';
import { C, mat, mesh, shadows, makeCloud, canvasTex, rng, damp } from './helpers.js';

const GITHUB = 'https://github.com/JFeng2048';

export function buildMasthead(ctx) {
  const g = new THREE.Group();

  /* ── A tower of books climbing into a cloud ── */
  const tower = new THREE.Group();
  tower.position.set(5.5, 0, -6);
  const r = rng(2048);
  const palette = [C.red, C.ochre, 0x5f86a6, C.celadon, C.rose, 0x2b2622, 0xf3ead6, C.lilac];
  const pages = mat(0xf7f1e4, { roughness: 0.9 });
  const books = [];
  let y = 0;
  for (let i = 0; i < 64; i++) {
    const h = 0.3 + r() * 0.3, w = 2.0 + r() * 1.1, d = 1.4 + r() * 0.6;
    const book = new THREE.Group();
    const cover = mat(palette[Math.floor(r() * palette.length)], { roughness: 0.7 });
    book.add(mesh(new THREE.BoxGeometry(w, h, d), cover));
    book.add(mesh(new THREE.BoxGeometry(w - 0.08, h * 0.8, d + 0.02), pages, [0.05, 0, 0]));
    book.position.y = y + h / 2;
    book.rotation.y = i * 0.17 + (r() - 0.5) * 0.5;
    book.userData = { i, baseY: book.position.y, ry: book.rotation.y };
    y += h;
    tower.add(book);
    books.push(book);
  }
  const crown = makeCloud(1.6, 2049);
  crown.position.set(0, y + 0.8, 0);
  tower.add(crown);
  shadows(tower);
  g.add(tower);
  ctx.interactive(tower, {
    hint: 'the archive',
    label: {
      no: 'ARCHIVE · ALL ISSUES',
      title: '往期合订本',
      sub: 'The Complete Back Catalogue',
      meta: [['册数', '六十四，且仍在增长'], ['高度', '已经超过了天气']],
      text: '本刊所有往期都在这里，按照“想起它们的顺序”堆放。最上面那本永远还没有写完——它在云里，等着下一个下午。',
    },
  });

  /* ── The envelope ── */
  const env = new THREE.Group();
  env.position.set(-1.2, 5.6, 1.5);
  const paperM = mat(0xf4ecdc, { roughness: 0.85, side: THREE.DoubleSide });
  const body = mesh(new THREE.BoxGeometry(4, 2.6, 0.06), paperM);
  env.add(body);

  const letterTex = canvasTex(720, 460, (c, w, h) => {
    c.fillStyle = '#fffdf7';
    c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(95,134,166,.25)';
    for (let yy = 120; yy < h; yy += 44) { c.beginPath(); c.moveTo(40, yy); c.lineTo(w - 40, yy); c.stroke(); }
    c.fillStyle = '#c8432a';
    c.font = '500 20px "DM Mono", monospace';
    c.fillText('LETTERS TO THE EDITOR · 致编辑的信', 44, 64);
    c.fillStyle = '#1f1b17';
    c.font = 'italic 44px "Cormorant Garamond", serif';
    c.fillText('Dear Editor,', 44, 150);
    c.font = '26px "Noto Serif SC", serif';
    c.fillText('我在你的杂志里迷路了，但很愉快。', 44, 205);
    c.fillText('请把回信寄往：', 44, 250);
    c.font = 'italic 600 48px "Bodoni Moda", serif';
    c.fillStyle = '#c8432a';
    c.fillText('github.com/JFeng2048', 44, 330);
    c.font = '20px "DM Mono", monospace';
    c.fillStyle = '#5b5148';
    c.fillText('— click once more to post it ↗', 44, 400);
  });
  const letter = mesh(new THREE.PlaneGeometry(3.6, 2.3), new THREE.MeshStandardMaterial({ map: letterTex, roughness: 0.9 }), [0, 0, 0.035]);
  env.add(letter);
  const pocket = new THREE.Shape();
  pocket.moveTo(-2, -1.3); pocket.lineTo(2, -1.3); pocket.lineTo(2, 1.3); pocket.lineTo(0, 0.1); pocket.lineTo(-2, 1.3); pocket.closePath();
  env.add(mesh(new THREE.ShapeGeometry(pocket), paperM, [0, 0, 0.05]));

  const flapPivot = new THREE.Group();
  flapPivot.position.set(0, 1.3, 0.06);
  const flapShape = new THREE.Shape();
  flapShape.moveTo(-2, 0); flapShape.lineTo(2, 0); flapShape.lineTo(0, -1.55); flapShape.closePath();
  const flap = mesh(new THREE.ShapeGeometry(flapShape), mat(0xefe4cf, { roughness: 0.85, side: THREE.DoubleSide }));
  flapPivot.add(flap);
  const sealTex = canvasTex(256, 256, (c, w) => {
    const grd = c.createRadialGradient(110, 100, 10, 128, 128, 128);
    grd.addColorStop(0, '#e05a3d');
    grd.addColorStop(1, '#9e2c18');
    c.fillStyle = grd;
    c.fillRect(0, 0, w, w);
    c.strokeStyle = 'rgba(255,220,200,.35)';
    c.lineWidth = 6;
    c.beginPath(); c.arc(128, 128, 96, 0, 6.283); c.stroke();
    c.fillStyle = 'rgba(70,15,5,.55)';
    c.font = 'italic 600 150px "Bodoni Moda", serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('J', 132, 136);
  });
  const sealSide = mat(0xa8301b, { roughness: 0.4 });
  const seal = mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.1, 32), [sealSide, mat(0xffffff, { map: sealTex, roughness: 0.4 }), sealSide], [0, -1.45, 0.06], [Math.PI / 2, 0, 0]);
  flapPivot.add(seal);
  env.add(flapPivot);
  shadows(env, true, true);
  g.add(env);
  const envWrap = new THREE.Group();
  g.remove(env);
  envWrap.add(env);
  g.add(envWrap);
  ctx.float(envWrap, { amp: 0.35, speed: 0.7, lift: 3 });

  let opened = false;
  ctx.interactive(env, {
    hint: 'open the letter',
    onClick: () => {
      if (!opened) {
        opened = true;
        ctx.ui.setHint('post to GitHub ↗');
      } else {
        window.open(GITHUB, '_blank', 'noopener');
      }
    },
    onHover: (h) => h && opened && ctx.ui.setHint('post to GitHub ↗'),
  });

  /* ── Pigeon-hole: a few letters drifting from the tower ── */
  const strays = Array.from({ length: 7 }, (_, i) => {
    const s = mesh(new THREE.PlaneGeometry(0.8, 0.52), paperM);
    s.userData = { ph: i * 0.9, R: 3 + i * 0.6 };
    s.castShadow = true;
    g.add(s);
    return s;
  });

  return {
    group: g,
    update(t, dt) {
      for (const b of books) {
        const k = b.userData.i / books.length;
        b.position.x = Math.sin(t * 0.45 + k * 4) * k * k * 1.6 + ctx.levity * Math.sin(b.userData.i) * k * 3;
        b.position.z = Math.cos(t * 0.35 + k * 3) * k * k * 0.8;
        b.position.y = b.userData.baseY + ctx.levity * k * 6;
        b.rotation.y = b.userData.ry + Math.sin(t * 0.3 + k * 6) * 0.15 * k + ctx.levity * k * 2;
      }
      crown.position.x = books[books.length - 1].position.x;
      crown.position.y = books[books.length - 1].position.y + 1;

      flapPivot.rotation.x = damp(flapPivot.rotation.x, opened ? Math.PI * 0.92 : 0, 3, dt);
      letter.position.y = damp(letter.position.y, opened ? 1.75 : 0, 2.2, dt);
      letter.position.z = opened ? 0.02 : 0.035;
      env.rotation.y = damp(env.rotation.y, -0.25 + ctx.mouse.x * 0.35, 2.5, dt);
      env.rotation.x = damp(env.rotation.x, -ctx.mouse.y * 0.2, 2.5, dt);
      env.rotation.z = Math.sin(t * 0.6) * 0.04;

      for (const s of strays) {
        const u = s.userData;
        const a = t * 0.3 + u.ph;
        s.position.set(5.5 + Math.cos(a) * u.R, 6 + ((t * 0.6 + u.ph * 3) % 18), -6 + Math.sin(a) * u.R);
        s.rotation.set(Math.sin(t + u.ph) * 0.8, a * 2, Math.cos(t * 0.8 + u.ph) * 0.6);
      }
    },
  };
}
