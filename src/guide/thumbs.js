// Faqat ishlab chiqish uchun: 3D modellarni darslik rasmlariga (webp) aylantiradi.
// Ishlatish: `node scripts/thumbs.mjs`, keyin `npm run dev` sahifasi konsolida:
//   (await import('/src/guide/thumbs.js')).run()
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildModel, KINDS, OBJECT_KINDS } from './models.js';

const COLOR = { bank: 0x2f6fed, central: 0xe0a21a, hub: 0x1f9d6b, server: 0x1ba3b8, db: 0x2f6fed, ledger: 0x1f9d6b, shop: 0xf0785a, factory: 0xf0785a, person: 0x1ba3b8, user: 0x1ba3b8, people: 0xd9578c,
  scammer: 0xe8472e, globe: 0x8a5cd6, dish: 0xe0a21a, pos: 0x1f9d6b, atm: 0x1f9d6b, laptop: 0x2f6fed, safe: 0xe8472e, queue: 0xf0785a, exchange: 0x1f9d6b };

export async function run(size = 384) {
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setSize(size, size); r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  scene.environment = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.35;
  scene.add(new THREE.HemisphereLight(0xeaf6ff, 0xc8d8c4, 1.1));
  const sun = new THREE.DirectionalLight(0xfff0d2, 2.1); sun.position.set(-2, 9, 3.5); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); sun.shadow.normalBias = 0.03;
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 }); scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), new THREE.ShadowMaterial({ opacity: 0.2 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const cam = new THREE.PerspectiveCamera(24, 1, 0.1, 100), dir = new THREE.Vector3(0.42, 0.5, 1).normalize(), out = [];
  for (const kind of [...KINDS, ...OBJECT_KINDS]) {
    const { group } = buildModel(kind, COLOR[kind] || 0x2f6fed); scene.add(group);
    const s = new THREE.Box3().setFromObject(group).getBoundingSphere(new THREE.Sphere());
    cam.position.copy(s.center).addScaledVector(dir, s.radius / Math.sin(THREE.MathUtils.degToRad(12)) * 1.04); cam.lookAt(s.center); r.render(scene, cam);
    const blob = await new Promise((ok) => r.domElement.toBlob(ok, 'image/webp', 0.86));
    await fetch(`http://127.0.0.1:1421/${kind}`, { method: 'POST', body: await blob.arrayBuffer() }); out.push(`${kind}:${Math.round(blob.size / 1024)}`);
    group.removeFromParent();
  }
  r.dispose(); r.forceContextLoss();
  return out.join(' ');
}
