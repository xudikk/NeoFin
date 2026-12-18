// NeoFin Kuryer — uchinchi shaxs 3D o'yini.
// O'yinchi ssenariy qadamlarini bajaradi: paketni bir binodan olib, keyingisiga yetkazadi.
import * as THREE from 'three';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { buildCity, PLAZA_R } from './city.js';
import { Player, makeHuman, animateWalk } from './player.js';
import { missionById, PHISHING, buildMission } from './missions.js';
import { TYPE_COLORS } from '../scene/FlowScene.js';
import { esc, fmtMoney, renderPayload, isTouch } from '../util.js';

const TYPE_UZ = { req: 'So\'rov xabari', res: 'Javob xabari', money: 'Haqiqiy pul', err: 'Rad javobi', info: 'Ichki jarayon' };
const hex = (c) => '#' + new THREE.Color(c).getHexString();

export class Game {
  /** @param {HTMLElement} host @param {string} missionId @param {{onExit:Function,onComplete:Function,onLesson:Function,quality?:string}} opts */
  constructor(host, missionId, opts) {
    this.host = host;
    this.opts = opts;
    this.mission = missionById(missionId);
    this.sc = buildMission(this.mission); // { nodes, steps (beat'lar), links, currency }
    this.flows = [];
    this.input = {};
    this.camYaw = 0; this.camPitch = 0.42; this.camDist = 17;
    this.score = 1000; this.mistakes = 0; this.fraudBlocked = 0; this.fraudFailed = 0; this.timeouts = 0;
    this.applied = new Set();
    this.state = 'brief';
    this.timer = new THREE.Timer();
    this.buildDom();
    this.initThree();
    this.city = buildCity(this.scene, this.sc);
    this.player = new Player(this.scene);
    this.spawnNpcs();
    this.makeBeacon();
    this.initInput();
    const first = this.city.nodes[(this.sc.steps.find((b) => b.from) || this.sc.steps.find((b) => b.moves)?.moves[0] || {}).from] || Object.values(this.city.nodes)[0];
    this.player.obj.position.set(first.x, 0, first.z + PLAZA_R + 4);
    this.camYaw = 0;
    this.renderBalances();
    this.loop = this.loop.bind(this);
    this.raf = requestAnimationFrame(this.loop);
    this.showBrief();
  }

  // ------------------------------------------------------------------ DOM / HUD
  buildDom() {
    this.host.innerHTML = `
      <div class="game">
        <div class="g-view"></div>
        <div class="g-labels"></div>
        <div class="g-hud">
          <div class="g-obj">
            <div class="g-mtitle"></div>
            <div class="g-objective"></div>
            <div class="g-progress"><i></i></div>
            <div class="g-meta"><span class="g-step"></span><span class="g-timer"></span><span class="g-cards">📘 0</span><span class="g-score"></span></div>
          </div>
          <div class="g-compass"><div class="g-arrow">➤</div><div class="g-dist"></div></div>
          <div class="g-right">
            <canvas class="g-map" width="220" height="220"></canvas>
            <button class="g-baltoggle small">💰 Balanslar</button>
            <div class="g-bal"></div>
          </div>
          <div class="g-carry" hidden></div>
          <div class="g-keys">WASD / ↑↓←→ — yurish · Shift — yugurish · sichqoncha bilan torting — kamera · g'ildirak — yaqinlashtirish · Esc — pauza</div>
          <button class="g-pause" title="Pauza (Esc)">⏸</button>
          <div class="g-stick" hidden><i></i></div>
          <button class="g-run" hidden>🏃 Yugurish</button>
          <div class="g-toasts"></div>
        </div>
        <div class="g-cine" hidden></div>
        <div class="g-dialog" hidden></div>
        <div class="g-overlay" hidden></div>
      </div>`;
    const $ = (s) => this.host.querySelector(s);
    this.el = {
      root: $('.game'), view: $('.g-view'), labels: $('.g-labels'), mtitle: $('.g-mtitle'), objective: $('.g-objective'),
      prog: $('.g-progress i'), step: $('.g-step'), timer: $('.g-timer'), score: $('.g-score'), compass: $('.g-compass'),
      arrow: $('.g-arrow'), dist: $('.g-dist'), map: $('.g-map'), bal: $('.g-bal'), carry: $('.g-carry'),
      toasts: $('.g-toasts'), dialog: $('.g-dialog'), overlay: $('.g-overlay'), cine: $('.g-cine'), cards: $('.g-cards'),
    };
    this.el.mtitle.innerHTML = `${this.mission.icon} ${esc(this.mission.title)}`;
    this.el.root.classList.toggle('touch', isTouch);
    this.mapCtx = this.el.map.getContext('2d');
  }

  toast(html, kind = '') {
    const d = document.createElement('div');
    d.className = 'g-toast ' + kind; d.innerHTML = html;
    this.el.toasts.append(d);
    setTimeout(() => d.remove(), 3200);
  }

