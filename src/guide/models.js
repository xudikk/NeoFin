// Maketdagi 3D modellar. Hammasi kodda yasaladi (tashqi fayl yo'q), shuning uchun oflayn ishlaydi.
// Kit har bir detalni rangi bilan yig'adi va oxirida 3 ta mesh'ga birlashtiradi:
// bino 40–80 detaldan iborat bo'lsa ham, videokarta uchun 3 ta chizish buyrug'i.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const MATS = {
  matte: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, metalness: 0 }),
  shiny: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.35 }),
  light: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }),
};
// Umumiy materiallar sahna yopilganda o'chirilmasligi kerak
Object.values(MATS).forEach((m) => { m.userData.shared = true; });

const WHITE = 0xfbfaf5, STONE = 0xe9e4d8, STONE2 = 0xd5cebf, DARK = 0x24332f, GLASS = 0x9fd3e6, STEEL = 0xaab8b8, GOLD = 0xf2b01e, WOOD = 0x9a6b45, SKIN = 0xeebd96;
const shade = (hex, k) => new THREE.Color(hex).multiplyScalar(k).getHex();
const tint = (hex, k) => new THREE.Color(hex).lerp(new THREE.Color(0xffffff), k).getHex();

export class Kit {
  constructor() { this.parts = { matte: [], shiny: [], light: [] }; }

  add(geo, color, [x, y, z] = [0, 0, 0], { rot = [0, 0, 0], mat = 'matte' } = {}) {
    let g = geo.index ? geo.toNonIndexed() : geo;
    g.deleteAttribute('uv');
    g.applyMatrix4(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(1, 1, 1)));
    const c = new THREE.Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3));
    this.parts[mat].push(g);
    return this;
  }

  /** Yumaloq qirrali quti; pos — pastki yuzasining markazi */
  box(w, h, d, color, [x, y, z], o = {}) {
    const r = Math.min(o.r ?? 0.05, w / 2.01, h / 2.01, d / 2.01);
    return this.add(new RoundedBoxGeometry(w, h, d, 2, r), color, [x, y + h / 2, z], o);
  }
  cyl(rt, rb, h, color, [x, y, z], o = {}) { return this.add(new THREE.CylinderGeometry(rt, rb, h, o.seg || 28), color, [x, y + h / 2, z], o); }
  ball(r, color, pos, o = {}) { return this.add(new THREE.SphereGeometry(r, 24, 16, 0, Math.PI * 2, 0, o.half ? Math.PI / 2 : Math.PI), color, pos, o); }
  ring(r, t, color, pos, o = {}) { return this.add(new THREE.TorusGeometry(r, t, 10, 48), color, pos, o); }
  /** Uchburchak tom; pos — asos markazi */
  gable(w, h, d, color, [x, y, z], o = {}) {
    const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(0, h); s.closePath();
    return this.add(new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: false }).translate(0, 0, -d / 2), color, [x, y, z], o);
  }

  build() {
    const g = new THREE.Group();
    for (const [k, list] of Object.entries(this.parts)) {
      if (!list.length) continue;
      const m = new THREE.Mesh(mergeGeometries(list), MATS[k]);
      m.castShadow = k !== 'light'; m.receiveShadow = k !== 'light';
      g.add(m);
      list.forEach((x) => x.dispose());
    }
    return g;
  }
}

function person(k, color, x = 0, z = 0, { hood = false, scale = 1 } = {}) {
  const s = scale, P = (a, b, c) => [x + a * s, b * s, z + c * s];
  for (const q of [-0.17, 0.17]) {
    k.box(0.26 * s, 0.75 * s, 0.28 * s, 0x33413f, P(q, 0.06, 0), { r: 0.09 });
    k.box(0.28 * s, 0.14 * s, 0.42 * s, DARK, P(q, 0, 0.06), { r: 0.06 });
  }
  k.add(new THREE.CapsuleGeometry(0.36 * s, 0.5 * s, 6, 20), color, P(0, 1.2, 0));
  for (const q of [-1, 1]) {
    k.add(new THREE.CapsuleGeometry(0.115 * s, 0.5 * s, 4, 12), shade(color, 0.9), P(q * 0.44, 1.2, 0.05), { rot: [-0.25, 0, q * 0.2] });
    k.ball(0.12 * s, SKIN, P(q * 0.51, 0.86, 0.16));
  }
  k.ball(0.33 * s, SKIN, P(0, 2.0, 0));
  for (const q of [-0.11, 0.11]) k.ball(0.04 * s, DARK, P(q, 2.03, 0.31));
  if (hood) {
    k.add(new THREE.SphereGeometry(0.4 * s, 24, 16, Math.PI * 0.86, Math.PI * 1.28), color, P(0, 2.02, -0.02));
    k.box(0.5 * s, 0.13 * s, 0.1 * s, DARK, P(0, 1.96, 0.27), { r: 0.04 });
  } else {
    k.add(new THREE.SphereGeometry(0.355 * s, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), 0x3a2a20, P(0, 2.04, -0.04), { rot: [-0.25, 0, 0] });
  }
}

