// FlowScene — 3D "pul / xabar oqimi" dvigateli.
// Ssenariy (scenarios.js) tugunlar va qadamlar ro'yxatidan iborat; dvigatel ularni
// 3D shaharcha qilib chizadi va har bir qadamda paket (so'rov, javob, pul) yo'l bo'ylab yuguradi.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { buildNode } from './models.js';
import { SCENARIOS } from './scenarios.js';
import { renderPayload, fmtMoney, esc } from '../util.js';

export const TYPE_COLORS = {
  req: 0x3b82f6,   // so'rov
  res: 0x2ee6a6,   // muvaffaqiyatli javob
  money: 0xfbbf24, // haqiqiy pul harakati (hisob-kitob)
  err: 0xf43f5e,   // rad etish / xato
  info: 0xa78bfa,  // tugun ichidagi ish (tekshiruv, yozuv)
};
const TYPE_NAMES = { req: 'So\'rov', res: 'Javob', money: 'Pul harakati', err: 'Rad etildi', info: 'Ichki jarayon' };

let glowTex = null;
function glowTexture() {
  if (glowTex) return glowTex;
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.25, 'rgba(255,255,255,.55)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c);
  return glowTex;
}
let dashImg = null;
function dashTexture() {
  if (!dashImg) {
    dashImg = document.createElement('canvas'); dashImg.width = 64; dashImg.height = 8;
    const g = dashImg.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 64, 8);
    g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(34, 0, 30, 8);
  }
  const t = new THREE.CanvasTexture(dashImg);
  t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping;
  return t;
}

export class FlowScene {
  /**
   * @param {HTMLElement} host - sahna joylashadigan element
   * @param {string} scenarioId
   * @param {{variants?: string[], autoPlay?: boolean, quality?: string}} opts
   */
  constructor(host, scenarioId, opts = {}) {
    this.host = host;
    this.opts = opts;
    this.speed = 1;
    this.playing = false;
    this.follow = true;
    this.disposed = false;
    this.visible = true;
    this.timer = new THREE.Timer();
    this.buildDom();
    this.initThree();
    this.load(scenarioId);
    this.loop = this.loop.bind(this);
    this.raf = requestAnimationFrame(this.loop);
  }

