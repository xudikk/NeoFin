// O'yin shahri: ssenariy tugunlari -> katta binolar (maydon + yozuv), ular orasida haqiqiy yo'llar,
// atrofida bezak shahar (uylar, daraxtlar, chiroqlar) va yo'llarda harakatlanuvchi mashinalar.
import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { buildNode } from '../scene/models.js';
import { esc } from '../util.js';

export const CITY_SCALE = 3.4;   // ssenariy koordinatalari -> o'yin dunyosi
const BUILDING_SCALE = 2.3;      // 3D modellar kattalashtiriladi
export const PLAZA_R = 9;        // bino atrofidagi maydon (shu radiusga kirsangiz — "yetib keldingiz")
const ROAD_W = 6;

const rand = (() => { let s = 1337; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();

function windowTexture(base) {
  const c = document.createElement('canvas'); c.width = 64; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 64, 128);
  for (let y = 6; y < 128; y += 14) for (let x = 6; x < 64; x += 14) {
    g.fillStyle = Math.random() > 0.55 ? 'rgba(255,214,140,.95)' : 'rgba(20,30,50,.85)';
    g.fillRect(x, y, 8, 9);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function roadTexture() {
  const c = document.createElement('canvas'); c.width = 64; c.height = 64;
  const g = c.getContext('2d');
  g.fillStyle = '#2b3242'; g.fillRect(0, 0, 64, 64);
  g.fillStyle = '#f8fafc'; g.fillRect(0, 2, 64, 3); g.fillRect(0, 59, 64, 3);     // chekka chiziqlar
  g.fillStyle = '#fbbf24'; g.fillRect(4, 30, 26, 4);                              // markaziy uzuq chiziq
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

// nuqtadan kesmagacha masofa (XZ tekisligida)
function distToSeg(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az;
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(px - (ax + t * dx), pz - (az + t * dz));
}

export function buildCity(scene, scenario) {
  const root = new THREE.Group();
  scene.add(root);
  const nodes = {};
  const colliders = []; // { x, z, r } doiralar yoki { box: [minX, minZ, maxX, maxZ] }

  // ---- asosiy binolar ----
  for (const n of scenario.nodes) {
    const x = n.pos[0] * CITY_SCALE, z = n.pos[1] * CITY_SCALE;
    const color = new THREE.Color(n.color ?? 0x3b82f6);
    // maydon
    const plaza = new THREE.Mesh(new THREE.CircleGeometry(PLAZA_R, 48), new THREE.MeshStandardMaterial({ color: 0x3a4558, roughness: 0.9 }));
    plaza.rotation.x = -Math.PI / 2; plaza.position.set(x, 0.03, z); plaza.receiveShadow = true;
    root.add(plaza);
    const ring = new THREE.Mesh(new THREE.RingGeometry(PLAZA_R - 0.5, PLAZA_R, 64), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.55 }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.05, z);
    root.add(ring);

    const built = buildNode(n.kind, color);
    built.root.scale.setScalar(BUILDING_SCALE);
    // bino maydonning orqa qismida, kirish (eshik) yo'lga qaragan tomonda bo'lsin
    built.root.position.set(x, 0, z - 2.2);
    built.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    root.add(built.root);
    colliders.push({ x, z: z - 2.2, r: 4.2 });

    // vivеska (yozuv)
    const wrap = document.createElement('div');
    const sign = document.createElement('div');
    sign.className = 'g-sign';
    sign.style.setProperty('--c', '#' + color.getHexString());
    sign.innerHTML = `<b>${esc(n.label)}</b>${n.sub ? `<span>${esc(n.sub)}</span>` : ''}`;
    wrap.append(sign);
    const lbl = new CSS2DObject(wrap);
    lbl.position.set(x, built.height * BUILDING_SCALE + 1.2, z - 2.2);
    root.add(lbl);

    nodes[n.id] = { def: n, x, z, ring, sign, built, color };
  }

  // ---- yo'llar: ssenariydagi har bir bog'lanish uchun haqiqiy yo'l ----
  const pairs = new Set((scenario.links || []).map(([a, b]) => [a, b].sort().join('|')));
  scenario.steps.forEach((s) => { if (s.to && s.to !== s.from) pairs.add([s.from, s.to].sort().join('|')); });
  const roads = {};
  const rtex = roadTexture();
  const segs = [];
  for (const key of pairs) {
    const [a, b] = key.split('|');
    const A = nodes[a], B = nodes[b];
    if (!A || !B) continue;
    const dx = B.x - A.x, dz = B.z - A.z;
    const len = Math.hypot(dx, dz);
    const tex = rtex.clone(); tex.needsUpdate = true;
    tex.repeat.set(len / 8, 1);
    const road = new THREE.Mesh(new THREE.PlaneGeometry(len, ROAD_W), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }));
    road.rotation.x = -Math.PI / 2;
    road.rotation.z = -Math.atan2(dz, dx);
    road.position.set((A.x + B.x) / 2, 0.02, (A.z + B.z) / 2);
    road.receiveShadow = true;
    root.add(road);
    // yo'l chetidagi "ma'lumot kabeli": faol yo'nalishda yonadi
    const cableMat = new THREE.MeshBasicMaterial({ color: 0x1e3a5f, transparent: true, opacity: 0.8 });
    const cable = new THREE.Mesh(new THREE.BoxGeometry(len, 0.12, 0.35), cableMat);
    cable.rotation.y = -Math.atan2(dz, dx);
    const nx = -dz / len, nz = dx / len;
    cable.position.set((A.x + B.x) / 2 + nx * (ROAD_W / 2 + 0.5), 0.08, (A.z + B.z) / 2 + nz * (ROAD_W / 2 + 0.5));
    root.add(cable);
    roads[key] = { a, b, A, B, len, cableMat };
    segs.push([A.x, A.z, B.x, B.z]);
  }

  // ---- bezak shahar: yo'l va maydonlarga tegmaydigan joylarga uylar ----
  const xs = Object.values(nodes).map((n) => n.x), zs = Object.values(nodes).map((n) => n.z);
  const bounds = { minX: Math.min(...xs) - 34, maxX: Math.max(...xs) + 34, minZ: Math.min(...zs) - 34, maxZ: Math.max(...zs) + 34 };
  const free = (x, z, r) => segs.every((s) => distToSeg(x, z, ...s) > ROAD_W / 2 + r + 1.5)
    && Object.values(nodes).every((n) => Math.hypot(x - n.x, z - n.z) > PLAZA_R + r + 2
      && Math.hypot(x - n.x, z - (n.z + PLAZA_R + 5)) > r + 6); // bino oldidagi spawn joyi bo'sh qolsin
  const palette = ['#334155', '#3f3f46', '#1e3a5f', '#44403c', '#3b3355', '#164e63'];
  const texes = palette.map(windowTexture);
  const geo = new THREE.BoxGeometry(1, 1, 1);
  let placed = 0;
  for (let gx = bounds.minX; gx <= bounds.maxX; gx += 9) {
    for (let gz = bounds.minZ; gz <= bounds.maxZ; gz += 9) {
      const x = gx + (rand() - 0.5) * 3, z = gz + (rand() - 0.5) * 3;
      const w = 4 + rand() * 3, d = 4 + rand() * 3;
      if (!free(x, z, Math.max(w, d) / 2)) continue;
      if (rand() < 0.28) { // daraxt
        addTree(root, x, z);
        colliders.push({ x, z, r: 0.8 });
        continue;
      }
      const h = 4 + rand() * (rand() < 0.15 ? 20 : 8);
      const ti = Math.floor(rand() * texes.length);
      const tex = texes[ti].clone(); tex.needsUpdate = true; tex.repeat.set(Math.max(1, Math.round(w / 1.6)), Math.max(1, Math.round(h / 2.6)));
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, emissive: 0xffd28c, emissiveMap: tex, emissiveIntensity: 0.15 }));
      m.scale.set(w, h, d); m.position.set(x, h / 2, z);
      m.castShadow = true; m.receiveShadow = true;
      root.add(m);
      colliders.push({ box: [x - w / 2 - 0.4, z - d / 2 - 0.4, x + w / 2 + 0.4, z + d / 2 + 0.4] });
      placed++;
    }
  }
  // yo'l chetidagi chiroqlar
  for (const r of Object.values(roads)) {
    const n = Math.floor(r.len / 14);
    for (let i = 1; i < n; i++) {
      const t = i / n;
      const x = r.A.x + (r.B.x - r.A.x) * t, z = r.A.z + (r.B.z - r.A.z) * t;
      const nx = -(r.B.z - r.A.z) / r.len, nz = (r.B.x - r.A.x) / r.len;
      const side = i % 2 ? 1 : -1;
      const lx = x + nx * side * (ROAD_W / 2 + 1.2), lz = z + nz * side * (ROAD_W / 2 + 1.2);
      if (Object.values(nodes).some((nd) => Math.hypot(lx - nd.x, lz - nd.z) < PLAZA_R + 1)) continue;
      addLamp(root, lx, lz);
    }
  }

  // ---- mashinalar ----
  const cars = [];
  const roadList = Object.values(roads);
  for (let i = 0; i < Math.min(14, roadList.length * 2); i++) {
    const r = roadList[i % roadList.length];
    const car = makeCar(['#ef4444', '#3b82f6', '#f8fafc', '#22c55e', '#f59e0b', '#a855f7'][i % 6]);
    root.add(car);
    cars.push({ car, r, t: rand(), dir: i % 2 ? 1 : -1, speed: 7 + rand() * 6 });
  }

  // yer
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1200, 1200), new THREE.MeshStandardMaterial({ color: 0x5b7a4a, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
  root.add(ground);
  const pave = new THREE.Mesh(new THREE.PlaneGeometry(bounds.maxX - bounds.minX + 20, bounds.maxZ - bounds.minZ + 20), new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.95 }));
  pave.rotation.x = -Math.PI / 2; pave.position.set((bounds.minX + bounds.maxX) / 2, 0.005, (bounds.minZ + bounds.maxZ) / 2); pave.receiveShadow = true;
  root.add(pave);

  function update(dt) {
    for (const c of cars) {
      c.t += (dt * c.speed * c.dir) / c.r.len;
      if (c.t > 1) { c.t = 1; c.dir = -1; } else if (c.t < 0) { c.t = 0; c.dir = 1; }
      const { A, B, len } = c.r;
      const nx = -(B.z - A.z) / len, nz = (B.x - A.x) / len;
      const off = c.dir * 1.4; // o'ng tomonda harakat
      c.car.position.set(A.x + (B.x - A.x) * c.t + nx * off, 0, A.z + (B.z - A.z) * c.t + nz * off);
      c.car.rotation.y = -Math.atan2(B.z - A.z, B.x - A.x) + (c.dir > 0 ? 0 : Math.PI);
    }
  }

  return { root, nodes, roads, colliders, bounds, cars, update, placed };
}