function bigPhone(k, color, x, z, h = 1.9, tilt = 0) {
  k.box(1.02, h, 0.13, DARK, [x, 0.12, z], { r: 0.06, mat: 'shiny', rot: [tilt, 0, 0] });
  k.box(0.9, h - 0.16, 0.02, 0xf4fbf7, [x, 0.2, z + 0.065], { r: 0.01, mat: 'light' });
  k.box(0.9, 0.34, 0.03, color, [x, h - 0.3, z + 0.068], { r: 0.01, mat: 'light' });
  k.box(0.62, 0.3, 0.03, tint(color, 0.72), [x, h - 0.82, z + 0.07], { r: 0.01, mat: 'light' });
  k.box(0.62, 0.24, 0.03, color, [x, 0.36, z + 0.07], { r: 0.01, mat: 'light' });
}

function columns(k, n, w, h, y, z, r = 0.11) {
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + (i * w) / (n - 1);
    k.cyl(r, r * 1.12, h, WHITE, [x, y, z], { seg: 18 });
    k.box(r * 3, 0.09, r * 3, STONE, [x, y, z], { r: 0.02 });
    k.box(r * 3, 0.09, r * 3, STONE, [x, y + h - 0.09, z], { r: 0.02 });
  }
}

function coinSign(k, x, y, z, r) {
  k.cyl(r, r, 0.08, GOLD, [x, y, z], { rot: [Math.PI / 2, 0, 0], mat: 'shiny' });
  k.cyl(r * 0.72, r * 0.72, 0.1, tint(GOLD, 0.35), [x, y, z + 0.01], { rot: [Math.PI / 2, 0, 0], mat: 'shiny' });
}

function rack(k, x, z, h, color) {
  k.box(0.85, h, 0.85, 0x33474a, [x, 0, z], { r: 0.06, mat: 'shiny' });
  k.box(0.85, 0.12, 0.87, color, [x, h - 0.16, z], { r: 0.03 });
  for (let y = 0.2; y < h - 0.35; y += 0.27) {
    k.box(0.68, 0.17, 0.04, 0x1d2c2e, [x, y, z + 0.42], { r: 0.015 });
    k.box(0.08, 0.06, 0.03, color, [x - 0.24, y + 0.055, z + 0.45], { r: 0.01, mat: 'light' });
    k.box(0.08, 0.06, 0.03, 0xd8f26b, [x - 0.12, y + 0.055, z + 0.45], { r: 0.01, mat: 'light' });
    k.box(0.24, 0.03, 0.03, 0x6d8587, [x + 0.16, y + 0.07, z + 0.45], { r: 0.01 });
  }
}