  /** RPG uslubidagi dialog. Promise tugma qiymatini qaytaradi. */
  dialog({ who, color = '#2ee6a6', title, text, payload, buttons = [{ label: 'Davom etish ▶', value: true, primary: true }], tag, card }) {
    if (card) this.gotCard(card);
    const prev = this.state;
    this.state = 'dialog';
    this.input = {};
    return new Promise((resolve) => {
      const d = this.el.dialog;
      d.hidden = false;
      d.style.setProperty('--c', color);
      d.innerHTML = `
        <div class="g-dlg-who"><span class="g-dot"></span>${esc(who || '')} ${tag ? `<span class="g-tag">${tag}</span>` : ''}</div>
        <div class="g-dlg-title">${title || ''}</div>
        <div class="g-dlg-text">${text || ''}</div>
        ${payload ? `<pre class="g-dlg-payload">${renderPayload(payload)}</pre>` : ''}
        ${card ? `<div class="g-card"><div class="g-card-h">📘 Yangi bilim kartasi</div><b>${esc(card[0])}</b><div>${esc(card[1])}</div></div>` : ''}
        <div class="g-dlg-btns">${buttons.map((b, i) => `<button class="${b.primary ? 'primary' : ''}" data-i="${i}">${b.label}</button>`).join('')}</div>`;
      const done = (v) => {
        d.hidden = true; window.removeEventListener('keydown', key, true);
        this.state = prev === 'dialog' ? 'play' : prev;
        resolve(v);
      };
      const key = (e) => {
        if ((e.key === 'Enter' || e.key === ' ') && buttons.length === 1) { e.preventDefault(); e.stopPropagation(); done(buttons[0].value); }
      };
      window.addEventListener('keydown', key, true);
      d.querySelectorAll('button').forEach((b) => { b.onclick = () => done(buttons[+b.dataset.i].value); });
    });
  }

  async showBrief() {
    await this.dialog({
      who: 'Dispetcher', color: '#fbbf24', title: `Missiya: ${esc(this.mission.title)}`,
      text: `${this.mission.brief}<br><br><span class="muted">${isTouch
        ? 'Boshqaruv: chapdagi doirani suring — yurish, 🏃 — yugurish, ekranni bir barmoq bilan suring — atrofga qarash, ikki barmoq — yaqinlashtirish.'
        : 'Boshqaruv: <b>WASD</b> yoki strelkalar — yurish, <b>Shift</b> — yugurish, sichqoncha bilan torting — atrofga qarash.'} Yorug' ustun va strelka qayerga borishni ko'rsatadi.</span>`,
      buttons: [{ label: '🚀 Boshladik!', value: true, primary: true }],
    });
    this.state = 'play';
    this.startStep(0);
  }

  // ------------------------------------------------------------------ Three
  initThree() {
    const hi = this.opts.quality !== 'low';
    this.renderer = new THREE.WebGLRenderer({ antialias: hi, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, hi ? 1.75 : 1));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = hi;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.el.view.append(this.renderer.domElement);
    this.labelRenderer = new CSS2DRenderer({ element: this.el.labels });

    this.scene = new THREE.Scene();
    // osmon: gradient sfera
    const sky = new THREE.Mesh(new THREE.SphereGeometry(500, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      uniforms: { top: { value: new THREE.Color(0x4a86c8) }, bottom: { value: new THREE.Color(0xf3d9b1) } },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying vec3 vP; void main(){ float h = clamp(vP.y*1.6+0.15,0.0,1.0); gl_FragColor = vec4(mix(bottom, top, h),1.0); }',
    }));
    this.scene.add(sky);
    this.scene.fog = new THREE.Fog(0xe9d3b0, 90, 260);

