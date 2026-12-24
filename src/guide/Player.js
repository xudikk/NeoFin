// Ko'rgazma ekrani: chapda 3D maket, o'ngda doim ochiq izoh (panel.js).
// Slaydlar: 0 — muqova, 1..n — bob qadamlari, n+1 — xulosa.
import { chapterById, CHAPTERS } from './chapters.js';
import { esc, fmtMoney } from '../util.js';
import { shell, fill, askHtml, fillAsk, paintAsk } from '../panel.js';
import { icon } from '../icons.js';
import { store } from '../state.js';
import { OVOZ } from './ovoz.js';
import { VOICES, speak, stop } from './speech.js';

const KIND = { msg: ['mail', 'Xabar'], money: ['cash', 'Pul'], no: ['no', 'Rad javobi'], think: ['check', 'Tekshiruv'], look: ['eye', "Ko'ramiz"], split: ['pie', 'Taqsimot'], ask: ['ask', 'Savol'] };
const movesOf = (s) => (s.t === 'move' ? [s] : s.t === 'flow' ? s.moves : []);

/** Yuk o'tgan yo'l: "Ali → Ilova → Bank A". Uzuq yo'llar vergul bilan ajratiladi. */
export function routeText(ch, s) {
  const name = (id) => ch.nodes.find((n) => n.id === id).label;
  const out = [];
  let last = null;
  for (const m of movesOf(s)) {
    if (last === m.from) out[out.length - 1].push(name(m.to)); else out.push([name(m.from), name(m.to)]);
    last = m.to;
  }
  return out;
}

export class Player {
  /** @param {{start?:number, onSlide?:Function}} opts */
  constructor(host, chapterId, opts = {}) {
    this.host = host; this.opts = opts; this.i = opts.start || 0; this.auto = false;
    this.ch = chapterById(chapterId);
    this.build();
    this.onKey = (e) => this.key(e);
    window.addEventListener('keydown', this.onKey);
    this.onFull = () => this.el.full.setAttribute('aria-pressed', String(document.fullscreenElement === this.el.root));
    document.addEventListener('fullscreenchange', this.onFull);
    this.go(Math.min(this.i, this.count - 1));
    this.start3d();
  }

  get count() { return this.ch.steps.length + 2; }
  get step() { return this.ch.steps[this.i - 1]; }

  build() {
    this.host.innerHTML = shell(`<div class="pl-3d"></div><div class="pl-wait">Maket yig'ilmoqda…</div><div class="pl-over" hidden></div>`, `
      <button class="ib b-again" title="Qayta ko'rsatish (R)" aria-label="Qayta ko'rsatish">${icon('again')}<span>Qayta</span></button>
      <button class="ib b-auto" title="O'zi davom etsin (Space)" aria-label="O'zi davom etsin" aria-pressed="false">${icon('play')}<span>O'zi yursin</span></button>
      <button class="ib b-full" title="To'liq ekran (F)" aria-label="To'liq ekran" aria-pressed="false">${icon('full')}<span>Katta</span></button>`);
    this.host.querySelector('.pl-ctrl').insertAdjacentHTML('afterbegin', `<div class="pl-voice"><button class="ib b-voice"></button>
      <select class="s-voice" aria-label="Kim o'qisin">${VOICES.map(([id, n]) => `<option value="${id}">${n}</option>`).join('')}</select>
      <small role="status" hidden>Ovoz uchun Edge'da oching</small></div>`);
    const $ = (s) => this.host.querySelector(s);
    this.el = { root: $('.player'), d3: $('.pl-3d'), wait: $('.pl-wait'), over: $('.pl-over'), dots: $('.pl-dots'), px: $('.px'),
      again: $('.b-again'), auto: $('.b-auto'), full: $('.b-full'), prev: $('.b-prev'), next: $('.b-next'),
      voice: $('.b-voice'), who: $('.s-voice'), noVoice: $('.pl-voice small') };
    this.el.next.onclick = () => { this.setAuto(false); this.next(); };
    this.el.prev.onclick = () => { this.setAuto(false); this.go(this.i - 1); };
    this.el.again.onclick = () => this.go(this.i);
    this.el.auto.onclick = () => this.toggleAuto();
    this.el.full.onclick = () => this.toggleFull();
    this.el.voice.onclick = () => { store.setSetting('voice', !store.get().settings.voice); this.paintVoice(); this.say(); };
    this.el.who.value = store.get().settings.speaker;
    this.el.who.onchange = () => { store.setSetting('speaker', this.el.who.value); this.el.who.blur(); this.say(); };
    this.paintVoice();
    this.renderDots();
  }

  renderDots() {
    this.el.dots.innerHTML = Array.from({ length: this.count }, (_, k) => {
      const n = k === 0 ? 'Boshlanish' : k === this.count - 1 ? 'Xulosa' : this.ch.steps[k - 1].h;
      return `<button data-k="${k}" aria-label="${k + 1}. ${esc(n)}" title="${esc(n)}"><i></i></button>`;
    }).join('');
    this.el.dots.querySelectorAll('button').forEach((b) => { b.onclick = () => { this.setAuto(false); this.go(+b.dataset.k); }; });
  }