  // ---------------- DOM ----------------
  buildDom() {
    const variants = this.opts.variants || [];
    this.host.innerHTML = `
      <div class="scene-wrap">
        <div class="scene-view">
          <div class="scene-labels"></div>
          <div class="scene-top">
            <span class="scene-title"></span>
            <span class="phase-pill" hidden></span>
            <span style="flex:1"></span>
            ${variants.length > 1 ? `<select class="variant">${variants.map((v) => `<option value="${v}">${esc(SCENARIOS[v]?.title || v)}</option>`).join('')}</select>` : ''}
            <button class="small ghost btn-follow" title="Kamera paketni kuzatsinmi">🎥 Kuzatish: ON</button>
            <button class="small ghost btn-full" title="To'liq ekran (dars paytida doskaga chiqarish uchun)">⛶</button>
          </div>
          <div class="scene-controls">
            <button class="btn-reset" title="Boshidan">⏮</button>
            <button class="btn-prev" title="Oldingi qadam">◀</button>
            <button class="btn-play primary" title="Ijro / pauza">▶ Boshlash</button>
            <button class="btn-next" title="Keyingi qadam">▶|</button>
            <span class="speed">Tezlik <input type="range" min="0.25" max="2.5" step="0.25" value="1" class="rng-speed" style="width:80px"> <b class="speed-v">1x</b></span>
          </div>
        </div>
        <div class="scene-side">
          <div class="scene-side-head">
            <div class="muted small step-counter"></div>
            <div class="scene-step-title"></div>
            <div class="scene-step-text"></div>
            <pre class="scene-payload" hidden></pre>
          </div>
          <div class="scene-steps"></div>
        </div>
      </div>`;
    const $ = (s) => this.host.querySelector(s);
    this.el = {
      wrap: $('.scene-wrap'), view: $('.scene-view'), labels: $('.scene-labels'), title: $('.scene-title'), phase: $('.phase-pill'),
      play: $('.btn-play'), prev: $('.btn-prev'), next: $('.btn-next'), reset: $('.btn-reset'), follow: $('.btn-follow'), full: $('.btn-full'),
      speed: $('.rng-speed'), speedV: $('.speed-v'), counter: $('.step-counter'), stepTitle: $('.scene-step-title'),
      stepText: $('.scene-step-text'), payload: $('.scene-payload'), steps: $('.scene-steps'), variant: $('.variant'),
    };
    this.el.play.onclick = () => this.togglePlay();
    this.el.next.onclick = () => { this.pause(); this.goTo(this.cur + 1, true); };
    this.el.prev.onclick = () => { this.pause(); this.goTo(this.cur - 1, true); };
    this.el.reset.onclick = () => { this.pause(); this.goTo(-1); };
    this.el.speed.oninput = () => { this.speed = +this.el.speed.value; this.el.speedV.textContent = this.speed + 'x'; };
    this.el.follow.onclick = () => { this.follow = !this.follow; this.el.follow.textContent = `🎥 Kuzatish: ${this.follow ? 'ON' : 'OFF'}`; };
    this.el.full.onclick = () => { this.el.wrap.classList.toggle('fullscreen'); setTimeout(() => this.resize(), 30); };
    if (this.el.variant) this.el.variant.onchange = () => { this.pause(); this.load(this.el.variant.value); };
    this.onKey = (e) => {
      if (!this.el.wrap.classList.contains('fullscreen')) return;
      if (e.key === 'Escape') { this.el.wrap.classList.remove('fullscreen'); this.resize(); }
      if (e.key === ' ') { e.preventDefault(); this.togglePlay(); }
      if (e.key === 'ArrowRight') this.el.next.click();
      if (e.key === 'ArrowLeft') this.el.prev.click();
    };
    window.addEventListener('keydown', this.onKey);
  }

  // ---------------- Three.js ----------------
  initThree() {
    const hi = this.opts.quality !== 'low';
    this.renderer = new THREE.WebGLRenderer({ antialias: hi, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, hi ? 2 : 1));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.shadowMap.enabled = hi;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.el.view.prepend(this.renderer.domElement);

    this.labelRenderer = new CSS2DRenderer({ element: this.el.labels });

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x050913);
    this.scene.fog = new THREE.Fog(0x050913, 30, 70);

    this.camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.maxPolarAngle = Math.PI * 0.47;
    this.controls.minDistance = 6; this.controls.maxDistance = 55;
    this.controls.addEventListener('start', () => { this.userDragging = true; this.userMoved = true; });
    this.controls.addEventListener('end', () => { this.userDragging = false; });