    this.camera = new THREE.PerspectiveCamera(55, 1, 0.1, 900);
    this.scene.add(new THREE.HemisphereLight(0xdbeafe, 0x5b7a4a, 1.1));
    this.sun = new THREE.DirectionalLight(0xfff1d6, 2.2);
    this.sun.castShadow = hi;
    this.sun.shadow.mapSize.set(2048, 2048);
    Object.assign(this.sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, near: 1, far: 200 });
    this.sun.shadow.bias = -0.0005;
    this.scene.add(this.sun, this.sun.target);

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(this.el.view);
    this.resize();
  }

  resize() {
    const r = this.el.view.getBoundingClientRect();
    const w = Math.max(10, r.width), h = Math.max(10, r.height);
    this.renderer.setSize(w, h); this.labelRenderer.setSize(w, h);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  }

  makeBeacon() {
    const g = new THREE.Group();
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 70, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0x2ee6a6, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    beam.position.y = 35;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(PLAZA_R - 1, 0.25, 8, 64), new THREE.MeshBasicMaterial({ color: 0x2ee6a6 }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.3;
    const arrow = new THREE.Mesh(new THREE.ConeGeometry(1.2, 2.4, 4), new THREE.MeshStandardMaterial({ color: 0x2ee6a6, emissive: 0x2ee6a6, emissiveIntensity: 1.2 }));
    arrow.rotation.x = Math.PI;
    g.add(beam, ring, arrow);
    g.userData = { beam, ring, arrow };
    g.visible = false;
    this.scene.add(g);
    this.beacon = g;
  }

  setTarget(nodeId, color) {
    this.target = nodeId;
    const n = this.city.nodes[nodeId];
    if (!n) { this.beacon.visible = false; return; }
    this.beacon.visible = true;
    this.beacon.position.set(n.x, 0, n.z);
    const c = new THREE.Color(color);
    this.beacon.userData.beam.material.color.copy(c);
    this.beacon.userData.ring.material.color.copy(c);
    this.beacon.userData.arrow.material.color.copy(c); this.beacon.userData.arrow.material.emissive.copy(c);
    this.beacon.userData.arrow.position.y = this.city.nodes[nodeId].built.height * 2.3 + 7;
    Object.values(this.city.nodes).forEach((nd) => nd.sign.classList.toggle('target', nd === n));
    this.el.arrow.style.color = hex(color);
  }

  // ------------------------------------------------------------------ NPC lar
  spawnNpcs() {
    this.clerks = [];
    for (const n of Object.values(this.city.nodes)) {
      const h = makeHuman({ shirt: n.color.getHex(), pants: 0x334155, cap: 0x1f2937 });
      h.position.set(n.x + 3.2, 0, n.z + 2.5);
      h.rotation.y = 0.3;
      this.scene.add(h);
      this.clerks.push(h);
    }
    this.frauds = [];
    for (let i = 0; i < (this.mission.fraud || 0); i++) {
      const h = makeHuman({ shirt: 0x7f1d1d, pants: 0x111827, hood: true });
      this.scene.add(h);
      const f = { obj: h, cooldown: 6 + i * 4, phase: Math.random() * 6, goal: null, script: PHISHING[i % PHISHING.length] };
      this.placeFraud(f);
      this.frauds.push(f);
    }
  }

  placeFraud(f) {
    const roads = Object.values(this.city.roads);
    const r = roads[Math.floor(Math.random() * roads.length)];
    const t = 0.3 + Math.random() * 0.4;
    f.obj.position.set(r.A.x + (r.B.x - r.A.x) * t, 0, r.A.z + (r.B.z - r.A.z) * t);
    f.goal = null;
  }

  updateNpcs(dt, time) {
    this.clerks.forEach((c, i) => { c.rotation.y = 0.3 + Math.sin(time * 0.6 + i) * 0.4; animateWalk(c, time * 2 + i, 0.15); });
    const p = this.player.obj.position;
    for (const f of this.frauds) {
      f.cooldown -= dt;
      const d = f.obj.position.distanceTo(p);
      let goal;
      if (d < 22 && f.cooldown <= 0 && this.carrying) goal = p.clone();                       // paket ko'targan kuryerni ta'qib qiladi
      else {
        if (!f.goal || f.obj.position.distanceTo(f.goal) < 1) {
          const roads = Object.values(this.city.roads); const r = roads[Math.floor(Math.random() * roads.length)]; const t = Math.random();
          f.goal = new THREE.Vector3(r.A.x + (r.B.x - r.A.x) * t + (Math.random() - 0.5) * 6, 0, r.A.z + (r.B.z - r.A.z) * t + (Math.random() - 0.5) * 6);
        }
        goal = f.goal;
      }
      const dir = goal.clone().sub(f.obj.position); dir.y = 0;
      const len = dir.length();
      const speed = d < 22 && f.cooldown <= 0 && this.carrying ? 7.5 : 3;
      if (len > 0.1) { dir.multiplyScalar(1 / len); f.obj.position.addScaledVector(dir, Math.min(len, speed * dt)); f.obj.rotation.y = Math.atan2(dir.x, dir.z); }
      f.phase += dt * speed * 1.2;
      animateWalk(f.obj, f.phase, 1);
      if (d < 2.4 && f.cooldown <= 0 && this.state === 'play') this.meetFraud(f);
    }
  }

  async meetFraud(f) {
    f.cooldown = 25;
    const s = f.script;
    const opts = Math.random() > 0.5 ? [{ label: '🛡 ' + s.ok, value: true }, { label: '😬 ' + s.bad, value: false }] : [{ label: '😬 ' + s.bad, value: false }, { label: '🛡 ' + s.ok, value: true }];
    const v = await this.dialog({ who: 'Notanish odam', color: '#f43f5e', title: '🕵️ Kimdir sizga yaqinlashdi', text: `«${esc(s.say)}»`, buttons: opts, tag: 'Firibgarlik?' });
    if (v) { this.fraudBlocked++; this.score += 100; this.toast(`🛡 To'g'ri! Firibgar qochib ketdi. +100<br><span class="small">${esc(s.why)}</span>`, 'ok'); }
    else {
      this.fraudFailed++; this.score -= 200;
      await this.dialog({ who: 'Antifrod tizimi', color: '#f43f5e', title: '🚨 Siz aldandingiz! −200', text: esc(s.why), buttons: [{ label: 'Tushunarli', value: true, primary: true }] });
    }
    f.script = PHISHING[Math.floor(Math.random() * PHISHING.length)];
    this.placeFraud(f);
  }

  // ------------------------------------------------------------------ Missiya mantig'i
  startStep(i) {
    this.stepIdx = i;
    const steps = this.sc.steps;
    if (i >= steps.length) { this.finish(); return; }
    const s = steps[i];
    this.stepTimedOut = false;
    this.timeLeft = 0;
    this.el.step.textContent = `Qadam ${i + 1}/${steps.length}${s.phase ? ' · ' + s.phase : ''}`;
    this.el.prog.style.width = `${(i / steps.length) * 100}%`;
    if (s.t === 'flow') { this.runFlow(s); return; }
    if (s.t === 'split') { this.runSplit(s); return; }
    if (s.t === 'quiz') { this.runQuiz(s); return; }
    const color = s.color ?? TYPE_COLORS[s.type || 'req'];
    if (s.to && s.to !== s.from) {
      this.phase = 'pickup';
      this.setTarget(s.from, color);
      this.el.objective.innerHTML = `📦 Paketni oling: <b>${esc(this.city.nodes[s.from].def.label)}</b>`;
    } else {
      this.phase = 'info';
      this.setTarget(s.from, TYPE_COLORS.info);
      this.el.objective.innerHTML = s.who
        ? `💬 Boring: <b>${esc(this.city.nodes[s.from].def.label)}</b> — ${esc(s.who)} sizga nimadir aytmoqchi`
        : `🔍 Kiring: <b>${esc(this.city.nodes[s.from].def.label)}</b> — ichkarida nima bo'layotganini ko'ring`;
    }
    this.highlightRoad(null);
  }

  highlightRoad(step) {
    for (const r of Object.values(this.city.roads)) r.cableMat.color.set(0x1e3a5f);
    if (!step) return;
    const r = this.city.roads[[step.from, step.to].sort().join('|')];
    if (r) r.cableMat.color.set(step.color ?? TYPE_COLORS[step.type || 'req']);
  }

  async arrive() {
    const s = this.sc.steps[this.stepIdx];
    const color = s.color ?? TYPE_COLORS[s.type || 'req'];
    const here = this.city.nodes[this.target].def;
    if (this.phase === 'info') {
      this.phase = 'busy';
      await this.dialog({ who: s.who || here.label, color: s.who ? hex(here.color ?? 0x2ee6a6) : hex(TYPE_COLORS.info), tag: s.who ? 'Suhbat' : TYPE_UZ.info, title: esc(s.title), text: s.text || '', payload: s.payload, card: s.card });
      this.applyBal(this.stepIdx);
      this.startStep(this.stepIdx + 1);
    } else if (this.phase === 'pickup') {
      this.phase = 'busy';
      this.player.setPacket(s, color);
      this.carrying = true;
      const toLabel = this.city.nodes[s.to].def.label;
      const ask = this.mission.quizEvery && (this.stepIdx % this.mission.quizEvery === 1);
      await this.dialog({ who: here.label, color: hex(color), tag: TYPE_UZ[s.type || 'req'], title: `📦 ${esc(s.title)}`, text: s.text || '', payload: s.payload, card: s.card,
        buttons: [{ label: ask ? 'Paketni oldim ▶' : `Paketni oldim → ${esc(toLabel)} ▶`, value: true, primary: true }] });
      if (ask) await this.routeQuiz(s);
      this.phase = 'deliver';
      this.setTarget(s.to, color);
      this.highlightRoad(s);
      this.el.objective.innerHTML = `🏃 Yetkazing: <b>${esc(toLabel)}</b> <span class="muted">(${esc(s.label || TYPE_UZ[s.type || 'req'])})</span>`;
      this.timeLeft = this.mission.timeLimit || 0;
      this.renderCarry(s, color);
    } else if (this.phase === 'deliver') {
      this.phase = 'busy';
      this.carrying = false;
      this.player.setPacket(null);
      this.el.carry.hidden = true;
      this.applyBal(this.stepIdx, true);
      this.score += 20;
      this.toast(`✅ Yetkazildi: <b>${esc(s.label || s.title)}</b> → ${esc(here.label)}`, s.type === 'err' ? 'bad' : s.type === 'money' ? 'gold' : 'ok');
      this.startStep(this.stepIdx + 1);
    }
  }

  async routeQuiz(s) {
    const nodes = this.sc.nodes.filter((n) => n.id !== s.from && n.id !== s.to);
    const wrong = nodes.sort(() => Math.random() - 0.5).slice(0, 2);
    const opts = [this.sc.nodes.find((n) => n.id === s.to), ...wrong].sort(() => Math.random() - 0.5);
    const v = await this.dialog({ who: 'Dispetcher', color: '#fbbf24', tag: 'Savol', title: '🧭 Bu paketni qayerga olib borish kerak?',
      text: `Paket: <b>${esc(s.label || s.title)}</b>. O'ylab ko'ring: bu xabarni keyingi kim qayta ishlaydi?`,
      buttons: opts.map((n) => ({ label: esc(n.label) + (n.sub ? ` <span class="muted small">(${esc(n.sub)})</span>` : ''), value: n.id })) });
    if (v === s.to) { this.score += 50; this.toast('🎯 To\'g\'ri yo\'nalish! +50', 'ok'); }
    else {
      this.mistakes++; this.score -= 50;
      await this.dialog({ who: 'Dispetcher', color: '#f43f5e', title: '❌ Noto\'g\'ri (−50)', text: `To'g'ri manzil: <b>${esc(this.city.nodes[s.to].def.label)}</b>. ${esc(s.title)}.`, buttons: [{ label: 'Tushunarli, olib boraman', value: true, primary: true }] });
    }
  }

  gotCard(card) {
    this.cards = (this.cards || 0) + 1;
    this.opts.onCard?.(card[0]);
    this.el.cards.textContent = `📘 ${this.cards}`;
  }

  // ---- 3D pul oqimi: kamera tepaga ko'tariladi, pul paketlari yo'llar bo'ylab uchadi ----
  runFlow(b) {
    this.state = 'cinema';
    this.input = {};
    this.beacon.visible = false;
    Object.values(this.city.nodes).forEach((nd) => nd.sign.classList.remove('target'));
    this.el.objective.innerHTML = `🎬 <b>${esc(b.title)}</b>`;
    const ids = new Set(b.moves.flatMap((m) => [m.from, m.to]));
    const pts = [...ids].map((id) => this.city.nodes[id]);
    const cx = pts.reduce((a, n) => a + n.x, 0) / pts.length, cz = pts.reduce((a, n) => a + n.z, 0) / pts.length;
    const span = Math.max(30, ...pts.map((n) => Math.hypot(n.x - cx, n.z - cz)));
    this.cine = { target: new THREE.Vector3(cx, 0, cz), pos: new THREE.Vector3(cx, span * 1.25 + 12, cz + span * 1.1 + 10) };
    b.moves.forEach((mv, k) => {
      const A = this.city.nodes[mv.from], B = this.city.nodes[mv.to];
      const color = new THREE.Color(mv.type === 'money' ? 0xfbbf24 : TYPE_COLORS[mv.type || 'req']);
      const g = new THREE.Group();
      for (let c = 0; c < 5; c++) {
        const coin = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.28, 20), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.6, metalness: 0.85, roughness: 0.25 }));
        coin.position.y = c * 0.3; g.add(coin);
      }
      const light = new THREE.PointLight(color, 30, 22); light.position.y = 2; g.add(light);
      const w = document.createElement('div'); const d = document.createElement('div');
      d.className = 'g-packet'; d.style.color = '#' + color.getHexString(); d.textContent = mv.label; w.append(d);
      const lbl = new CSS2DObject(w); lbl.position.y = 3; g.add(lbl);
      g.visible = false;
      this.scene.add(g);
      const a = new THREE.Vector3(A.x, 1, A.z), bb = new THREE.Vector3(B.x, 1, B.z);
      const mid = a.clone().lerp(bb, 0.5); mid.y = 6 + a.distanceTo(bb) * 0.25;
      this.flows.push({ g, curve: new THREE.QuadraticBezierCurve3(a, mid, bb), t: -k * 0.45, dur: 3.2 });
      const r = this.city.roads[[mv.from, mv.to].sort().join('|')];
      if (r) r.cableMat.color.copy(color);
    });
    this.el.cine.hidden = false;
    this.el.cine.innerHTML = `<div class="g-cine-t">🎬 ${esc(b.title)}</div><div class="g-cine-x">${b.text || ''}</div><div class="g-cine-b"><span class="muted small">Pul harakatlanmoqda…</span></div>`;
    this.flowBeat = b;
  }

  async flowDone() {
    const b = this.flowBeat; this.flowBeat = null;
    this.applyBal(this.stepIdx, true);
    const btn = this.el.cine.querySelector('.g-cine-b');
    btn.innerHTML = '<button class="primary">Davom etish ▶</button>';
    await new Promise((res) => {
      const key = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); done(); } };
      const done = () => { window.removeEventListener('keydown', key, true); res(); };
      btn.querySelector('button').onclick = done;
      window.addEventListener('keydown', key, true);
    });
    this.flows.forEach((f) => { f.g.traverse((o) => { if (o.isCSS2DObject) o.element.remove(); }); this.scene.remove(f.g); });
    this.flows = [];
    this.el.cine.hidden = true;
    this.cine = null;
    this.state = 'play';
    if (b.card) await this.dialog({ who: 'Bilim kitobi', color: '#fbbf24', title: esc(b.card[0]), text: '', card: b.card });
    this.startStep(this.stepIdx + 1);
  }

  updateFlows(dt) {
    if (!this.flows.length || !this.flowBeat) return;
    let all = true;
    for (const f of this.flows) {
      f.t += dt / f.dur;
      const u = Math.max(0, Math.min(1, f.t));
      f.g.visible = f.t > 0 && f.t < 1.15;
      f.g.position.copy(f.curve.getPoint(u));
      f.g.rotation.y += dt * 3;
      if (f.t < 1.15) all = false;
    }
    if (all) this.flowDone();
  }

  // ---- "Kim qancha oldi?" diagrammasi ----
  async runSplit(b) {
    this.state = 'dialog';
    this.beacon.visible = false;
    const unit = b.unit || this.sc.currency || 'so\'m';
    const total = b.parts.reduce((a, p) => a + p.amount, 0);
    const max = Math.max(...b.parts.map((p) => p.amount));
    this.el.overlay.hidden = false;
    this.el.overlay.innerHTML = `
      <div class="g-panel g-split">
        <div class="g-dlg-who" style="--c:#fbbf24"><span class="g-dot"></span>Kim qancha oldi?</div>
        <h2>${esc(b.title)}</h2>
        <p class="muted">${b.text || ''}</p>
        <div class="g-bars">${b.parts.map((p, k) => `
          <div class="g-bar-row">
            <div class="g-bar-who"><b>${esc(p.who)}</b><span>${esc(p.why || '')}</span></div>
            <div class="g-bar-track"><i style="--w:${Math.max(2, (p.amount / max) * 100)}%;background:${p.color};animation-delay:${k * 0.25}s"></i></div>
            <div class="g-bar-v">${fmtMoney(p.amount, unit)}<small>${((p.amount / total) * 100).toFixed(1)}%</small></div>
          </div>`).join('')}</div>
        <div class="g-bar-total">Jami: <b>${fmtMoney(total, unit)}</b></div>
        <div class="row" style="justify-content:center;margin-top:12px"><button class="primary">Tushundim ▶</button></div>
      </div>`;
    await new Promise((res) => { this.el.overlay.querySelector('button').onclick = res; });
    this.el.overlay.hidden = true;
    this.state = 'play';
    this.score += 10;
    this.startStep(this.stepIdx + 1);
  }

  async runQuiz(b) {
    this.beacon.visible = false;
    this.el.objective.innerHTML = '❓ Savolga javob bering';
    const order = b.opts.map((_, i) => i).sort(() => Math.random() - 0.5);
    const v = await this.dialog({ who: 'Bilim sinovi', color: '#fbbf24', tag: 'Savol', title: `❓ ${esc(b.q)}`, text: '',
      buttons: order.map((i) => ({ label: esc(b.opts[i]), value: i })) });
    if (v === b.a) { this.score += 50; this.toast(`🎯 To'g'ri! +50<br><span class="small">${esc(b.why || '')}</span>`, 'ok'); }
    else {
      this.mistakes++; this.score -= 50;
      await this.dialog({ who: 'Bilim sinovi', color: '#f43f5e', title: '❌ Noto\'g\'ri (−50)', text: `To'g'ri javob: <b>${esc(b.opts[b.a])}</b><br><br>${esc(b.why || '')}`, buttons: [{ label: 'Tushunarli ▶', value: true, primary: true }] });
    }
    this.startStep(this.stepIdx + 1);
  }

  renderCarry(s, color) {
    this.el.carry.hidden = false;
    this.el.carry.style.setProperty('--c', hex(color));
    this.el.carry.innerHTML = `<div class="small muted">Siz olib ketyapsiz · ${TYPE_UZ[s.type || 'req']}</div><b>${esc(s.label || s.title)}</b>
      ${s.payload ? `<pre>${renderPayload(s.payload)}</pre>` : ''}`;
  }

  applyBal(i, flash = false) {
    this.applied.add(i);
    this.renderBalances(flash ? this.sc.steps[i].bal : null);
  }

  renderBalances(changed) {
    const bal = {};
    for (const n of this.sc.nodes) bal[n.id] = { ...(n.balances || {}) };
    [...this.applied].sort((a, b) => a - b).forEach((i) => { const b = this.sc.steps[i].bal; if (b) for (const [k, o] of Object.entries(b)) Object.assign(bal[k], o); });
    const rows = this.sc.nodes.filter((n) => Object.keys(bal[n.id]).length).map((n) => `
      <div class="g-bal-node"><span style="color:${hex(n.color ?? 0x3b82f6)}">●</span> <b>${esc(n.label)}</b>
      ${Object.entries(bal[n.id]).map(([k, v]) => `<div class="g-bal-row ${changed?.[n.id] && k in changed[n.id] ? 'chg' : ''}"><span>${esc(k)}</span><span>${typeof v === 'number' ? fmtMoney(v, this.sc.currency) : esc(v)}</span></div>`).join('')}</div>`).join('');
    this.el.bal.innerHTML = rows ? `<div class="g-bal-head">💰 Balanslar</div>${rows}` : '';
  }

  finish() {
    this.state = 'done';
    this.beacon.visible = false;
    this.el.prog.style.width = '100%';
    // yulduzlar xatolar soniga qarab: yo'nalish xatosi va timeout — 1, firibgarga aldanish — 2 jarima
    const penalty = this.mistakes + this.timeouts + this.fraudFailed * 2;
    const stars = penalty <= 1 ? 3 : penalty <= 4 ? 2 : 1;
    const res = this.opts.onComplete?.(this.mission.id, stars, this.score) || {};
    this.el.overlay.hidden = false;
    this.el.overlay.innerHTML = `
      <div class="g-panel">
        <div class="g-stars">${'★'.repeat(stars)}<span>${'★'.repeat(3 - stars)}</span></div>
        <h2>Missiya bajarildi!</h2>
        <p>${esc(this.mission.title)} — ${this.sc.steps.length} ta qadam</p>
        <div class="g-res">
          <div><b>${this.score}</b><span>ball</span></div>
          <div><b>${this.mistakes}</b><span>yo'nalish xatosi</span></div>
          <div><b>${this.timeouts}</b><span>timeout</span></div>
          <div><b>${this.fraudBlocked}/${this.fraudBlocked + this.fraudFailed}</b><span>firibgar to'xtatildi</span></div>
        </div>
        ${res.xp ? `<p class="ok">+${res.xp} XP</p>` : ''}
        <p class="muted small">Endi shu jarayonni darslikda batafsil o'qing — barcha atamalar, kod misollari va testlar bor.</p>
        <div class="row" style="justify-content:center">
          <button class="primary" data-a="lesson">📖 Darsni o'qish</button>
          ${res.next ? '<button data-a="next">Keyingi missiya ▶</button>' : ''}
          <button data-a="again">↺ Qayta o'ynash</button>
          <button class="ghost" data-a="exit">Missiyalar</button>
        </div>
      </div>`;
    this.el.overlay.querySelectorAll('button').forEach((b) => { b.onclick = () => this.action(b.dataset.a, res.next); });
  }

  action(a, next) {
    if (a === 'lesson') this.opts.onLesson?.(this.mission.lesson);
    if (a === 'exit') this.opts.onExit?.();
    if (a === 'again') this.opts.onRestart?.(this.mission.id);
    if (a === 'next') this.opts.onRestart?.(next);
    if (a === 'resume') { this.el.overlay.hidden = true; this.state = this.pausedFrom || 'play'; }
  }

  togglePause() {
    if (['done', 'dialog', 'brief', 'cinema'].includes(this.state)) return;
    if (this.state === 'paused') { this.action('resume'); return; }
    this.pausedFrom = this.state; this.state = 'paused';
    this.el.overlay.hidden = false;
    this.el.overlay.innerHTML = `<div class="g-panel"><h2>⏸ Pauza</h2>
      <div class="row" style="justify-content:center;flex-direction:column">
        <button class="primary" data-a="resume">▶ Davom etish</button>
        <button data-a="again">↺ Qaytadan boshlash</button>
        <button data-a="lesson">📖 Shu mavzudagi dars</button>
        <button class="ghost" data-a="exit">Missiyalar ro'yxati</button>
      </div></div>`;
    this.el.overlay.querySelectorAll('button').forEach((b) => { b.onclick = () => this.action(b.dataset.a); });
  }

  // ------------------------------------------------------------------ Kirish
  initInput() {
    const map = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', ShiftLeft: 'sprint', ShiftRight: 'sprint' };
    this.onKeyDown = (e) => {
      if (e.code === 'Escape') { this.togglePause(); return; }
      if (this.state !== 'play') return;
      if (map[e.code]) { this.input[map[e.code]] = true; e.preventDefault(); }
    };
    this.onKeyUp = (e) => { if (map[e.code]) this.input[map[e.code]] = false; };
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    // Kamera: bitta barmoq/sichqoncha — aylantirish, ikki barmoq — yaqinlashtirish
    const cv = this.renderer.domElement;
    const pts = new Map();
    let pinch = 0;
    const spread = () => { const [a, b] = [...pts.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
    const zoom = (k) => { this.camDist = Math.max(7, Math.min(45, this.camDist * k)); };
    cv.addEventListener('pointerdown', (e) => {
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      cv.setPointerCapture(e.pointerId);
      if (pts.size === 2) pinch = spread();
    });
    cv.addEventListener('pointermove', (e) => {
      const prev = pts.get(e.pointerId);
      if (!prev) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 2) { const d = spread(); if (pinch && d) zoom(pinch / d); pinch = d; return; }
      this.camYaw -= (e.clientX - prev.x) * 0.005;
      this.camPitch = Math.max(0.12, Math.min(1.3, this.camPitch + (e.clientY - prev.y) * 0.004));
    });
    const up = (e) => { pts.delete(e.pointerId); pinch = pts.size === 2 ? spread() : 0; };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('wheel', (e) => { e.preventDefault(); this.camDist = Math.max(7, Math.min(45, this.camDist + e.deltaY * 0.02)); }, { passive: false });

    // Telefonda balanslar paneli joy egallamasin: tugma bilan ochiladi
    const right = this.host.querySelector('.g-right');
    this.host.querySelector('.g-baltoggle').onclick = () => right.classList.toggle('bal-open');

    // Pauza tugmasi (telefonda Esc yo'q)
    this.host.querySelector('.g-pause').onclick = () => this.togglePause();

    // Sensorli ekran: virtual joystik va yugurish tugmasi
    if (isTouch) {
      const stick = this.host.querySelector('.g-stick');
      const knob = stick.querySelector('i');
      const run = this.host.querySelector('.g-run');
      stick.hidden = false; run.hidden = false;
      let sid = null;
      const R = 48;
      const move = (e) => {
        const r = stick.getBoundingClientRect();
        let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        const len = Math.hypot(dx, dy);
        if (len > R) { dx *= R / len; dy *= R / len; }
        knob.style.transform = `translate(${dx}px, ${dy}px)`;
        if (this.state !== 'play') return;
        this.input.ax = dx / R; this.input.ay = -dy / R;
      };
      const end = () => { sid = null; knob.style.transform = ''; this.input.ax = 0; this.input.ay = 0; };
      stick.addEventListener('pointerdown', (e) => { sid = e.pointerId; stick.setPointerCapture(sid); move(e); });
      stick.addEventListener('pointermove', (e) => { if (e.pointerId === sid) move(e); });
      stick.addEventListener('pointerup', end);
      stick.addEventListener('pointercancel', end);
      run.addEventListener('pointerdown', () => { this.input.sprint = true; run.classList.add('on'); });
      const runEnd = () => { this.input.sprint = false; run.classList.remove('on'); };
      run.addEventListener('pointerup', runEnd);
      run.addEventListener('pointercancel', runEnd);
    }
    this.onBlur = () => { this.input = {}; };
    window.addEventListener('blur', this.onBlur);
  }

  // ------------------------------------------------------------------ Sikl
  loop(ts) {
    if (this.disposed) return;
    this.raf = requestAnimationFrame(this.loop);
    this.timer.update(ts);
    const dt = Math.min(this.timer.getDelta(), 0.05);
    const time = this.timer.getElapsed();
    const playing = this.state === 'play';
    const p = this.player.obj.position;

    if (playing) {
      this.player.update(dt, this.input, this.camYaw, this.city.colliders, this.city.bounds, time);
      this.updateNpcs(dt, time);
      if (this.target && (this.phase === 'pickup' || this.phase === 'deliver' || this.phase === 'info')) {
        const n = this.city.nodes[this.target];
        if (Math.hypot(p.x - n.x, p.z - n.z) < PLAZA_R) this.arrive();
      }
      if (this.phase === 'deliver' && this.timeLeft > 0) {
        this.timeLeft -= dt;
        if (this.timeLeft <= 0 && !this.stepTimedOut) {
          this.stepTimedOut = true; this.timeouts++; this.score -= 100;
          this.toast('⏱ <b>Timeout!</b> Javob kech qoldi (kod 91). −100 ball. Real tizimda bunday so\'rov "UNKNOWN" holatiga tushadi.', 'bad');
        }
      }
    } else {
      this.player.update(dt, {}, this.camYaw, this.city.colliders, this.city.bounds, time);
    }
    this.city.update(dt);
    if (this.state === 'cinema') this.updateFlows(dt * (this.input.sprint ? 2 : 1));

    // mayoq animatsiyasi
    if (this.beacon.visible) {
      const u = this.beacon.userData;
      u.ring.scale.setScalar(1 + Math.sin(time * 4) * 0.05);
      u.arrow.position.y += Math.sin(time * 3) * 0.02;
      u.arrow.rotation.y += dt * 2;
    }

    // kamera: personaj orqasida
    const camTarget = new THREE.Vector3(p.x, 2.6, p.z);
    const want = new THREE.Vector3(
      p.x + Math.sin(this.camYaw) * Math.cos(this.camPitch) * this.camDist,
      2.6 + Math.sin(this.camPitch) * this.camDist,
      p.z + Math.cos(this.camYaw) * Math.cos(this.camPitch) * this.camDist,
    );
    if (this.cine) {
      // kino rejimi: kamera tepadan butun pul oqimini ko'rsatadi
      this.camera.position.lerp(this.cine.pos, Math.min(1, dt * 2.5));
      this.camLook = (this.camLook || camTarget.clone()).lerp(this.cine.target, Math.min(1, dt * 2.5));
      this.camera.lookAt(this.camLook);
    } else {
      this.camera.position.lerp(want, Math.min(1, dt * 8));
      this.camLook = (this.camLook || camTarget.clone()).lerp(camTarget, Math.min(1, dt * 10));
      this.camera.lookAt(this.camLook);
    }
    this.sun.position.set(p.x + 40, 70, p.z + 25);
    this.sun.target.position.set(p.x, 0, p.z);

    this.updateHud(time);
    this.renderer.render(this.scene, this.camera);
    this.labelRenderer.render(this.scene, this.camera);
  }

  updateHud(time) {
    const p = this.player.obj.position;
    this.el.score.textContent = `⭐ ${this.score}`;
    if (this.phase === 'deliver' && this.mission.timeLimit) {
      const t = Math.max(0, Math.ceil(this.timeLeft));
      this.el.timer.textContent = `⏱ ${t}s`;
      this.el.timer.className = 'g-timer' + (t <= 10 ? ' hot' : '');
    } else this.el.timer.textContent = '';
    if (this.target && this.state !== 'done') {
      const n = this.city.nodes[this.target];
      const dx = n.x - p.x, dz = n.z - p.z;
      // kamera oldinga (fx,fz) va o'ngga (rx,rz) vektorlariga nisbatan burchak (o'ngga musbat)
      const fx = -Math.sin(this.camYaw), fz = -Math.cos(this.camYaw);
      const rx = Math.cos(this.camYaw), rz = -Math.sin(this.camYaw);
      const theta = Math.atan2(dx * rx + dz * rz, dx * fx + dz * fz);
      this.el.arrow.style.transform = `rotate(${theta - Math.PI / 2}rad)`;
      this.el.dist.textContent = `${Math.round(Math.hypot(dx, dz))} m · ${n.def.label}`;
      this.el.compass.hidden = false;
    } else this.el.compass.hidden = true;
    this.drawMap(time);
  }

  drawMap(time) {
    const ctx = this.mapCtx, W = 220, H = 220;
    const b = this.city.bounds;
    const s = Math.min(W / (b.maxX - b.minX), H / (b.maxZ - b.minZ));
    const X = (x) => (x - b.minX) * s + (W - (b.maxX - b.minX) * s) / 2;
    const Z = (z) => (z - b.minZ) * s + (H - (b.maxZ - b.minZ) * s) / 2;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(10,16,30,.85)'; ctx.fillRect(0, 0, W, H);
    ctx.lineCap = 'round';
    for (const [key, r] of Object.entries(this.city.roads)) {
      ctx.strokeStyle = '#4b5567'; ctx.lineWidth = 4;
      const act = this.carrying && this.target && key.split('|').includes(this.target) && key.split('|').includes(this.sc.steps[this.stepIdx]?.from);
      if (act) { ctx.strokeStyle = hex(this.sc.steps[this.stepIdx].color ?? TYPE_COLORS[this.sc.steps[this.stepIdx].type || 'req']); ctx.lineWidth = 5; }
      ctx.beginPath(); ctx.moveTo(X(r.A.x), Z(r.A.z)); ctx.lineTo(X(r.B.x), Z(r.B.z)); ctx.stroke();
    }
    for (const [id, n] of Object.entries(this.city.nodes)) {
      const tgt = id === this.target;
      ctx.fillStyle = hex(n.color);
      ctx.beginPath(); ctx.arc(X(n.x), Z(n.z), tgt ? 7 + Math.sin(time * 6) * 2 : 5, 0, Math.PI * 2); ctx.fill();
      if (tgt) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); }
    }
    ctx.fillStyle = '#f43f5e';
    for (const f of this.frauds) { ctx.beginPath(); ctx.arc(X(f.obj.position.x), Z(f.obj.position.z), 3, 0, Math.PI * 2); ctx.fill(); }
    const p = this.player.obj.position;
    ctx.save(); ctx.translate(X(p.x), Z(p.z)); ctx.rotate(-this.player.heading + Math.PI);
    ctx.fillStyle = '#2ee6a6'; ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(5, 6); ctx.lineTo(-5, 6); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);
    this.ro.disconnect();
    this.scene.traverse((o) => { o.geometry?.dispose(); if (o.material) [].concat(o.material).forEach((m) => { m.map?.dispose?.(); m.dispose(); }); });
    this.renderer.dispose();
    this.renderer.forceContextLoss?.();
    this.host.innerHTML = '';
  }
}