function addTree(root, x, z) {
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 2, 8), new THREE.MeshStandardMaterial({ color: 0x6b4423 }));
  trunk.position.set(x, 1, z);
  const s = 1.6 + Math.random() * 1.2;
  const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(s, 0), new THREE.MeshStandardMaterial({ color: Math.random() > 0.5 ? 0x2f7d32 : 0x3f8f3a, flatShading: true }));
  crown.position.set(x, 2 + s * 0.8, z);
  trunk.castShadow = crown.castShadow = true;
  root.add(trunk, crown);
}

function addLamp(root, x, z) {
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4, 6), new THREE.MeshStandardMaterial({ color: 0x1f2937, metalness: 0.6 }));
  pole.position.set(x, 2, z);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 8), new THREE.MeshStandardMaterial({ color: 0xfff1c1, emissive: 0xffd27a, emissiveIntensity: 1.6 }));
  bulb.position.set(x, 4.1, z);
  root.add(pole, bulb);
}

function makeCar(color) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.8, 1.6), new THREE.MeshStandardMaterial({ color, metalness: 0.4, roughness: 0.4 }));
  body.position.y = 0.7;
  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.7, 1.45), new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.2 }));
  cab.position.set(-0.2, 1.4, 0);
  g.add(body, cab);
  for (const [wx, wz] of [[1, 0.8], [1, -0.8], [-1, 0.8], [-1, -0.8]]) {
    const w = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.3, 12), new THREE.MeshStandardMaterial({ color: 0x111111 }));
    w.rotation.x = Math.PI / 2; w.position.set(wx, 0.38, wz); g.add(w);
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  return g;
}
