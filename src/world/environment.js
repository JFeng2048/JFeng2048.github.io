import * as THREE from 'three';
import { C, mat, makeCloud, shadows, canvasTex, rng } from './helpers.js';

export const HORIZON = 0xefe5d6;

export function createSky() {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uTop: { value: new THREE.Color(0xaec4d9) },
      uMid: { value: new THREE.Color(0xf2dccb) },
      uHorizon: { value: new THREE.Color(HORIZON) },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec3 vDir;
      uniform vec3 uTop, uMid, uHorizon;
      void main() {
        vec3 d = normalize(vDir);
        float h = d.y;
        vec3 c = mix(uHorizon, uMid, smoothstep(0.0, 0.14, h));
        c = mix(c, uTop, smoothstep(0.12, 0.7, h));
        vec3 sunDir = normalize(vec3(-0.62, 0.16, -0.77));
        float s = max(dot(d, sunDir), 0.0);
        c += vec3(1.0, 0.82, 0.62) * pow(s, 24.0) * 0.28 + vec3(1.0, 0.95, 0.85) * smoothstep(0.9993, 0.9996, s) * 0.5;
        if (h < 0.0) c = uHorizon;
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1400, 48, 24), m);
  sky.frustumCulled = false;
  sky.renderOrder = -1;
  return sky;
}

export function createGround() {
  const tex = canvasTex(256, 256, (g, w, h) => {
    g.fillStyle = '#e9dfcf';
    g.fillRect(0, 0, w, h);
    const r = rng(9);
    for (let i = 0; i < 2600; i++) {
      const v = 200 + r() * 40;
      g.fillStyle = `rgba(${v},${v - 12},${v - 30},${0.18 + r() * 0.2})`;
      g.fillRect(r() * w, r() * h, 1 + r() * 2, 1);
    }
  });
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(300, 300);
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(5000, 5000),
    mat(0xffffff, { map: tex, roughness: 1 }),
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.z = -250;
  ground.receiveShadow = true;
  return ground;
}

/** Colossal shapes resting on the far horizon, faded by fog. */
export function createGiants() {
  const g = new THREE.Group();
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(34, 64, 32), mat(C.lilac, { roughness: 0.5 }));
  sphere.position.set(-150, -6, -230);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(30, 3.2, 24, 96), mat(C.rose, { roughness: 0.6 }));
  ring.position.set(130, 24, -170);
  ring.rotation.y = -0.6;
  const egg = new THREE.Mesh(new THREE.SphereGeometry(20, 48, 32), mat(0xf6efe2, { roughness: 0.35 }));
  egg.scale.set(1, 1.35, 1);
  egg.position.set(-120, 22, -470);
  const pyramid = new THREE.Mesh(new THREE.ConeGeometry(30, 46, 4), mat(C.ochre, { roughness: 0.9 }));
  pyramid.position.set(140, 23, -430);
  pyramid.rotation.y = 0.4;
  const moonPear = new THREE.Mesh(new THREE.SphereGeometry(9, 32, 20), mat(C.celadon));
  moonPear.position.set(40, 70, -620);
  g.add(sphere, ring, egg, pyramid, moonPear);
  shadows(g, false, true);

  // drifting high clouds along the whole route
  const r = rng(77);
  const clouds = [];
  for (let i = 0; i < 18; i++) {
    const c = makeCloud(1.8 + r() * 2.4, 100 + i);
    c.position.set((r() - 0.5) * 240, 30 + r() * 30, 20 - r() * 600);
    c.userData.speed = 0.4 + r() * 0.8;
    g.add(c);
    clouds.push(c);
  }
  return {
    group: g,
    update(t, dt) {
      ring.rotation.z = t * 0.05;
      for (const c of clouds) {
        c.position.x += c.userData.speed * dt;
        if (c.position.x > 130) c.position.x = -130;
      }
    },
  };
}
