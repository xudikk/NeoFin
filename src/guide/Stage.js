// 3D maket sahnasi. Bobni (chapters.js) stol ustidagi shaharcha qilib quradi va har qadamda
// faqat kerakli binolarni kadrga olib, xabar yoki pulni yo'l bo'ylab yuritadi.
// Boshqaruv (matn, tugmalar) bu yerda emas — Player.js da.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildModel, buildToken, buildTree } from './models.js';
import { balancesAt } from './chapters.js';
import { esc, fmtMoney, fmtNum } from '../util.js';

export const TYPE_COLOR = { msg: 0x2f6fed, money: 0xf2b01e, no: 0xe8472e };
const SKY = 0xcfe8f3, GRASS = 0x86c983, ROAD = 0xf7edd6;
const VIEW = new THREE.Vector3(0, 0.74, 1).normalize();
const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);
const pairKey = (a, b) => [a, b].sort().join('|');

/** Qadamdagi barcha harakatlar: [{from,to,kind,tag}] */
export const movesOf = (s) => (s?.t === 'move' ? [s] : s?.t === 'flow' ? s.moves : []);

export class Stage {
  constructor(host, { quality = 'high', interactive = true } = {}) {
    this.host = host;
    this.hi = quality !== 'low';
    this.tokens = []; this.nodes = {}; this.roads = {};
    this.speed = 1; this.visible = true;
    this.still = matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.hi ? 2 : 1));
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.toneMappingExposure = 1;
    this.renderer.shadowMap.enabled = this.hi;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.domElement.setAttribute('aria-hidden', 'true');
    const labels = document.createElement('div'); labels.className = 'st-labels';
    host.append(this.renderer.domElement, labels);
    this.labels = new CSS2DRenderer({ element: labels });

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(SKY);
    this.scene.fog = new THREE.Fog(SKY, 45, 95);
    const pm = new THREE.PMREMGenerator(this.renderer);
    this.env = pm.fromScene(new RoomEnvironment(), 0.04).texture; pm.dispose();
    this.scene.environment = this.env; this.scene.environmentIntensity = 0.3;
    this.scene.add(new THREE.HemisphereLight(0xeaf6ff, 0x9cc79a, 1.05));
    const sun = new THREE.DirectionalLight(0xfff0d2, 2.1);
    sun.position.set(-11, 19, 10); sun.castShadow = this.hi;
    sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4; sun.shadow.normalBias = 0.03;
    Object.assign(sun.shadow.camera, { left: -17, right: 17, top: 15, bottom: -15, near: 1, far: 50 });
    this.scene.add(sun);

    this.camera = new THREE.PerspectiveCamera(34, 1, 0.5, 160);
    this.camera.position.set(4, 20, 30);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    Object.assign(this.controls, { enabled: interactive, enableDamping: true, enablePan: false, maxPolarAngle: 1.4, minDistance: 6, maxDistance: 60 });
    this.controls.addEventListener('start', () => { this.goal = null; }); // foydalanuvchi aylantirdi — kamerani tortmaymiz

    this.ro = new ResizeObserver(() => this.resize()); this.ro.observe(host);
    this.io = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; }); this.io.observe(host);
    this.timer = new THREE.Timer();
    this.resize();
    this.loop = this.loop.bind(this);
    this.raf = requestAnimationFrame(this.loop);
  }

  resize() {
    const w = Math.max(10, this.host.clientWidth), h = Math.max(10, this.host.clientHeight);
    this.renderer.setSize(w, h); this.labels.setSize(w, h);
    Object.values(this.nodes).forEach((n) => { n.size = null; });
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
    if (this.focusIds) this.frame(this.focusIds, true);
  }

  // ------------------------------------------------------------------ maketni qurish
  load(ch) {
    this.clearTokens();
    if (this.world) this.free(this.world);
    this.ch = ch; this.nodes = {}; this.roads = {};
    const world = this.world = new THREE.Group(); this.scene.add(world);

    const xs = ch.nodes.map((n) => n.at[0]), zs = ch.nodes.map((n) => n.at[1]);
    const x0 = Math.min(...xs) - 3.4, x1 = Math.max(...xs) + 3.4, z0 = Math.min(...zs) - 3.2, z1 = Math.max(...zs) + 3.2;
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    const slab = (w, h, d, color, y, r) => {
      const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, r), new THREE.MeshStandardMaterial({ color, roughness: 0.95 }));
      m.position.set(cx, y - h / 2, cz); m.receiveShadow = true; world.add(m);
    };
    slab(x1 - x0, 0.7, z1 - z0, GRASS, 0, 0.3);
    slab(x1 - x0 + 0.5, 0.6, z1 - z0 + 0.5, 0xf6f1e4, -0.4, 0.28);
    const table = new THREE.Mesh(new THREE.CircleGeometry(120, 48), new THREE.MeshStandardMaterial({ color: SKY, roughness: 1 }));
    table.rotation.x = -Math.PI / 2; table.position.set(cx, -1.01, cz); table.receiveShadow = true; world.add(table);

    ch.steps.flatMap(movesOf).forEach((m) => this.addRoad(ch, m.from, m.to));

    for (const n of ch.nodes) {
      const { group, height } = buildModel(n.kind, n.color);
      const root = new THREE.Group(); root.position.set(n.at[0], 0, n.at[1]);
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.3, 0.12, 48), new THREE.MeshStandardMaterial({ color: ROAD, roughness: 0.9 }));
      pad.position.y = 0.04; pad.receiveShadow = true;
      const halo = new THREE.Mesh(new THREE.TorusGeometry(2.27, 0.09, 10, 64), new THREE.MeshBasicMaterial({ color: n.color, transparent: true, opacity: 0, toneMapped: false }));
      halo.rotation.x = Math.PI / 2; halo.position.y = 0.12;
      group.position.y = 0.1;
      root.add(pad, halo, group); world.add(root);

      const wrap = document.createElement('div');
      wrap.innerHTML = `<div class="tag" style="--c:#${new THREE.Color(n.color).getHexString()}"><b>${esc(n.label)}</b>${n.sub ? `<span>${esc(n.sub)}</span>` : ''}<div class="tag-bal"></div></div>`;
      const label = new CSS2DObject(wrap); label.position.y = height + 0.35; root.add(label);
      this.nodes[n.id] = { def: n, root, group, halo, height, tag: wrap.firstChild, bal: wrap.querySelector('.tag-bal'), pulse: 0, on: 0 };
    }
    this.plantTrees(x0, x1, z0, z1);
    this.overview(true);
  }

  addRoad(ch, a, b) {
    const key = pairKey(a, b);
    if (a === b || this.roads[key]) return;
    const A = ch.nodes.find((n) => n.id === a).at, B = ch.nodes.find((n) => n.id === b).at;
    const len = Math.hypot(B[0] - A[0], B[1] - A[1]);
    const g = new THREE.Group();
    g.position.set((A[0] + B[0]) / 2, 0.02, (A[1] + B[1]) / 2); g.rotation.y = -Math.atan2(B[1] - A[1], B[0] - A[0]);
    const base = new THREE.Mesh(new THREE.BoxGeometry(len, 0.05, 0.85), new THREE.MeshStandardMaterial({ color: ROAD, roughness: 0.95 }));
    base.receiveShadow = true;
    const mat = new THREE.MeshBasicMaterial({ color: 0xcfc6b0, toneMapped: false });
    const n = Math.max(2, Math.floor(len / 0.8));
    const dash = new THREE.InstancedMesh(new THREE.BoxGeometry(0.4, 0.03, 0.13), mat, n);
    const M = new THREE.Matrix4();
    for (let i = 0; i < n; i++) dash.setMatrixAt(i, M.makeTranslation(-len / 2 + (i + 0.5) * (len / n), 0.04, 0));
    g.add(base, dash); this.world.add(g);
    this.roads[key] = { mat, A, B, on: null };
  }

  plantTrees(x0, x1, z0, z1) {
    let s = 7; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const clear = (x, z) => Object.values(this.nodes).every((n) => Math.hypot(n.def.at[0] - x, n.def.at[1] - z) > 2.9)
      && Object.values(this.roads).every(({ A, B }) => {
        const dx = B[0] - A[0], dz = B[1] - A[1], t = Math.max(0, Math.min(1, ((x - A[0]) * dx + (z - A[1]) * dz) / (dx * dx + dz * dz)));
        return Math.hypot(A[0] + dx * t - x, A[1] + dz * t - z) > 1.05;
      });
    for (let i = 0, placed = 0; i < 160 && placed < 22; i++) {
      const x = x0 + 0.7 + rnd() * (x1 - x0 - 1.4), z = z0 + 0.7 + rnd() * (z1 - z0 - 1.4);
      if (!clear(x, z)) continue;
      const t = buildTree(placed++); t.position.set(x, 0, z); t.scale.setScalar(0.75 + rnd() * 0.45); t.rotation.y = rnd() * 6; this.world.add(t);
    }
  }

  // ------------------------------------------------------------------ kamera
  /** Berilgan binolar (va yozuvlari) kadrga sig'adigan qilib yaqinlashadi */
  frame(ids, instant = false) {
    this.focusIds = ids;
    const pts = ids.map((id) => this.nodes[id]);
    const top = ids.length === Object.keys(this.nodes).length ? 1.2 : 1.9; // yozuv (va balans) uchun joy
    const corners = pts.flatMap(({ def: { at: [x, z] }, height: h }) => [[-2.4, 0, 2.2], [2.4, 0, 2.2], [-1.9, h + top, 0], [1.9, h + top, 0], [-2.4, 0, -2.2], [2.4, 0, -2.2]].map(([a, b, c]) => new THREE.Vector3(x + a, b, z + c)));
    const target = new THREE.Box3().setFromPoints(corners).getCenter(new THREE.Vector3());
    const right = new THREE.Vector3(0, 1, 0).cross(VIEW).normalize(), up = VIEW.clone().cross(right);
    const tv = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)), th = tv * this.camera.aspect;
    let dist = 9;
    // tik yo'nalishda markazlash: ko'rinadigan eng yuqori va eng past nuqta o'rtasi
    const ys = corners.map((c) => c.clone().sub(target).dot(up));
    target.addScaledVector(up, (Math.max(...ys) + Math.min(...ys)) / 2);
    for (const p of corners) {
      const c = p.clone().sub(target);
      const depth = c.dot(VIEW);
      dist = Math.max(dist, Math.abs(c.dot(right)) / th + depth, Math.abs(c.dot(up)) / tv + depth);
    }
    this.goal = { target, pos: target.clone().addScaledVector(VIEW, dist * 1.04) };
    if (instant || this.still) { this.controls.target.copy(target); this.camera.position.copy(this.goal.pos); this.goal = null; }
  }

  overview(instant = false) {
    this.clearTokens(); this.highlight(Object.keys(this.nodes), false);
    this.frame(Object.keys(this.nodes), instant);
    Object.values(this.nodes).forEach((n) => { n.bal.innerHTML = ''; });
  }

  // ------------------------------------------------------------------ qadam
  highlight(ids, halo = true) {
    for (const [id, n] of Object.entries(this.nodes)) {
      const on = ids.includes(id);
      n.on = on && halo ? 1 : 0; n.size = null; n.tag.style.translate = '';
      n.tag.classList.toggle('dim', !on); n.tag.classList.toggle('on', on && halo); n.tag.classList.toggle('few', ids.length < 3);
    }
    Object.values(this.roads).forEach((r) => { r.mat.color.set(0xcfc6b0); });
  }

  /** i-qadamni ko'rsatish. Harakat tugagach onDone chaqiriladi. */
  show(i, onDone) {
    const s = this.ch.steps[i], moves = movesOf(s);
    this.clearTokens(); this.onDone = onDone;
    const ids = [...new Set([...moves.flatMap((m) => [m.from, m.to]), ...(s.at ? [].concat(s.at) : []), ...Object.keys(s.d || {}), ...Object.keys(s.set || {})])];
    if (!ids.length) { this.overview(); onDone?.(); return; }
    this.highlight(ids); this.frame(ids);
    this.renderBalances(i, moves.length ? i - 1 : i, ids);
    this.stepI = i; this.stepIds = ids;
    if (!moves.length) { ids.forEach((id) => { this.nodes[id].pulse = 1; }); this.onDone = null; onDone?.(); return; }
    // yuklar birin-ketin yuradi: keyingisi oldingisi yetib borgach chiqadi
    let at = 0.55;
    moves.forEach((m, k) => { at += this.launch(m, at, moves[k + 1]?.from === m.to) + 0.15; });
  }

  launch(m, delay, relay) {
    const color = TYPE_COLOR[m.kind];
    const g = buildToken(m.kind, color);
    const A = this.nodes[m.from], B = this.nodes[m.to];
    const a = new THREE.Vector3(A.def.at[0], 1.3, A.def.at[1]), b = new THREE.Vector3(B.def.at[0], 1.3, B.def.at[1]);
    const dir = b.clone().sub(a).normalize(); a.addScaledVector(dir, 1.7); b.addScaledVector(dir, -1.7);
    const mid = a.clone().lerp(b, 0.5); mid.y += 0.9 + a.distanceTo(b) * 0.2;
    const wrap = document.createElement('div');
    wrap.innerHTML = `<div class="cargo ${m.kind}">${esc(m.tag)}</div>`;
    const label = new CSS2DObject(wrap); label.position.y = 1.15; label.renderOrder = 1; g.add(label); // bino yozuvlaridan ustida
    g.position.copy(a); g.visible = false; this.scene.add(g);
    this.roads[pairKey(m.from, m.to)]?.mat.color.set(color);
    const dur = 1.3 + a.distanceTo(b) * 0.08;
    // relay: yuk shu binodan yana davom etadi, shuning uchun bu nusxasi yetib borgach yo'qoladi
    this.tokens.push({ g, curve: new THREE.QuadraticBezierCurve3(a, mid, b), t: -delay, dur, to: m.to, done: false, relay });
    return dur;
  }

  renderBalances(step, upto, ids) {
    const S = this.ch.steps[step], now = step === upto;
    const bal = balancesAt(this.ch, upto), d = (now && S.d) || {}, set = (now && S.set) || {};
    const fmt = (x) => (this.ch.cur ? fmtMoney(x, this.ch.cur) : fmtNum(x)); // so'm bo'lsa birlik yozilmaydi: yozuv qisqa
    for (const [id, n] of Object.entries(this.nodes)) {
      n.size = null;
      // ko'p bino ko'ringanda faqat shu qadamda o'zgaradigan qatorlar qoladi
      const rows = Object.entries(bal[id]).filter(([k]) => ids.length < 3 || k in (S.d?.[id] || {}) || k in (S.set?.[id] || {}));
      n.bal.innerHTML = !ids.includes(id) ? '' : rows.map(([k, v]) => {
        const x = d[id]?.[k];
        const txt = typeof v === 'number' ? fmt(v) : esc(v);
        return `<div class="${x || set[id]?.[k] ? 'chg' : ''}"><span>${esc(k)}</span><b>${txt}</b>${x ? `<i class="${x > 0 ? 'up' : 'down'}">${x > 0 ? '+' : ''}${fmt(x)}</i>` : ''}</div>`;
      }).join('');
    }
  }

  clearTokens() {
    this.tokens.forEach((t) => { t.g.traverse((o) => { if (o.isCSS2DObject) o.element.remove(); o.geometry?.dispose(); }); this.scene.remove(t.g); });
    this.tokens = []; this.onDone = null;
  }

  // ------------------------------------------------------------------ sikl
  loop(ts) {
    this.raf = requestAnimationFrame(this.loop);
    this.timer.update(ts);
    if (!this.visible) return;
    if (!this.hi && (this.skip = !this.skip)) { this.debt = this.timer.getDelta(); return; } // past sifat: 30 kadr
    const dt = Math.min(this.timer.getDelta() + (this.debt || 0), 0.06); this.debt = 0;
    this.tick(dt);
  }

  tick(dt, draw = true) {
    const time = this.time = (this.time || 0) + dt;

    if (this.goal) {
      const k = 1 - Math.exp(-dt * 3.6);
      this.controls.target.lerp(this.goal.target, k); this.camera.position.lerp(this.goal.pos, k);
      if (this.camera.position.distanceTo(this.goal.pos) < 0.02) this.goal = null;
    }
    let running = false;
    const size = Math.max(1, this.camera.position.distanceTo(this.controls.target) / 17); // uzoqdan ham ko'rinsin
    for (const t of this.tokens) {
      if (t.done) continue;
      running = true;
      t.t += this.still ? 9 : (dt * this.speed) / (t.t < 0 ? 1 : t.dur);
      const u = ease(Math.max(0, Math.min(1, t.t)));
      t.g.visible = t.t > 0; t.curve.getPoint(u, t.g.position);
      t.g.rotation.y = Math.sin(time * 2.2) * 0.25; t.g.scale.setScalar(Math.min(1, 0.35 + Math.max(0, t.t) * 5) * size);
      if (t.t >= 1) { t.done = true; t.g.visible = !t.relay; this.nodes[t.to].pulse = 1; }
    }
    if (running && this.tokens.every((t) => t.done)) {
      this.renderBalances(this.stepI, this.stepI, this.stepIds);
      const f = this.onDone; this.onDone = null; f?.();
    }
    for (const n of Object.values(this.nodes)) {
      n.pulse = Math.max(0, n.pulse - dt * 1.5);
      const j = Math.sin((1 - n.pulse) * Math.PI) * (n.pulse > 0 ? 1 : 0);
      n.group.scale.set(1 + j * 0.05, 1 + j * 0.1, 1 + j * 0.05);
      n.halo.material.opacity += (n.on - n.halo.material.opacity) * Math.min(1, dt * 7);
    }
    this.controls.update();
    if (!draw) return;
    this.renderer.render(this.scene, this.camera);
    this.labels.render(this.scene, this.camera);
    this.placeTags();
  }

  /** Faol yozuvlar kadrdan chiqmasin va bir-birini yopmasin */
  placeTags() {
    const W = this.host.clientWidth, H = this.host.clientHeight, v = new THREE.Vector3();
    const list = Object.values(this.nodes).filter((n) => n.on).map((n) => {
      n.size ??= [n.tag.offsetWidth, n.tag.offsetHeight]; // o'lcham matn o'zgarganda qayta olinadi
      v.set(n.def.at[0], n.height + 0.35, n.def.at[1]).project(this.camera);
      const [w, h] = n.size, x = (v.x + 1) * W / 2, y = (1 - v.y) * H / 2 - h / 2;
      return { n, w, h, x, y, x0: x, y0: y };
    });
    const G = 6;
    for (let k = 0; k < 8; k++) {
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
        const a = list[i], b = list[j];
        const ox = (a.w + b.w) / 2 + G - Math.abs(a.x - b.x), oy = (a.h + b.h) / 2 + G - Math.abs(a.y - b.y);
        if (ox <= 0 || oy <= 0) continue;
        if (ox < oy && a.w + b.w + 3 * G < W) { const d = (a.x < b.x ? -ox : ox) / 2; a.x += d; b.x -= d; } else { const d = (a.y < b.y ? -oy : oy) / 2; a.y += d; b.y -= d; }
      }
      for (const t of list) { t.x = Math.max(t.w / 2 + G, Math.min(W - t.w / 2 - G, t.x)); t.y = Math.max(t.h / 2 + G, Math.min(H - t.h / 2 - G, t.y)); }
    }
    for (const t of list) t.n.tag.style.translate = `${Math.round(t.x - t.x0)}px ${Math.round(t.y - t.y0)}px`;
  }

  free(root) {
    root.traverse((o) => {
      if (o.isCSS2DObject) o.element.remove();
      o.geometry?.dispose();
      if (o.material && !o.material.userData.shared) o.material.dispose();
    });
    root.removeFromParent();
  }

  /** Faqat test uchun: vaqtni sekundma-sekund qo'lda yuritish (yashirin oynada rAF to'xtaydi) */
  advance(sec) {
    for (let i = 0; i < sec * 30; i++) this.tick(1 / 30, false);
    this.tick(1 / 30);
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.ro.disconnect(); this.io.disconnect(); this.controls.dispose();
    this.clearTokens(); if (this.world) this.free(this.world);
    this.env.dispose(); this.renderer.dispose(); this.renderer.forceContextLoss();
    this.host.replaceChildren();
  }
}