  async start3d() {
    try {
      const { Stage } = await import('./Stage.js');
      if (this.dead) return;
      this.stage = new Stage(this.el.d3, { quality: store.get().settings.quality });
      this.stage.load(this.ch);
      this.el.wait.hidden = true;
      if (import.meta.env.DEV) window.__stage = this.stage;
      this.go(this.i, true);
    } catch (e) {
      console.error(e);
      this.el.wait.textContent = "Bu qurilmada 3D ochilmadi. Qadamlarni matnda o'qishingiz mumkin.";
    }
  }

  next() {
    if (this.i < this.count - 1) this.go(this.i + 1);
    else { const c = CHAPTERS[CHAPTERS.indexOf(this.ch) + 1]; location.hash = c ? `#/bekat/${c.id}` : '#/'; }
  }

  /** sameVoice — slayd qayta chiziladi, lekin boshlangan gap uzilmaydi (3D yuklanganda) */
  go(i, sameVoice = false) {
    this.i = i = Math.max(0, Math.min(this.count - 1, i));
    clearTimeout(this.timer); clearTimeout(this.tick);
    this.ready = false; if (!sameVoice) this.say();
    this.el.over.hidden = true; this.el.over.innerHTML = '';
    this.el.dots.querySelectorAll('button').forEach((b, k) => { b.classList.toggle('was', k < i); b.classList.toggle('now', k === i); b.setAttribute('aria-current', k === i ? 'step' : 'false'); });
    this.el.prev.disabled = i === 0;
    this.el.again.disabled = !this.step || this.step.t === 'ask';
    const last = i === this.count - 1, c = CHAPTERS[CHAPTERS.indexOf(this.ch) + 1];
    this.el.next.firstElementChild.textContent = i === 0 ? 'Boshlash' : !last ? 'Keyingi' : c ? 'Keyingi bekat' : "Yo'l xaritasi";
    if (i === 0) this.cover(); else if (last) this.end(); else this.showStep(this.step);
    this.opts.onSlide?.(i);
  }

  kind(kind, route) {
    const [ic, name] = KIND[kind];
    return `<span class="k k-${kind}">${icon(ic)}<b>${name}</b></span>${route.map((r) => `<span>${r.map(esc).join(` ${icon('right')} `)}</span>`).join('<em>va</em>')}`;
  }

  cover() {
    const n = CHAPTERS.indexOf(this.ch) + 1;
    fill(this.el.px, { top: `<b>${n}-bekat</b><span>${esc(this.ch.part)}</span>`, h: this.ch.title, lead: this.ch.intro, label: 'Kimlar qatnashadi',
      items: this.ch.nodes.map((x) => [x.label, x.sub ? esc(x.sub) : '']) });
    this.stage?.overview();
    this.wait(this.ch.intro);
  }

  showStep(s) {
    const mv = movesOf(s), kinds = mv.map((m) => m.kind);
    const kind = mv.length ? (kinds.includes('money') ? 'money' : kinds.includes('no') ? 'no' : 'msg') : s.t;
    if (s.t !== 'ask') fill(this.el.px, { top: `${this.kind(kind, routeText(this.ch, s))}<span class="cnt">${this.i} / ${this.ch.steps.length}</span>`, h: s.h, lead: s.say, paras: s.izoh, term: s.term, tech: s.tech });
    const seq = this.seq = (this.seq || 0) + 1;
    const done = () => { if (seq === this.seq && !this.dead) this.wait(s.say + s.izoh.join(' ')); };
    if (this.stage) this.stage.show(this.i - 1, s.t === 'ask' ? null : done);
    else if (s.t !== 'ask') done();
    if (s.t === 'think') this.checks(s);
    if (s.t === 'split') this.split(s);
    if (s.t === 'ask') this.ask(s);
  }

  checks(s) {
    this.over(`<ul class="ov checks">${s.checks.map((c, k) => { const bad = c[0] === '!'; return `<li class="${bad ? 'bad' : ''}" style="animation-delay:${0.5 + k * 0.55}s">${icon(bad ? 'no' : 'check')}${esc(bad ? c.slice(1) : c)}</li>`; }).join('')}</ul>`);
  }

  split(s) {
    const unit = s.unit || this.ch.cur;
    this.over(`<div class="ov split">
      <div class="note" role="img" aria-label="${esc(s.h)}">${s.parts.map((p) => `<i style="flex-grow:${p.n / s.sum};--c:${p.c}"></i>`).join('')}</div>
      <ul>${s.parts.map((p, k) => `<li style="--c:${p.c};animation-delay:${0.35 + k * 0.25}s"><i></i><span>${esc(p.who)}${p.why ? `<small>${esc(p.why)}</small>` : ''}</span><b>${fmtMoney(p.n, unit)}</b></li>`).join('')}</ul></div>`);
  }

