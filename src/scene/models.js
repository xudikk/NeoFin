// 3D tugun modellari: faqat Three.js primitivlaridan quriladi (tashqi asset yo'q, oflayn ishlaydi).
// Har bir funksiya { group, height, leds? } qaytaradi.
import * as THREE from 'three';

const mat = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, metalness: 0.25, ...opts });
const glow = (color, intensity = 1.4) => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.4 });

function box(w, h, d, m) { return new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); }
function cyl(rt, rb, h, m, seg = 24) { return new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); }
function at(mesh, x, y, z) { mesh.position.set(x, y, z); return mesh; }

function platform(color) {
  const g = new THREE.Group();
  const base = at(cyl(1.9, 2.05, 0.18, mat(0x0d1730, { metalness: 0.5 }), 48), 0, 0.09, 0);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.035, 8, 64), glow(color, 1.6));
  ring.rotation.x = Math.PI / 2; ring.position.y = 0.19;
  g.add(base, ring);
  g.userData.ring = ring;
  return g;
}

function ledRack(w, h, d, color, rows = 6) {
  const g = new THREE.Group();
  g.add(at(box(w, h, d, mat(0x18233d, { metalness: 0.6 })), 0, h / 2, 0));
  const leds = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < 3; c++) {
      const led = at(box(0.08, 0.05, 0.02, glow(c === 2 ? 0xfbbf24 : color, 1.2)), -w / 2 + 0.18 + c * 0.14, 0.3 + r * ((h - 0.5) / rows), d / 2 + 0.011);
      leds.push(led); g.add(led);
    }
    g.add(at(box(w * 0.5, 0.03, 0.02, mat(0x2a3b5f)), w * 0.12, 0.3 + r * ((h - 0.5) / rows), d / 2 + 0.011));
  }
  return { g, leds };
}