    this.scene.add(new THREE.HemisphereLight(0xbcd4ff, 0x0b1220, 0.9));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(12, 22, 10); sun.castShadow = hi;
    sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -30, right: 30, top: 30, bottom: -30 });
    this.scene.add(sun);
    const rim = new THREE.DirectionalLight(0x3b82f6, 0.6); rim.position.set(-15, 8, -12); this.scene.add(rim);

    const ground = new THREE.Mesh(new THREE.CircleGeometry(60, 64), new THREE.MeshStandardMaterial({ color: 0x0a1224, roughness: 0.95 }));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
    this.scene.add(ground);
    const grid = new THREE.GridHelper(120, 60, 0x1c2d50, 0x111c33);
    grid.position.y = 0.01; this.scene.add(grid);

    this.world = new THREE.Group();
    this.scene.add(this.world);

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.el.view);
    this.io = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; });
    this.io.observe(this.el.view);
    this.resize();
  }

  resize() {
    const r = this.el.view.getBoundingClientRect();
    const w = Math.max(r.width, 10), h = Math.max(r.height, 10);
    this.renderer.setSize(w, h);
    this.labelRenderer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    if (this.sc && !this.userMoved) this.fit();
  }

  // ---------------- Ssenariy ----------------
  load(id) {
    const sc = SCENARIOS[id];
    if (!sc) throw new Error('Ssenariy topilmadi: ' + id);
    this.sc = sc;
    // eski dunyoni tozalash
    this.world.traverse((o) => { if (o.isCSS2DObject) o.element.remove(); });
    this.world.clear();
    this.nodes = {}; this.links = {}; this.packets = [];
    this.el.title.textContent = sc.title;
    this.el.title.hidden = !!this.el.variant;

    for (const n of sc.nodes) {
      const color = new THREE.Color(n.color ?? 0x3b82f6);
      const built = buildNode(n.kind, color);
      built.root.position.set(n.pos[0], 0, n.pos[1]);
      if (n.rot) built.root.rotation.y = n.rot;
      built.root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      this.world.add(built.root);
      // CSS2DRenderer tashqi elementning transformini o'zi boshqaradi, shuning uchun
      // ichki .lbl-node ni yuqoriga suramiz: yozuv modelning ustida turadi, uni yopmaydi.
      const wrap = document.createElement('div');
      const div = document.createElement('div');
      div.className = 'lbl-node';
      div.innerHTML = `<b>${esc(n.label)}</b>${n.sub ? `<span>${esc(n.sub)}</span>` : ''}<div class="lbl-bal"></div>`;
      wrap.append(div);
      const lbl = new CSS2DObject(wrap);
      lbl.position.set(0, built.height + 0.35, 0);
      built.root.add(lbl);
      this.nodes[n.id] = { def: n, ...built, label: div, balEl: div.querySelector('.lbl-bal'), pulse: 0 };
    }
    // yo'llar: qadamlardagi har bir juftlik uchun bitta egri quvur
    const pairs = new Set((sc.links || []).map(([a, b]) => [a, b].sort().join('|')));
    sc.steps.forEach((s) => { if (s.to && s.to !== s.from) pairs.add([s.from, s.to].sort().join('|')); });
    for (const key of pairs) this.addLink(key);

    this.renderStepList();
    this.userMoved = false;
    this.fit();
    this.goTo(-1);
  }

  // Kamerani barcha tugunlar kadrga sig'adigan qilib joylash (oyna nisbatiga qarab)
  fit() {
    const xs = this.sc.nodes.map((n) => n.pos[0]), zs = this.sc.nodes.map((n) => n.pos[1]);
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2, cz = (Math.min(...zs) + Math.max(...zs)) / 2;
    const halfW = (Math.max(...xs) - Math.min(...xs)) / 2 + 3.5;
    const halfD = (Math.max(...zs) - Math.min(...zs)) / 2 + 3.5;
    const center = new THREE.Vector3(cx, 1, cz);
    const dir = new THREE.Vector3(0, 0.8, 0.6).normalize();
    const vf = THREE.MathUtils.degToRad(this.camera.fov) / 2;
    const hf = Math.atan(Math.tan(vf) * this.camera.aspect);
    // ko'rinadigan chuqurlik qiyalik tufayli qisqaradi (~ dir.y ga ko'paytiriladi)
    const dist = Math.max(halfW / Math.tan(hf), (halfD * dir.y + 3) / Math.tan(vf)) * 1.05;
    this.camera.position.copy(center).addScaledVector(dir, dist);
    this.controls.target.copy(center);
    this.homeTarget = center.clone();
    this.desiredTarget = center.clone();
    this.controls.maxDistance = Math.max(55, dist * 1.6);
    this.controls.update();
  }

  addLink(key) {
    const [a, b] = key.split('|');
    const A = this.nodes[a], B = this.nodes[b];
    if (!A || !B) { console.warn('Yo\'l uchun tugun yo\'q:', key); return; }
    const pa = A.root.position.clone().setY(0.6), pb = B.root.position.clone().setY(0.6);
    const dist = pa.distanceTo(pb);
    const mid = pa.clone().lerp(pb, 0.5).setY(1.2 + dist * 0.28);
    const curve = new THREE.QuadraticBezierCurve3(pa, mid, pb);
    const tex = dashTexture();
    tex.repeat.set(Math.max(2, Math.round(dist * 1.2)), 1);
    const material = new THREE.MeshBasicMaterial({ color: 0x2a3b5f, map: tex, transparent: true, opacity: 0.45, depthWrite: false });
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.06, 8, false), material);
    this.world.add(tube);
    this.links[key] = { a, b, curve, tube, material, tex, active: 0 };
  }

  linkFor(from, to) {
    const l = this.links[[from, to].sort().join('|')];
    if (!l) return null;
    return { link: l, reversed: l.a !== from };
  }

  renderStepList() {
    let html = '', phase = null;
    this.sc.steps.forEach((s, i) => {
      if (s.phase && s.phase !== phase) { phase = s.phase; html += `<div class="phase-sep">${esc(phase)}</div>`; }
      html += `<div class="ss" data-i="${i}"><span class="n">${i + 1}</span><span>${esc(s.title)}</span></div>`;
    });
    this.el.steps.innerHTML = html;
    this.el.steps.querySelectorAll('.ss').forEach((d) => { d.onclick = () => { this.pause(); this.goTo(+d.dataset.i, true); }; });
  }

  // Balanslar: boshlang'ich holat + 0..upto qadamlarning bal o'zgarishlari
  computeBalances(upto) {
    const bal = {};
    for (const n of this.sc.nodes) bal[n.id] = { ...(n.balances || {}) };
    for (let i = 0; i <= upto; i++) {
      const s = this.sc.steps[i];
      if (s?.bal) for (const [nid, obj] of Object.entries(s.bal)) Object.assign(bal[nid], obj);
    }
    return bal;
  }

  renderBalances(upto, changed = null) {
    const bal = this.computeBalances(upto);
    for (const [nid, node] of Object.entries(this.nodes)) {
      const b = bal[nid];
      const keys = Object.keys(b);
      node.balEl.innerHTML = keys.map((k) => {
        const hot = changed && changed[nid] && k in changed[nid];
        const v = typeof b[k] === 'number' ? fmtMoney(b[k], this.sc.currency) : esc(String(b[k]));
        return `<div class="${hot ? 'chg' : ''}">${esc(k)}: ${v}</div>`;
      }).join('');
    }
  }

  // ---------------- Qadamlar ----------------
  goTo(i, animate = false) {
    const n = this.sc.steps.length;
    i = Math.max(-1, Math.min(n - 1, i));
    this.cur = i;
    this.clearPackets();
    for (const l of Object.values(this.links)) l.active = 0;
    // shu qadamgacha bo'lgan holat (joriy qadamni animatsiya tugagach qo'llaymiz)
    this.renderBalances(animate ? i - 1 : i);
    this.el.steps.querySelectorAll('.ss').forEach((d) => {
      const k = +d.dataset.i;
      d.classList.toggle('cur', k === i); d.classList.toggle('done', k < i);
      if (k === i) d.scrollIntoView({ block: 'nearest' });
    });
    Object.values(this.nodes).forEach((nd) => nd.label.classList.remove('active'));
    this.el.prev.disabled = i < 0;
    this.el.next.disabled = i >= n - 1;
    if (i < 0) {
      this.el.counter.textContent = `${n} ta qadam`;
      this.el.stepTitle.textContent = this.sc.title;
      this.el.stepText.innerHTML = this.sc.intro || '▶ Boshlash tugmasini bosing yoki o\'ngdagi qadamlardan birini tanlang.';
      this.el.payload.hidden = true;
      this.el.phase.hidden = true;
      this.desiredTarget = this.homeTarget?.clone();
      return;
    }
    const s = this.sc.steps[i];
    this.el.counter.innerHTML = `Qadam ${i + 1} / ${n} · <span style="color:#${TYPE_COLORS[s.type || 'req'].toString(16).padStart(6, '0')}">${TYPE_NAMES[s.type || 'req']}</span>`;
    this.el.stepTitle.textContent = s.title;
    this.el.stepText.innerHTML = s.text || '';
    if (s.payload) { this.el.payload.hidden = false; this.el.payload.innerHTML = renderPayload(s.payload); } else this.el.payload.hidden = true;
    if (s.phase) { this.el.phase.hidden = false; this.el.phase.textContent = s.phase; } else this.el.phase.hidden = true;

    const A = this.nodes[s.from], B = this.nodes[s.to || s.from];
    A?.label.classList.add('active'); B?.label.classList.add('active');
    // kamera faol yo'l tomonga biroz suriladi, lekin butun sxema kadrda qoladi
    if (A && B) this.desiredTarget = this.homeTarget.clone().lerp(A.root.position.clone().lerp(B.root.position, 0.5).setY(1), 0.3);

    if (animate) this.launch(i);
    else this.renderBalances(i);
  }

  launch(i) {
    const s = this.sc.steps[i];
    const color = new THREE.Color(s.color ?? TYPE_COLORS[s.type || 'req']);
    const dur = (s.dur ?? (s.to && s.to !== s.from ? 2.2 : 1.4));
    const lk = s.to && s.to !== s.from ? this.linkFor(s.from, s.to) : null;
    const p = { step: i, t: 0, dur, lk, color, arrived: false, hold: 0 };
    if (lk) {
      lk.link.active = 1;
      lk.link.material.color.copy(color);
      const group = new THREE.Group();
      const isMoney = s.type === 'money';
      const core = isMoney
        ? new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.1, 24), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.8, metalness: 0.9, roughness: 0.25 }))
        : new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.34, 0.08), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.3 }));
      if (isMoney) core.rotation.x = Math.PI / 2;
      const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      sprite.scale.set(1.8, 1.8, 1);
      group.add(core, sprite);
      if (s.label) {
        const w = document.createElement('div');
        const d = document.createElement('div');
        d.className = 'lbl-packet';
        d.style.color = '#' + color.getHexString();
        d.textContent = s.label;
        w.append(d);
        const lbl = new CSS2DObject(w); lbl.position.y = 0.45; group.add(lbl);
      }
      // iz (trail)
      p.trail = [];
      for (let k = 0; k < 6; k++) {
        const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), color, transparent: true, opacity: 0.5 - k * 0.07, blending: THREE.AdditiveBlending, depthWrite: false }));
        const sc = 0.8 - k * 0.1; m.scale.set(sc, sc, 1);
        this.world.add(m); p.trail.push(m);
      }
      p.group = group; p.core = core;
      this.world.add(group);
    } else {
      // ichki jarayon: tugun pulsatsiyasi
      const nd = this.nodes[s.from];
      if (nd) nd.pulse = 1;
    }
    this.packets.push(p);
  }

  clearPackets() {
    for (const p of this.packets || []) {
      if (p.group) { p.group.traverse((o) => { if (o.isCSS2DObject) o.element.remove(); }); this.world.remove(p.group); }
      p.trail?.forEach((m) => this.world.remove(m));
    }
    this.packets = [];
  }

  togglePlay() { this.playing ? this.pause() : this.play(); }
  play() {
    if (this.cur >= this.sc.steps.length - 1) this.goTo(-1);
    this.playing = true;
    this.el.play.textContent = '⏸ Pauza';
    if (!this.packets.length) this.goTo(this.cur + 1, true);
  }
  pause() { this.playing = false; this.el.play.textContent = '▶ Davom'; }

  onArrive(p) {
    const s = this.sc.steps[p.step];
    this.renderBalances(p.step, s.bal || null);
    const nd = this.nodes[s.to || s.from];
    if (nd) nd.pulse = 1;
  }

  // ---------------- Animatsiya sikli ----------------
  loop() {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    this.timer.update();
    const dt = Math.min(this.timer.getDelta(), 0.05);
    if (!this.visible && !this.el.wrap.classList.contains('fullscreen')) return;
    const time = this.timer.getElapsed();

    // paketlar
    for (const p of this.packets) {
      if (!p.arrived) {
        p.t += (dt * this.speed) / p.dur;
        if (p.t >= 1) { p.t = 1; p.arrived = true; this.onArrive(p); }
        if (p.lk) {
          const u = p.lk.reversed ? 1 - p.t : p.t;
          const e = u; // chiziqli harakat, yo'lni aniq ko'rsatadi
          p.group.position.copy(p.lk.link.curve.getPoint(e));
          p.core.rotation.z += dt * 4;
          p.trail.forEach((m, k) => {
            const tt = Math.max(0, p.t - (k + 1) * 0.025);
            m.position.copy(p.lk.link.curve.getPoint(p.lk.reversed ? 1 - tt : tt));
          });
        }
      } else {
        p.hold += dt * this.speed;
        if (p.group && p.hold > 0.25) p.group.scale.setScalar(Math.max(0.01, 1 - (p.hold - 0.25) * 3));
        if (this.playing && p.hold > 0.9 && !p.done) {
          p.done = true;
          if (this.cur < this.sc.steps.length - 1) this.goTo(this.cur + 1, true);
          else this.pause();
        }
      }
    }

    // yo'llar: faol yo'lda chiziqlar oqadi
    for (const l of Object.values(this.links)) {
      const target = l.active ? 0.95 : 0.35;
      l.material.opacity += (target - l.material.opacity) * Math.min(1, dt * 6);
      if (!l.active) l.material.color.lerp(new THREE.Color(0x2a3b5f), Math.min(1, dt * 3));
      const p = this.packets.find((q) => q.lk?.link === l);
      const dir = p?.lk.reversed ? 1 : -1;
      l.tex.offset.x += dt * (l.active ? 1.6 : 0.15) * dir * this.speed;
    }

    // tugunlar: LED miltillashi, aylanuvchi qismlar, pulsatsiya
    for (const nd of Object.values(this.nodes)) {
      nd.leds.forEach((led, k) => { led.material.emissiveIntensity = 0.4 + (Math.sin(time * 3 + k * 1.7) > 0.3 ? 1.2 : 0); });
      nd.spin.forEach((m) => { m.rotation.z += dt * 0.6; });
      if (nd.pulse > 0) {
        nd.pulse = Math.max(0, nd.pulse - dt * 0.9);
        const k = 1 + Math.sin((1 - nd.pulse) * Math.PI) * 0.25;
        nd.ring.scale.set(k, k, k);
        nd.ring.material.emissiveIntensity = 1.6 + nd.pulse * 3;
      }
    }

    // kamera faol qadam tomonga silliq suriladi
    if (this.follow && this.desiredTarget && !this.userDragging) {
      const delta = this.desiredTarget.clone().sub(this.controls.target).multiplyScalar(Math.min(1, dt * 1.5));
      this.controls.target.add(delta);
      this.camera.position.add(delta);
    }
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
    this.labelRenderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener('keydown', this.onKey);
    this.ro.disconnect(); this.io.disconnect();
    this.controls.dispose();
    this.scene.traverse((o) => { o.geometry?.dispose(); if (o.material) [].concat(o.material).forEach((m) => { m.map?.dispose?.(); m.dispose(); }); });
    this.renderer.dispose();
    this.renderer.forceContextLoss?.();
    this.host.innerHTML = '';
  }
}