  ask(s) {
    this.over(askHtml('Savol', s.q, s.opts.map((o, k) => [k, o])));
    fillAsk(this.el.px, 'Savol');
    this.el.over.querySelectorAll('button').forEach((b) => {
      b.onclick = () => {
        const k = +b.dataset.k;
        this.hush();
        paintAsk(this.el.over, k, s.a);
        fillAsk(this.el.px, 'Savol', { ok: k === s.a, right: s.opts[s.a], why: s.why });
        this.wait(s.why);
      };
    });
  }

  end() {
    fill(this.el.px, { top: '<b>Xulosa</b>', h: this.ch.title, lead: "Maket ustida eng muhim uchta fikr yozilgan. Shularni eslab qolsangiz, bekatni tushundingiz.", foot: `<p><a class="btn" href="#/dars/${this.ch.lesson}/0">Shu mavzuni darslikda davom ettirish</a></p>` });
    this.stage?.overview();
    this.over(`<ol class="ov sum">${this.ch.sum.map((x, k) => `<li style="animation-delay:${0.2 + k * 0.4}s">${esc(x)}</li>`).join('')}</ol>`);
    store.see(this.ch.id);
    this.setAuto(false);
  }

  over(html) { this.el.over.innerHTML = html; this.el.over.hidden = false; }

  // ---- ovoz: har slaydda ovoz.js dagi o'z bo'lagi o'qiladi
  // talk: 'none' — ovoz yo'q, 'on' — o'qiyapti, 'done' — oxirigacha o'qidi, 'cut' — yarmida to'xtatildi
  say() {
    this.hush();
    const { voice, speaker } = store.get().settings, text = OVOZ[this.ch.id]?.[this.i];
    if (voice && text) {
      this.talk = 'on';
      speak(text, speaker, (r) => {
        this.talk = r === 'ok' ? 'done' : 'none';
        if (r !== 'jim') { this.missing = r === 'yoq'; this.paintVoice(); }
        if (this.ready) this.wait(this.lastText);
      });
    } else if (this.ready) this.wait(this.lastText);
  }
  hush() { stop(); this.talk = 'none'; }
  paintVoice() {
    const on = store.get().settings.voice;
    this.el.voice.innerHTML = `${icon(on ? 'sound' : 'mute')}<span>Ovoz</span>`;
    this.el.voice.title = on ? "Ovozni o'chirish" : 'Ovozni yoqish';
    this.el.voice.setAttribute('aria-label', 'Ovoz'); this.el.voice.setAttribute('aria-pressed', String(on));
    this.el.who.hidden = !on || !!this.missing; this.el.noVoice.hidden = !on || !this.missing;
  }

  // ---- avtomatik namoyish: harakat ham, ovoz ham tugashi kutiladi; ovoz bo'lmasa, gapni o'qishga vaqt beriladi
  wait(txt = '') {
    clearTimeout(this.timer);
    this.ready = true; this.lastText = txt;
    if (!this.auto || this.talk === 'on') return;
    if (this.talk === 'done') { this.timer = setTimeout(() => this.next(), 900); return; }
    const extra = this.step?.t === 'split' || this.step?.t === 'think' ? 2500 : 0;
    this.timer = setTimeout(() => this.next(), 2200 + txt.replace(/<[^>]+>/g, '').length * 42 + extra);
  }
  setAuto(on) {
    this.auto = on;
    this.el.auto.innerHTML = `${icon(on ? 'pause' : 'play')}<span>${on ? "To'xtatish" : "O'zi yursin"}</span>`; this.el.auto.setAttribute('aria-pressed', String(on));
    if (!on) clearTimeout(this.timer);
  }
  toggleAuto() {
    if (this.auto) { this.setAuto(false); if (this.talk === 'on') { this.hush(); this.talk = 'cut'; } return; }
    this.setAuto(true);
    if (this.i === this.count - 1) this.go(0);
    else if (this.talk === 'on') return; // boshlangan gap tugasin, keyin o'zi davom etadi
    else if (this.talk === 'cut') this.go(this.i); else if (this.step?.t !== 'ask') this.next();
  }

  toggleFull() {
    if (document.fullscreenElement) document.exitFullscreen();
    else this.el.root.requestFullscreen?.().then(() => this.el.root.focus()).catch(() => {});
  }

  key(e) {
    if (document.querySelector('.modal-back') || e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.('input, select, textarea')) return;
    const onButton = e.target.matches?.('button, a, summary');
    const act = { ArrowRight: () => this.el.next.click(), PageDown: () => this.el.next.click(), ArrowLeft: () => this.el.prev.click(), PageUp: () => this.el.prev.click(),
      f: () => this.toggleFull(), r: () => this.el.again.click(), ' ': onButton ? null : () => this.toggleAuto() }[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (act) { e.preventDefault(); act(); }
  }

  dispose() {
    this.dead = true; clearTimeout(this.timer); stop();
    window.removeEventListener('keydown', this.onKey);
    document.removeEventListener('fullscreenchange', this.onFull);
    if (document.fullscreenElement === this.el.root) document.exitFullscreen();
    this.stage?.dispose();
  }
}