const BUILDERS = {
  user(color) {
    const g = new THREE.Group();
    const body = at(new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 0.9, 6, 16), mat(color, { roughness: 0.7 })), 0, 0.95, 0);
    const head = at(new THREE.Mesh(new THREE.SphereGeometry(0.36, 24, 16), mat(0xf1d3b5, { roughness: 0.8 })), 0, 2.05, 0);
    g.add(body, head);
    return { group: g, height: 2.5 };
  },
  phone(color) {
    const g = new THREE.Group();
    const p = new THREE.Group();
    p.add(box(1.0, 1.9, 0.14, mat(0x111827, { metalness: 0.7, roughness: 0.3 })));
    const screen = at(box(0.88, 1.7, 0.01, glow(color, 0.55)), 0, 0, 0.075);
    p.add(screen);
    // ekrandagi "ilova" bloklari
    for (let i = 0; i < 4; i++) p.add(at(box(0.66, 0.16, 0.012, glow(i === 0 ? 0xffffff : 0x0b1220, i === 0 ? 0.6 : 0.2)), 0, 0.55 - i * 0.32, 0.082));
    p.position.y = 1.35; p.rotation.x = -0.12;
    g.add(p);
    return { group: g, height: 2.4 };
  },
  bank(color, big = false) {
    const g = new THREE.Group();
    const s = big ? 1.25 : 1;
    const stone = mat(0xdfe6f2, { roughness: 0.8, metalness: 0.05 });
    g.add(at(box(2.6 * s, 0.25, 1.9 * s, stone), 0, 0.32, 0));
    g.add(at(box(2.4 * s, 0.15, 1.7 * s, stone), 0, 0.52, 0));
    for (let i = 0; i < 5; i++) {
      g.add(at(cyl(0.11 * s, 0.13 * s, 1.3 * s, stone, 12), (-0.9 + i * 0.45) * s, 0.6 + 0.65 * s, 0.6 * s));
    }
    g.add(at(box(2.2 * s, 1.3 * s, 1.0 * s, mat(0xc9d3e3, { roughness: 0.9 })), 0, 0.6 + 0.65 * s, -0.15 * s));
    g.add(at(box(2.6 * s, 0.2, 1.9 * s, stone), 0, 0.7 + 1.3 * s, 0));
    const tri = new THREE.Shape();
    tri.moveTo(-1.35 * s, 0); tri.lineTo(1.35 * s, 0); tri.lineTo(0, 0.7 * s); tri.closePath();
    const roof = new THREE.Mesh(new THREE.ExtrudeGeometry(tri, { depth: 1.9 * s, bevelEnabled: false }), mat(color, { roughness: 0.5 }));
    roof.position.set(0, 0.8 + 1.3 * s, -0.95 * s);
    g.add(roof);
    if (big) {
      const dome = at(new THREE.Mesh(new THREE.SphereGeometry(0.55, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xfbbf24, { metalness: 0.8, roughness: 0.25 })), 0, 0.8 + 1.3 * s + 0.55, 0);
      g.add(dome);
    }
    return { group: g, height: big ? 3.9 : 2.9 };
  },
  central(color) { return BUILDERS.bank(color, true); },
  processing(color) {
    const g = new THREE.Group();
    const leds = [];
    [-0.75, 0, 0.75].forEach((x, i) => {
      const r = ledRack(0.62, 2.4 + (i === 1 ? 0.4 : 0), 1.0, color, 7);
      r.g.position.x = x; g.add(r.g); leds.push(...r.leds);
    });
    const dish = at(cyl(0.5, 0.15, 0.12, mat(0xb6c2d6, { metalness: 0.8 })), 0, 3.0, 0);
    g.add(dish);
    return { group: g, height: 3.3, leds };
  },
  server(color) {
    const g = new THREE.Group();
    const r = ledRack(0.9, 2.0, 0.9, color, 5);
    g.add(r.g);
    return { group: g, height: 2.4, leds: r.leds };
  },
  db(color) {
    const g = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      g.add(at(cyl(0.75, 0.75, 0.5, mat(0x1e293b, { metalness: 0.6 }), 32), 0, 0.5 + i * 0.6, 0));
      const band = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.03, 6, 40), glow(color, 1.1));
      band.rotation.x = Math.PI / 2; band.position.y = 0.72 + i * 0.6; g.add(band);
    }
    return { group: g, height: 2.3 };
  },
  scheme(color) {
    const g = new THREE.Group();
    const globe = at(new THREE.Mesh(new THREE.SphereGeometry(0.95, 32, 20), mat(0x1d4ed8, { roughness: 0.35, metalness: 0.4, emissive: 0x0b2a6b, emissiveIntensity: 0.5 })), 0, 1.6, 0);
    const wire = at(new THREE.Mesh(new THREE.SphereGeometry(0.97, 16, 10), new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.35 })), 0, 1.6, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.03, 8, 64), glow(color, 1.4));
    ring.position.y = 1.6; ring.rotation.x = 1.2;
    g.add(globe, wire, ring);
    g.userData.spin = [wire, ring];
    return { group: g, height: 2.9 };
  },
  swift(color) {
    const r = BUILDERS.scheme(color);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.025, 8, 64), glow(0xfbbf24, 1.2));
    ring2.position.y = 1.6; ring2.rotation.x = -0.9; ring2.rotation.y = 0.6;
    r.group.add(ring2); r.group.userData.spin.push(ring2);
    return r;
  },
  pos(color) {
    const g = new THREE.Group();
    g.add(at(box(1.2, 0.9, 0.5, mat(0x334155)), 0, 0.65, 0));
    const term = new THREE.Group();
    term.add(box(0.8, 0.25, 1.4, mat(0x111827, { metalness: 0.5 })));
    term.add(at(box(0.62, 0.02, 0.5, glow(color, 0.8)), 0, 0.13, -0.35));
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) term.add(at(box(0.14, 0.03, 0.12, mat(0x94a3b8)), -0.2 + c * 0.2, 0.14, 0.1 + r * 0.17));
    term.position.set(0, 1.25, 0); term.rotation.x = -0.5;
    g.add(term);
    const card = at(box(0.55, 0.02, 0.35, glow(0xfbbf24, 0.5)), 0.2, 1.55, 0.55);
    card.rotation.x = -0.3; g.add(card);
    return { group: g, height: 2.1 };
  },
  shop(color) {
    const g = new THREE.Group();
    g.add(at(box(2.2, 1.6, 1.6, mat(0xe2e8f0, { roughness: 0.9 })), 0, 0.98, 0));
    g.add(at(box(0.6, 1.0, 0.05, glow(0x93c5fd, 0.4)), -0.5, 0.75, 0.81));
    g.add(at(box(0.8, 0.7, 0.05, glow(0x93c5fd, 0.3)), 0.45, 1.0, 0.81));
    for (let i = 0; i < 6; i++) {
      const a = at(box(0.38, 0.06, 0.7, mat(i % 2 ? 0xffffff : color)), -0.95 + i * 0.38, 1.9, 1.05);
      a.rotation.x = 0.35; g.add(a);
    }
    g.add(at(box(2.3, 0.12, 1.7, mat(0x475569)), 0, 1.84, 0));
    return { group: g, height: 2.6 };
  },
  browser(color) {
    const g = new THREE.Group();
    g.add(at(box(1.9, 1.2, 0.08, mat(0x0f172a, { metalness: 0.6 })), 0, 1.45, 0));
    g.add(at(box(1.78, 1.06, 0.01, glow(color, 0.45)), 0, 1.45, 0.045));
    g.add(at(box(1.78, 0.12, 0.012, glow(0xffffff, 0.4)), 0, 1.92, 0.05));
    g.add(at(cyl(0.07, 0.07, 0.6, mat(0x64748b)), 0, 0.6, 0));
    g.add(at(box(0.8, 0.05, 0.5, mat(0x64748b)), 0, 0.3, 0));
    return { group: g, height: 2.3 };
  },
  queue(color) {
    const g = new THREE.Group();
    g.add(at(box(2.4, 0.5, 0.8, mat(0x1e293b, { transparent: true, opacity: 0.7 })), 0, 0.75, 0));
    const leds = [];
    for (let i = 0; i < 5; i++) { const m = at(box(0.32, 0.3, 0.5, glow(color, 0.9)), -0.9 + i * 0.45, 0.75, 0); g.add(m); leds.push(m); }
    return { group: g, height: 1.5, leds };
  },
  hsm(color) {
    const g = new THREE.Group();
    g.add(at(box(1.5, 1.5, 1.3, mat(0x475569, { metalness: 0.85, roughness: 0.3 })), 0, 0.95, 0));
    const dial = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.06, 10, 32), glow(color, 1.2));
    dial.position.set(0, 1.0, 0.67); g.add(dial);
    g.add(at(cyl(0.08, 0.08, 0.1, mat(0xe2e8f0), 12), 0, 1.0, 0.7).rotateX(Math.PI / 2));
    g.userData.spin = [dial];
    return { group: g, height: 2.1 };
  },
  exchange(color) {
    // fond birjasi: ustunli bino va old tomonida yonib turgan narxlar tablosi
    const r = BUILDERS.bank(color);
    const board = at(box(2.1, 0.55, 0.06, glow(0x111827, 0.2)), 0, 1.25, 0.95);
    r.group.add(board);
    const leds = [];
    for (let i = 0; i < 6; i++) {
      const led = at(box(0.26, 0.14, 0.02, glow(i % 3 === 1 ? 0xf43f5e : 0x2ee6a6, 1.4)), -0.85 + i * 0.34, 1.25 + (i % 2 ? 0.1 : -0.1), 0.99);
      r.group.add(led); leds.push(led);
    }
    return { ...r, leds };
  },
  atm(color) {
    const g = new THREE.Group();
    g.add(at(box(1.2, 2.0, 0.9, mat(0x1f2937, { metalness: 0.5 })), 0, 1.1, 0));
    g.add(at(box(0.8, 0.55, 0.02, glow(color, 0.7)), 0, 1.6, 0.46));
    g.add(at(box(0.5, 0.05, 0.05, glow(0xfbbf24, 1)), 0, 1.15, 0.47));
    g.add(at(box(0.7, 0.08, 0.06, mat(0x94a3b8)), 0, 0.75, 0.47));
    return { group: g, height: 2.5 };
  },
};

export function buildNode(kind, color) {
  const builder = BUILDERS[kind] || BUILDERS.server;
  const r = builder(color);
  const root = new THREE.Group();
  const plat = platform(color);
  root.add(plat);
  r.group.position.y = 0.18;
  root.add(r.group);
  return { root, height: r.height + 0.2, leds: r.leds || [], ring: plat.userData.ring, spin: r.group.userData.spin || [] };
}

export const NODE_KINDS = Object.keys(BUILDERS);