const BUILDERS = {
  /** Odam va uning telefoni */
  user(k, c) { person(k, c, -0.55, 0.1); bigPhone(k, c, 0.65, 0, 2.0); return 2.6; },
  person(k, c) { person(k, c); return 2.5; },
  /** Bir necha odam — aksiyadorlar, mijozlar */
  people(k, c) { person(k, c, 0, 0.35); person(k, 0xf0785a, -0.95, -0.25, { scale: 0.92 }); person(k, 0x4d7fe0, 0.95, -0.25, { scale: 0.96 }); return 2.5; },
  scammer(k, c) {
    person(k, c, -0.35, 0, { hood: true });
    k.box(1.1, 0.08, 0.7, WOOD, [0.75, 0.85, 0.2]);
    for (const x of [0.3, 1.2]) k.box(0.08, 0.85, 0.5, shade(WOOD, 0.75), [x, 0, 0.2]);
    k.box(0.6, 0.42, 0.05, DARK, [0.78, 0.95, 0.05], { rot: [-0.2, 0, 0], mat: 'shiny' });
    k.box(0.5, 0.32, 0.03, 0xf0583f, [0.78, 1.0, 0.09], { rot: [-0.2, 0, 0], mat: 'light' });
    return 2.6;
  },
  bank(k, c) {
    k.box(3.1, 0.14, 2.4, STONE2, [0, 0, 0.1]); k.box(2.85, 0.14, 2.15, STONE, [0, 0.14, 0.05]);
    k.box(2.5, 1.55, 1.35, STONE, [0, 0.28, -0.25]);
    k.box(2.5, 0.2, 1.37, c, [0, 0.28, -0.25]);
    columns(k, 5, 2.3, 1.5, 0.28, 0.72);
    k.box(0.56, 1.0, 0.08, shade(c, 0.6), [0, 0.28, 0.44], { r: 0.03 });
    for (const x of [-0.82, 0.82]) k.box(0.42, 0.72, 0.06, GLASS, [x, 0.72, 0.44], { r: 0.03, mat: 'shiny' });
    k.box(2.85, 0.22, 2.1, WHITE, [0, 1.8, 0.05]);
    k.gable(2.95, 0.78, 2.1, c, [0, 2.02, 0.05]);
    k.gable(2.3, 0.56, 0.06, WHITE, [0, 2.08, 1.1]);
    coinSign(k, 0, 2.3, 1.14, 0.17);
    return 3.1;
  },
  central(k, c) {
    k.box(4.1, 0.16, 2.9, STONE2, [0, 0, 0]); k.box(3.8, 0.16, 2.65, STONE, [0, 0.16, 0]);
    k.box(3.5, 1.45, 1.6, STONE, [0, 0.32, -0.3]);
    for (const s of [-1, 1]) {
      k.box(0.85, 1.75, 2.0, WHITE, [s * 1.4, 0.32, -0.12]);
      k.box(0.95, 0.14, 2.1, c, [s * 1.4, 2.07, -0.12]);
      for (const y of [0.62, 1.32]) k.box(0.4, 0.46, 0.06, GLASS, [s * 1.4, y, 0.88], { mat: 'shiny', r: 0.03 });
    }
    columns(k, 5, 1.7, 1.75, 0.32, 0.78, 0.1);
    k.box(0.6, 1.1, 0.08, shade(c, 0.55), [0, 0.32, 0.51], { r: 0.03 });
    k.box(2.05, 0.2, 2.1, WHITE, [0, 2.07, 0]);
    k.gable(2.1, 0.55, 0.3, WHITE, [0, 2.27, 0.88]); coinSign(k, 0, 2.38, 1.06, 0.15);
    k.cyl(0.82, 0.88, 0.5, WHITE, [0, 2.27, -0.2]);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; k.box(0.12, 0.3, 0.12, GLASS, [Math.sin(a) * 0.84, 2.37, -0.2 + Math.cos(a) * 0.84], { rot: [0, a, 0], mat: 'shiny' }); }
    k.ball(0.84, c, [0, 2.77, -0.2], { half: true, mat: 'shiny' });
    k.cyl(0.05, 0.05, 0.6, STEEL, [0, 3.55, -0.2]); k.box(0.5, 0.28, 0.03, 0x1f9d6b, [0.27, 3.85, -0.2], { r: 0.01 });
    return 4.2;
  },
  /** Protsessing: hamma yo'llar kesishadigan minora */
  hub(k, c) {
    k.cyl(1.55, 1.65, 0.18, STONE2, [0, 0, 0], { seg: 48 });
    k.cyl(1.25, 1.3, 0.75, WHITE, [0, 0.18, 0], { seg: 40 }); k.cyl(1.28, 1.28, 0.22, GLASS, [0, 0.46, 0], { seg: 40, mat: 'shiny' });
    k.cyl(0.42, 0.6, 1.5, WHITE, [0, 0.93, 0]);
    k.cyl(1.05, 0.7, 0.36, c, [0, 2.2, 0], { seg: 40 }); k.cyl(1.05, 1.05, 0.28, GLASS, [0, 2.56, 0], { seg: 40, mat: 'shiny' }); k.cyl(0.75, 1.1, 0.24, WHITE, [0, 2.84, 0], { seg: 40 });
    k.cyl(0.035, 0.05, 0.85, STEEL, [0, 3.08, 0]); k.ball(0.1, 0xf0583f, [0, 3.98, 0], { mat: 'light' });
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; k.ball(0.06, 0xd8f26b, [Math.sin(a) * 1.06, 2.42, Math.cos(a) * 1.06], { mat: 'light' }); }
    return 4.1;
  },
  server(k, c) { rack(k, -0.48, 0, 2.0, c); rack(k, 0.48, 0, 2.0, c); return 2.3; },
  db(k, c) {
    for (let i = 0; i < 3; i++) {
      k.cyl(0.92, 0.92, 0.52, i % 2 ? tint(c, 0.25) : c, [0, i * 0.62, 0], { seg: 44 });
      k.cyl(0.86, 0.86, 0.1, WHITE, [0, i * 0.62 + 0.52, 0], { seg: 44 });
      k.box(0.12, 0.08, 0.04, 0xd8f26b, [0.4, i * 0.62 + 0.22, 0.83], { mat: 'light', r: 0.01 });
    }
    return 2.2;
  },
  /** Bosh daftar: ochiq kitob */
  ledger(k, c) {
    k.box(2.0, 0.75, 1.3, WOOD, [0, 0, 0]); k.box(2.2, 0.1, 1.5, shade(WOOD, 0.8), [0, 0.75, 0]);
    k.box(1.95, 0.08, 1.25, c, [0, 1.06, 0.03], { rot: [0.42, 0, 0] });
    for (const s of [-1, 1]) {
      k.box(0.9, 0.1, 1.12, WHITE, [s * 0.46, 1.12, 0.05], { rot: [0.42, 0, s * 0.07] });
      for (let i = 0; i < 5; i++) k.box(0.62, 0.02, 0.05, i === 1 ? c : 0x9db0ab, [s * 0.46, 1.37 - i * 0.075, -0.24 + i * 0.17], { rot: [0.42, 0, s * 0.07], r: 0.005 });
    }
    return 2.0;
  },
  globe(k, c) {
    k.cyl(0.75, 0.95, 0.2, STONE2, [0, 0, 0], { seg: 40 }); k.cyl(0.1, 0.24, 0.5, STEEL, [0, 0.2, 0], { mat: 'shiny' });
    k.ball(1.05, 0x3f86d9, [0, 1.65, 0], { mat: 'shiny' });
    for (const [a, b, r] of [[0.5, 0.5, 0.5], [-0.5, 0.15, 0.42], [1.5, -0.2, 0.46], [0.1, -0.7, 0.3], [2.7, 0.4, 0.55], [-1.8, 0.1, 0.42]]) {
      const v = new THREE.Vector3(Math.sin(a) * Math.cos(b), Math.sin(b), Math.cos(a) * Math.cos(b)).multiplyScalar(1.075 - r * 0.86);
      k.ball(r, 0x58b368, [v.x, 1.65 + v.y, v.z]);
    }
    k.ring(1.38, 0.05, c, [0, 1.65, 0], { rot: [1.25, 0.3, 0], mat: 'shiny' });
    return 3.0;
  },
  /** SWIFT: xabar tarqatuvchi yo'ldosh stansiya */
  dish(k, c) {
    k.box(1.7, 0.75, 1.3, WHITE, [0, 0, 0]); k.box(1.72, 0.18, 1.32, c, [0, 0.57, 0]); k.box(0.4, 0.5, 0.06, GLASS, [-0.4, 0, 0.64], { mat: 'shiny' });
    k.cyl(0.12, 0.2, 0.6, STEEL, [0, 0.75, 0], { mat: 'shiny' });
    // antenna: qalin devorli kosa (yopiq profil), old tomonga qaragan
    const bowl = [[0.01, 0], [0.5, 0.07], [0.9, 0.24], [1.2, 0.5], [1.14, 0.53], [0.85, 0.31], [0.47, 0.15], [0.01, 0.08]].map(([a, b]) => new THREE.Vector2(a * 0.78, b * 0.95));
    k.add(new THREE.LatheGeometry(bowl, 40), WHITE, [0, 1.45, 0], { rot: [0.5, 0, -0.45] });
    k.add(new THREE.CylinderGeometry(0.03, 0.03, 0.8, 10).translate(0, 0.45, 0), STEEL, [0, 1.45, 0], { rot: [0.5, 0, -0.45] });
    k.add(new THREE.SphereGeometry(0.12, 16, 12).translate(0, 0.88, 0), 0xf0583f, [0, 1.45, 0], { rot: [0.5, 0, -0.45], mat: 'light' });
    return 3.0;
  },
  shop(k, c) {
    k.box(2.7, 1.75, 1.9, 0xfff3df, [0, 0, -0.15]); k.box(2.85, 0.16, 2.05, shade(c, 0.75), [0, 1.75, -0.15]);
    k.box(1.8, 0.42, 0.12, c, [0, 1.95, 0.72]); for (let i = 0; i < 4; i++) k.box(0.22, 0.13, 0.05, WHITE, [-0.51 + i * 0.34, 2.09, 0.79], { r: 0.02 });
    k.box(0.62, 1.15, 0.06, shade(c, 0.55), [0.82, 0, 0.81]); k.box(1.35, 0.85, 0.06, GLASS, [-0.42, 0.42, 0.81], { mat: 'shiny' });
    for (let i = 0; i < 3; i++) k.ball(0.13, [0xf0785a, 0xf2b01e, 0x58b368][i], [-0.82 + i * 0.4, 0.58, 0.93]);
    k.box(1.5, 0.12, 0.3, WOOD, [-0.42, 0.34, 0.93]);
    for (let i = 0; i < 9; i++) k.box(0.295, 0.06, 0.78, i % 2 ? WHITE : c, [-1.18 + i * 0.295, 1.42, 1.1], { rot: [0.42, 0, 0], r: 0.02 });
    return 2.6;
  },
  factory(k, c) {
    k.box(3.0, 1.3, 1.9, 0xf3ddc6, [0, 0, 0]);
    for (let i = 0; i < 3; i++) k.gable(1.0, 0.55, 1.9, c, [-1 + i, 1.3, 0]);
    for (let i = 0; i < 4; i++) k.box(0.42, 0.5, 0.05, GLASS, [-1.05 + i * 0.7, 0.6, 0.95], { mat: 'shiny' });
    k.box(0.7, 0.55, 0.06, shade(c, 0.6), [0, 0, 0.96]);
    k.cyl(0.17, 0.22, 2.7, 0xc9604a, [1.15, 0, -0.65]); k.cyl(0.18, 0.18, 0.16, WHITE, [1.15, 2.3, -0.65]);
    return 3.0;
  },
  pos(k, c) {
    k.box(2.0, 0.95, 1.1, WOOD, [0, 0, 0]); k.box(2.2, 0.1, 1.25, WHITE, [0, 0.95, 0]);
    k.box(0.85, 0.3, 1.25, DARK, [0, 1.2, 0], { rot: [0.5, 0, 0], r: 0.08, mat: 'shiny' });
    k.box(0.66, 0.03, 0.42, 0xd8f7e6, [0, 1.65, -0.22], { rot: [0.5, 0, 0], mat: 'light', r: 0.01 });
    for (let r = 0; r < 3; r++) for (let i = 0; i < 3; i++) k.box(0.15, 0.05, 0.11, r === 2 ? [0xf0583f, GOLD, 0x1f9d6b][i] : WHITE, [-0.21 + i * 0.21, 1.42 - r * 0.09, 0.17 + r * 0.155], { rot: [0.5, 0, 0], r: 0.02 });
    k.box(0.75, 0.03, 0.48, c, [0.72, 1.62, 0.32], { rot: [0.35, 0.3, 0.1], r: 0.01 }); k.box(0.13, 0.04, 0.1, GOLD, [0.55, 1.65, 0.33], { rot: [0.35, 0.3, 0.1], r: 0.01, mat: 'shiny' });
    return 2.3;
  },
  atm(k, c) {
    k.box(1.55, 2.35, 1.05, WHITE, [0, 0, 0], { r: 0.08 }); k.box(1.57, 0.42, 1.08, c, [0, 1.95, 0], { r: 0.06 });
    k.box(0.95, 0.55, 0.05, 0xd8f7e6, [0, 1.3, 0.52], { mat: 'light', r: 0.02 }); k.box(1.15, 0.1, 0.42, STEEL, [0, 1.02, 0.62], { mat: 'shiny' });
    for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) k.box(0.12, 0.04, 0.1, DARK, [-0.36 + i * 0.16, 1.11, 0.62 + r * 0.13], { r: 0.01 });
    k.box(0.75, 0.09, 0.08, DARK, [0, 0.72, 0.52]); k.box(0.55, 0.03, 0.3, 0x7fc59a, [0, 0.74, 0.65], { r: 0.01 });
    return 2.6;
  },
  laptop(k, c) {
    k.box(2.5, 0.1, 1.4, WOOD, [0, 0.85, 0]); for (const x of [-1.05, 1.05]) k.box(0.12, 0.85, 1.1, shade(WOOD, 0.7), [x, 0, 0]);
    k.box(1.5, 0.07, 0.85, STEEL, [0, 0.95, 0.2], { mat: 'shiny' }); k.box(1.3, 0.02, 0.45, DARK, [0, 1.02, 0.1], { r: 0.005 });
    k.box(1.5, 1.0, 0.07, STEEL, [0, 1.0, -0.28], { rot: [-0.15, 0, 0], mat: 'shiny' }); k.box(1.38, 0.86, 0.03, 0xf4fbf7, [0, 1.07, -0.235], { rot: [-0.15, 0, 0], mat: 'light', r: 0.01 });
    k.box(1.38, 0.17, 0.03, c, [0, 1.77, -0.32], { rot: [-0.15, 0, 0], mat: 'light', r: 0.01 }); k.box(0.5, 0.16, 0.03, 0xf2b01e, [0, 1.22, -0.21], { rot: [-0.15, 0, 0], mat: 'light', r: 0.01 });
    return 2.4;
  },
  /** HSM: kalitlar seyfi */
  safe(k, c) {
    k.box(1.8, 1.85, 1.5, 0x5d7377, [0, 0.12, 0], { r: 0.1, mat: 'shiny' }); for (const x of [-0.65, 0.65]) k.box(0.3, 0.14, 1.2, DARK, [x, 0, 0]);
    k.box(1.45, 1.5, 0.1, tint(0x5d7377, 0.25), [0, 0.3, 0.74], { r: 0.05, mat: 'shiny' });
    k.ring(0.36, 0.055, c, [0, 1.08, 0.86], { mat: 'shiny' }); for (let i = 0; i < 3; i++) k.box(0.72, 0.06, 0.06, c, [0, 1.05, 0.86], { rot: [0, 0, (i * Math.PI) / 3] });
    k.ball(0.1, GOLD, [0, 1.08, 0.9], { mat: 'shiny' });
    return 2.3;
  },
  /** Kafka: konveyer */
  queue(k, c) {
    k.box(3.0, 0.16, 0.9, 0x33474a, [0, 0.55, 0], { r: 0.07 }); for (const x of [-1.2, 0, 1.2]) k.box(0.14, 0.55, 0.7, STEEL, [x, 0, 0]);
    for (let i = 0; i < 4; i++) { k.box(0.5, 0.42, 0.5, i % 2 ? tint(c, 0.35) : c, [-1.08 + i * 0.72, 0.71, 0]); k.box(0.52, 0.05, 0.12, WHITE, [-1.08 + i * 0.72, 1.1, 0], { r: 0.01 }); }
    return 1.7;
  },
  exchange(k, c) {
    BUILDERS.bank(k, c);
    k.box(2.6, 0.62, 0.1, DARK, [0, 1.12, 0.92], { r: 0.03 });
    [0.12, 0.2, 0.15, 0.28, 0.24, 0.38, 0.33, 0.46].forEach((h, i) => k.box(0.16, h, 0.04, i % 3 === 2 ? 0xf0785a : 0xd8f26b, [-1.0 + i * 0.285, 1.18, 0.98], { mat: 'light', r: 0.01 }));
    return 3.1;
  },
};
/** Darslik rasmlari uchun buyumlar (public/img/*.webp shulardan olinadi: scripts/thumbs.mjs) */
const RED = 0xe8472e, BLUE = 0x2f6fed, GREEN = 0x1f9d6b, VIOLET = 0x8a5cd6;
const note = (k, x, y, z, ry = 0) => { k.box(1.9, 0.12, 0.95, 0x86cfa2, [x, y, z], { rot: [0, ry, 0], r: 0.03 }); k.box(0.32, 0.125, 0.97, WHITE, [x, y, z], { rot: [0, ry, 0], r: 0.02 }); };
const coin = (k, x, y, z, r = 0.55) => { k.cyl(r, r, 0.16, GOLD, [x, y, z], { mat: 'shiny', seg: 40 }); k.cyl(r * 0.74, r * 0.74, 0.18, tint(GOLD, 0.35), [x, y - 0.01, z], { mat: 'shiny', seg: 40 }); };
const plate = (k, w, h, color, y = 0.1, z = 0) => k.box(w, h, 0.16, color, [0, y, z], { r: 0.08 });
const plastic = (k, color, x, y, z, rz = 0) => {
  const P = (a, b, c) => { const cs = Math.cos(rz), sn = Math.sin(rz); return [x + a * cs - b * sn, y + a * sn + b * cs, z + c]; };
  const add = (w, h, d, col, a, b, c, o = {}) => k.add(new RoundedBoxGeometry(w, h, d, 2, Math.min(0.09, h / 2.1, d / 2.1)), col, P(a, b, c), { rot: [0, 0, rz], ...o });
  add(2.5, 1.58, 0.09, color, 0, 0, 0); add(0.42, 0.32, 0.05, GOLD, -0.75, 0.16, 0.05, { mat: 'shiny' });
  for (let i = 0; i < 4; i++) add(0.4, 0.09, 0.03, WHITE, -0.78 + i * 0.52, -0.22, 0.05);
  add(0.8, 0.08, 0.03, tint(color, 0.6), -0.58, -0.52, 0.05); k.ball(0.2, RED, P(0.72, 0.48, 0.02)); k.ball(0.2, GOLD, P(0.95, 0.48, 0.02));
};
const OBJECTS = {
  coins(k) { for (const [x, z, n] of [[-0.75, 0.1, 3], [0.45, -0.35, 6], [0.6, 0.85, 1]]) for (let i = 0; i < n; i++) coin(k, x + (i % 2) * 0.05, i * 0.17, z); return 1.4; },
  cash(k) { for (let i = 0; i < 7; i++) note(k, 0, i * 0.13, 0, (i - 3) * 0.05); coin(k, 0.95, 0, 0.85, 0.4); coin(k, 0.95, 0.17, 0.85, 0.4); return 1.3; },
  card(k) { plastic(k, 0x0b5c50, 0, 1.0, 0, 0.12); return 2; },
  cards(k) { plastic(k, VIOLET, 0.35, 1.45, -0.35, -0.18); plastic(k, 0x0b5c50, -0.15, 0.95, 0.1, 0.14); return 2.3; },
  lock(k) { k.add(new THREE.TorusGeometry(0.52, 0.13, 12, 40, Math.PI), STEEL, [0, 1.35, 0], { mat: 'shiny' }); for (const x of [-0.52, 0.52]) k.cyl(0.13, 0.13, 0.4, STEEL, [x, 1.0, 0], { mat: 'shiny' }); k.box(1.65, 1.25, 0.65, GOLD, [0, 0, 0], { r: 0.16, mat: 'shiny' }); k.cyl(0.16, 0.16, 0.08, DARK, [0, 0.66, 0.31], { rot: [Math.PI / 2, 0, 0] }); k.box(0.12, 0.36, 0.08, DARK, [0, 0.34, 0.31]); return 2.1; },
  key(k) { k.ring(0.5, 0.15, GOLD, [-0.75, 0.95, 0], { mat: 'shiny' }); k.box(1.7, 0.22, 0.2, GOLD, [0.55, 0.84, 0], { mat: 'shiny' }); k.box(0.2, 0.42, 0.2, GOLD, [0.95, 0.48, 0], { mat: 'shiny' }); k.box(0.2, 0.55, 0.2, GOLD, [1.3, 0.36, 0], { mat: 'shiny' }); return 1.7; },
  shield(k) {
    const s = new THREE.Shape(); s.moveTo(0, 2.3); s.quadraticCurveTo(0.6, 2.05, 1.05, 2.0); s.lineTo(1.05, 1.1); s.quadraticCurveTo(0.95, 0.4, 0, 0); s.quadraticCurveTo(-0.95, 0.4, -1.05, 1.1); s.lineTo(-1.05, 2.0); s.quadraticCurveTo(-0.6, 2.05, 0, 2.3);
    k.add(new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 3 }), GREEN, [0, 0.05, -0.1]);
    k.add(new RoundedBoxGeometry(0.22, 0.65, 0.12, 2, 0.05), WHITE, [-0.33, 1.03, 0.22], { rot: [0, 0, 0.75] }); k.add(new RoundedBoxGeometry(0.22, 1.15, 0.12, 2, 0.05), WHITE, [0.2, 1.2, 0.22], { rot: [0, 0, -0.6] }); return 2.4;
  },
  passport(k) { plate(k, 1.55, 2.1, 0x2c4c8f); k.ring(0.38, 0.06, GOLD, [0, 1.35, 0.09], { mat: 'shiny' }); k.ball(0.17, GOLD, [0, 1.35, 0.05], { mat: 'shiny' }); k.box(0.9, 0.12, 0.05, GOLD, [0, 0.6, 0.07], { mat: 'shiny' }); k.box(0.6, 0.1, 0.05, GOLD, [0, 0.4, 0.07], { mat: 'shiny' }); return 2.3; },
  chain(k) { for (let i = 0; i < 3; i++) { k.box(0.85, 0.85, 0.85, [BLUE, VIOLET, 0x1ba3b8][i], [-1.35 + i * 1.35, 0.25, 0], { r: 0.1 }); k.box(0.5, 0.1, 0.04, WHITE, [-1.35 + i * 1.35, 0.72, 0.42]); k.box(0.35, 0.1, 0.04, WHITE, [-1.42 + i * 1.35, 0.52, 0.42]); if (i < 2) k.ring(0.24, 0.075, STEEL, [-0.67 + i * 1.35, 0.67, 0], { rot: [0.5, 0, 0], mat: 'shiny' }); } return 1.4; },
  calendar(k) { plate(k, 2.0, 1.9, WHITE); k.box(2.02, 0.5, 0.2, RED, [0, 1.52, 0]); for (const x of [-0.55, 0.55]) k.cyl(0.07, 0.07, 0.4, STEEL, [x, 1.85, 0], { mat: 'shiny' }); for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) k.box(0.3, 0.26, 0.05, r === 2 && i === 2 ? GREEN : STONE2, [-0.66 + i * 0.44, 1.1 - r * 0.4, 0.09]); return 2.4; },
  doc(k) { plate(k, 1.6, 2.15, WHITE); k.box(0.85, 0.16, 0.05, BLUE, [-0.22, 1.85, 0.08]); for (let i = 0; i < 5; i++) k.box(i === 4 ? 0.7 : 1.2, 0.09, 0.04, 0x9db0ab, [i === 4 ? -0.25 : 0, 1.55 - i * 0.24, 0.08]); k.cyl(0.2, 0.2, 0.08, RED, [0.45, 0.32, 0.08], { rot: [Math.PI / 2, 0, 0] }); return 2.4; },
  gift(k) { k.box(1.7, 1.2, 1.5, 0xd9578c, [0, 0, 0]); k.box(1.85, 0.3, 1.65, tint(0xd9578c, 0.2), [0, 1.2, 0]); k.box(0.3, 1.52, 1.68, GOLD, [0, 0, 0]); for (const s of [-1, 1]) k.ring(0.3, 0.09, GOLD, [s * 0.32, 1.72, 0], { rot: [0, 0.5 * s, 0] }); return 2.1; },
  clock(k) { k.cyl(1.05, 1.05, 0.28, BLUE, [0, 1.0, 0], { rot: [Math.PI / 2, 0, 0], seg: 48 }); k.cyl(0.88, 0.88, 0.3, WHITE, [0, 0.99, 0.03], { rot: [Math.PI / 2, 0, 0], seg: 48 }); k.box(0.11, 0.62, 0.06, DARK, [0, 1.12, 0.2]); k.box(0.45, 0.11, 0.06, DARK, [0.2, 1.07, 0.2]); k.ball(0.1, RED, [0, 1.13, 0.22]); return 2.2; },
  phone(k) { bigPhone(k, BLUE, 0, 0, 2.3); return 2.5; },
  box(k) { k.box(1.8, 1.35, 1.5, 0xd9a066, [0, 0, 0], { r: 0.04 }); k.box(0.36, 1.37, 1.52, 0xf0d3a2, [0, 0, 0], { r: 0.03 }); k.box(0.55, 0.4, 0.05, WHITE, [0.5, 0.25, 0.75]); return 1.5; },
  scales(k) { k.cyl(0.55, 0.7, 0.16, DARK, [0, 0, 0]); k.cyl(0.07, 0.09, 2.0, STEEL, [0, 0.16, 0], { mat: 'shiny' }); k.box(2.5, 0.1, 0.12, STEEL, [0, 2.05, 0], { mat: 'shiny' }); k.ball(0.14, GOLD, [0, 2.2, 0], { mat: 'shiny' }); for (const s of [-1, 1]) { k.cyl(0.02, 0.02, 0.95, DARK, [s * 1.15, 1.1, 0]); k.cyl(0.55, 0.3, 0.16, s < 0 ? BLUE : GREEN, [s * 1.15, 0.95, 0]); coin(k, s * 1.15, 1.08, 0, 0.3); } return 2.4; },
  warning(k) { const s = new THREE.Shape(); s.moveTo(-1.2, 0); s.lineTo(1.2, 0); s.lineTo(0, 2.05); s.closePath(); k.add(new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelSize: 0.09, bevelThickness: 0.06, bevelSegments: 4 }), GOLD, [0, 0.1, -0.1]); k.box(0.2, 0.72, 0.1, DARK, [0, 0.68, 0.16]); k.ball(0.13, DARK, [0, 0.45, 0.2]); return 2.3; },
  yes(k) { k.cyl(1.05, 1.05, 0.3, GREEN, [0, 0.95, 0], { rot: [Math.PI / 2, 0, 0], seg: 48 }); k.add(new RoundedBoxGeometry(0.22, 0.65, 0.12, 2, 0.05), WHITE, [-0.33, 0.93, 0.2], { rot: [0, 0, 0.75] }); k.add(new RoundedBoxGeometry(0.22, 1.15, 0.12, 2, 0.05), WHITE, [0.18, 1.1, 0.2], { rot: [0, 0, -0.6] }); return 2.2; },
  no(k) { k.cyl(1.05, 1.05, 0.3, RED, [0, 0.95, 0], { rot: [Math.PI / 2, 0, 0], seg: 48 }); for (const r of [0.785, -0.785]) k.add(new RoundedBoxGeometry(0.24, 1.25, 0.12, 2, 0.05), WHITE, [0, 1.1, 0.2], { rot: [0, 0, r] }); return 2.2; },
  chart(k) { k.box(2.6, 0.14, 1.0, DARK, [0, 0, 0]); [0.5, 0.85, 0.7, 1.25, 1.75].forEach((h, i) => k.box(0.36, h, 0.5, [BLUE, BLUE, RED, GREEN, GREEN][i], [-0.98 + i * 0.49, 0.14, 0])); return 2.1; },
  house(k) { k.box(1.9, 1.2, 1.5, 0xfff3df, [0, 0, 0]); k.gable(2.3, 0.95, 1.8, RED, [0, 1.2, 0]); k.box(0.45, 0.8, 0.06, WOOD, [-0.4, 0, 0.75]); k.box(0.5, 0.42, 0.06, GLASS, [0.45, 0.5, 0.75], { mat: 'shiny' }); return 2.2; },
  letter(k) { k.box(2.1, 1.4, 0.16, WHITE, [0, 0.2, 0], { r: 0.06 }); const f = new THREE.Shape(); f.moveTo(-1.0, 0); f.lineTo(1.0, 0); f.lineTo(0, -0.85); f.closePath(); k.add(new THREE.ExtrudeGeometry(f, { depth: 0.05, bevelEnabled: false }), BLUE, [0, 1.55, 0.07]); k.cyl(0.2, 0.2, 0.08, GOLD, [0, 0.7, 0.14], { rot: [Math.PI / 2, 0, 0], mat: 'shiny' }); return 1.7; },
  swap(k) { for (const s of [-1, 1]) { const y = 0.95 + s * 0.42, c = s > 0 ? BLUE : GREEN; k.box(1.5, 0.3, 0.26, c, [-s * 0.3, y - 0.15, 0]); k.add(new THREE.ConeGeometry(0.42, 0.62, 24), c, [s * 0.72, y, 0], { rot: [0, 0, -s * Math.PI / 2] }); } return 1.9; },
  finger(k) { k.box(1.6, 2.1, 0.22, DARK, [0, 0.1, 0], { r: 0.1 }); for (let i = 1; i <= 4; i++) k.add(new THREE.TorusGeometry(0.15 * i, 0.04, 8, 36, Math.PI * 1.45), 0x7fe0b4, [0, 1.1, 0.13], { rot: [0, 0, -0.7], mat: 'light' }); return 2.3; },
};

