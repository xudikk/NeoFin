// Kuryer personaji: primitivlardan yasalgan odamcha, yurish animatsiyasi va orqasida paket.
import * as THREE from 'three';
import { CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';

const m = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.6, ...o });

export function makeHuman({ shirt = 0x2ee6a6, pants = 0x1e293b, skin = 0xf1c9a5, cap = 0x0f172a, hood = false } = {}) {
  const g = new THREE.Group();
  const limb = (w, h, d, mat) => { const p = new THREE.Group(); const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); mesh.position.y = -h / 2; p.add(mesh); return p; };
  const legL = limb(0.32, 0.95, 0.34, m(pants)); legL.position.set(-0.2, 0.95, 0);
  const legR = limb(0.32, 0.95, 0.34, m(pants)); legR.position.set(0.2, 0.95, 0);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.95, 0.46), m(shirt)); body.position.y = 1.42;
  const armL = limb(0.24, 0.85, 0.26, m(shirt)); armL.position.set(-0.55, 1.85, 0);
  const armR = limb(0.24, 0.85, 0.26, m(shirt)); armR.position.set(0.55, 1.85, 0);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.56, 0.52), m(skin)); head.position.y = 2.2;
  const eyes = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 0.02), m(0x111111)); eyes.position.set(0, 2.25, 0.27);
  const top = hood
    ? new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.66, 0.62), m(shirt))
    : new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.6), m(cap));
  top.position.y = hood ? 2.25 : 2.52;
  if (hood) { top.scale.z = 1.05; top.position.z = -0.04; }
  g.add(legL, legR, body, armL, armR, head, eyes, top);
  if (!hood) { const visor = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.05, 0.3), m(cap)); visor.position.set(0, 2.46, 0.4); g.add(visor); }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  g.userData.parts = { legL, legR, armL, armR, body };
  return g;
}

export function animateWalk(human, phase, amount) {
  const { legL, legR, armL, armR } = human.userData.parts;
  const s = Math.sin(phase) * 0.8 * amount;
  legL.rotation.x = s; legR.rotation.x = -s; armL.rotation.x = -s * 0.9; armR.rotation.x = s * 0.9;
}

export class Player {
  constructor(scene) {
    this.obj = makeHuman();
    // orqadagi "kuryer sumkasi"
    this.bag = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.8, 0.4), m(0x0f172a, { metalness: 0.3 }));
    this.bag.position.set(0, 1.5, -0.42);
    this.obj.add(this.bag);
    // bosh ustidagi paket (ko'tarilgan xabar yoki pul)
    this.packet = new THREE.Group();
    this.packetCore = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.55, 0.12), new THREE.MeshStandardMaterial({ color: 0x3b82f6, emissive: 0x3b82f6, emissiveIntensity: 1.2 }));
    this.coin = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 24), new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xfbbf24, emissiveIntensity: 0.7, metalness: 0.9, roughness: 0.25 }));
    this.coin.rotation.x = Math.PI / 2;
    this.packet.add(this.packetCore, this.coin);
    this.packetLight = new THREE.PointLight(0x3b82f6, 6, 9);
    this.packet.add(this.packetLight);
    const w = document.createElement('div');
    this.packetLabel = document.createElement('div');
    this.packetLabel.className = 'g-packet';
    w.append(this.packetLabel);
    const lbl = new CSS2DObject(w); lbl.position.y = 0.7;
    this.packet.add(lbl);
    this.packet.position.y = 3.3;
    this.packet.visible = false;
    this.obj.add(this.packet);
    scene.add(this.obj);

    this.vel = new THREE.Vector3();
    this.heading = 0;
    this.phase = 0;
    this.radius = 0.6;
  }

  setPacket(step, color) {
    if (!step) { this.packet.visible = false; this.packetLabel.parentElement.style.display = 'none'; return; }
    this.packet.visible = true;
    this.packetLabel.parentElement.style.display = '';
    const money = step.type === 'money';
    this.packetCore.visible = !money; this.coin.visible = money;
    this.packetCore.material.color.set(color); this.packetCore.material.emissive.set(color);
    this.packetLight.color.set(color);
    this.packetLabel.textContent = step.label || step.title;
    this.packetLabel.style.color = '#' + new THREE.Color(color).getHexString();
  }

  update(dt, input, camYaw, colliders, bounds, time) {
    // kameraga nisbatan harakat yo'nalishi
    // klaviatura: -1/0/1; telefondagi joystik: -1..1 oralig'idagi silliq qiymat (ax, ay)
    const f = input.ay || (input.f ? 1 : 0) - (input.b ? 1 : 0);
    const r = input.ax || (input.r ? 1 : 0) - (input.l ? 1 : 0);
    const push = Math.min(1, Math.hypot(f, r)); // joystik qancha surilgan bo'lsa, shuncha tez
    const speed = (input.sprint ? 17 : 10) * push;
    const dir = new THREE.Vector3();
    if (push > 0.15) {
      const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw);
      // oldinga vektor (fx, fz), o'ngga vektor (cos, -sin)
      dir.set(fx * f + Math.cos(camYaw) * r, 0, fz * f - Math.sin(camYaw) * r).normalize();
    }
    const target = dir.multiplyScalar(speed);
    this.vel.lerp(target, Math.min(1, dt * 10));
    const p = this.obj.position;
    p.x += this.vel.x * dt; p.z += this.vel.z * dt;

    // to'qnashuvlar
    for (const c of colliders) {
      if (c.box) {
        const [x0, z0, x1, z1] = c.box;
        const cx = Math.max(x0, Math.min(p.x, x1)), cz = Math.max(z0, Math.min(p.z, z1));
        const dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz);
        if (d < this.radius) {
          if (d > 1e-4) { p.x = cx + (dx / d) * this.radius; p.z = cz + (dz / d) * this.radius; }
          else { p.x = x0 - this.radius; }
        }
      } else {
        const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), min = c.r + this.radius;
        if (d < min && d > 1e-4) { p.x = c.x + (dx / d) * min; p.z = c.z + (dz / d) * min; }
      }
    }
    p.x = Math.max(bounds.minX, Math.min(bounds.maxX, p.x));
    p.z = Math.max(bounds.minZ, Math.min(bounds.maxZ, p.z));

    const sp = Math.hypot(this.vel.x, this.vel.z);
    if (sp > 0.5) {
      const want = Math.atan2(this.vel.x, this.vel.z);
      let d = want - this.heading;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      this.heading += d * Math.min(1, dt * 12);
      this.obj.rotation.y = this.heading;
    }
    this.phase += dt * sp * 1.1;
    animateWalk(this.obj, this.phase, Math.min(1, sp / 8));
    this.obj.position.y = Math.abs(Math.sin(this.phase)) * 0.08 * Math.min(1, sp / 8);
    // paket tebranadi va aylanadi
    this.packet.position.y = 3.3 + Math.sin(time * 3) * 0.12;
    this.packet.rotation.y += dt * 1.5;
    return sp;
  }
}