export const KINDS = Object.keys(BUILDERS);
export const OBJECT_KINDS = Object.keys(OBJECTS);

export function buildModel(kind, color) {
  const k = new Kit();
  const height = (BUILDERS[kind] || OBJECTS[kind])(k, color);
  return { group: k.build(), height };
}

/** Yo'lda yuradigan narsalar: msg — konvert, money — pul, no — rad javobi */
export function buildToken(type, color) {
  const k = new Kit();
  if (type === 'money') {
    for (let i = 0; i < 4; i++) {
      k.box(1.15, 0.09, 0.6, i % 2 ? 0x6fbf8d : 0x86cfa2, [0, i * 0.1, 0], { r: 0.02, rot: [0, (i - 1.5) * 0.07, 0] });
      k.box(0.2, 0.095, 0.62, WHITE, [0, i * 0.1, 0], { r: 0.01, rot: [0, (i - 1.5) * 0.07, 0] });
    }
    for (let i = 0; i < 3; i++) k.cyl(0.27, 0.27, 0.09, i % 2 ? tint(GOLD, 0.25) : GOLD, [0.62, i * 0.1, 0.36], { mat: 'shiny' });
  } else {
    k.box(1.1, 0.72, 0.1, WHITE, [0, 0, 0], { r: 0.04 });
    const flap = new THREE.Shape(); flap.moveTo(-0.52, 0); flap.lineTo(0.52, 0); flap.lineTo(0, -0.42); flap.closePath();
    k.add(new THREE.ExtrudeGeometry(flap, { depth: 0.03, bevelEnabled: false }), color, [0, 0.69, 0.045]);
    if (type === 'no') for (const r of [0.78, -0.78]) k.box(0.62, 0.13, 0.08, color, [0, 0.2, 0.09], { rot: [0, 0, r] });
    else k.cyl(0.11, 0.11, 0.05, GOLD, [0, 0.24, 0.08], { rot: [Math.PI / 2, 0, 0], mat: 'shiny' });
  }
  return k.build();
}

export function buildTree(seed) {
  const k = new Kit();
  const g = [0x4fa56b, 0x6bb873, 0x3f9465][seed % 3];
  k.cyl(0.07, 0.1, 0.5, WOOD, [0, 0, 0], { seg: 10 });
  if (seed % 2) { k.ball(0.45, g, [0, 0.85, 0]); k.ball(0.32, tint(g, 0.12), [0.24, 1.12, 0.08]); } else { k.cyl(0, 0.48, 0.75, g, [0, 0.4, 0], { seg: 14 }); k.cyl(0, 0.36, 0.65, tint(g, 0.1), [0, 0.85, 0], { seg: 14 }); }
  return k.build();
}
