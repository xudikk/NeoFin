// Ko'rgazma ekrani: tepada 3D maket, pastda bitta qisqa gap, "Batafsil" ichida qolgani.
// Slaydlar: 0 — muqova, 1..n — bob qadamlari, n+1 — xulosa.
import { chapterById, CHAPTERS } from './chapters.js';
import { esc, fmtMoney, renderPayload } from '../util.js';
import { icon } from '../icons.js';
import { store } from '../state.js';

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
  /** @param {{embed?:boolean, variants?:string[], start?:number, onSlide?:Function}} opts */
  constructor(host, chapterId, opts = {}) {
    this.host = host; this.opts = opts; this.i = opts.start || 0; this.auto = false; this.more = false;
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
    const v = this.opts.variants || [];
    this.host.innerHTML = `
      <section class="player ${this.opts.embed ? 'embed' : ''}" tabindex="-1">
        <div class="pl-stage"><div class="pl-3d"></div><div class="pl-wait">Maket yig'ilmoqda…</div><div class="pl-over" hidden></div>
          ${v.length > 1 ? `<div class="pl-variants">${v.map((id) => `<button data-v="${id}">${esc(chapterById(id).title)}</button>`).join('')}</div>` : ''}
          <aside class="pl-more" hidden aria-label="Batafsil"></aside>
        </div>
        <div class="pl-dots" role="group" aria-label="Qadamlar"></div>
        <div class="pl-band">
          <div class="pl-text" aria-live="polite"></div>
          <div class="pl-ctrl">
            <button class="b-more">${icon('info')}<span>Batafsil</span></button>
            <span class="pl-tools">
              <button class="ib b-again" title="Qayta ko'rsatish (R)" aria-label="Qayta ko'rsatish">${icon('again')}</button>
              <button class="ib b-auto" title="O'zi davom etsin (Space)" aria-label="O'zi davom etsin" aria-pressed="false">${icon('play')}</button>
              <button class="ib b-full" title="To'liq ekran (F)" aria-label="To'liq ekran" aria-pressed="false">${icon('full')}</button>
            </span>
            <span class="pl-nav">
              <button class="ib big b-prev" aria-label="Oldingi qadam">${icon('left')}</button>
              <button class="primary big b-next"><span>Keyingi</span>${icon('right')}</button>
            </span>
          </div>
        </div>
      </section>`;
    const $ = (s) => this.host.querySelector(s);
    this.el = { root: $('.player'), d3: $('.pl-3d'), wait: $('.pl-wait'), over: $('.pl-over'), more: $('.pl-more'), dots: $('.pl-dots'), text: $('.pl-text'),
      bMore: $('.b-more'), again: $('.b-again'), auto: $('.b-auto'), full: $('.b-full'), prev: $('.b-prev'), next: $('.b-next') };
    this.el.next.onclick = () => { this.setAuto(false); this.next(); };
    this.el.prev.onclick = () => { this.setAuto(false); this.go(this.i - 1); };
    this.el.again.onclick = () => this.go(this.i);
    this.el.auto.onclick = () => this.toggleAuto();
    this.el.full.onclick = () => this.toggleFull();
    this.el.bMore.onclick = () => { this.more = !this.more; this.renderMore(); };
    this.host.querySelectorAll('[data-v]').forEach((b) => { b.onclick = () => { this.setAuto(false); this.ch = chapterById(b.dataset.v); this.stage?.load(this.ch); this.renderDots(); this.go(0); }; });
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
      if (this.opts.embed) this.stage.controls.enableZoom = false; // sahifani aylantirishga xalaqit bermasin
      this.stage.load(this.ch);
      this.el.wait.hidden = true;
      if (import.meta.env.DEV) window.__stage = this.stage;
      this.go(this.i);
    } catch (e) {
      console.error(e);
      this.el.wait.textContent = "Bu qurilmada 3D ochilmadi. Qadamlarni matnda o'qishingiz mumkin.";
    }
  }

  next() {
    if (this.i < this.count - 1) this.go(this.i + 1);
    else if (this.opts.embed) this.go(0);
    else { const c = CHAPTERS[CHAPTERS.indexOf(this.ch) + 1]; location.hash = c ? `#/bekat/${c.id}` : '#/'; }
  }

  go(i) {
    this.i = i = Math.max(0, Math.min(this.count - 1, i));
    clearTimeout(this.timer); clearTimeout(this.tick);
    this.el.over.hidden = true; this.el.over.innerHTML = '';
    this.el.dots.querySelectorAll('button').forEach((b, k) => { b.classList.toggle('was', k < i); b.classList.toggle('now', k === i); b.setAttribute('aria-current', k === i ? 'step' : 'false'); });
    this.host.querySelectorAll('[data-v]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === this.ch.id)));
    this.el.prev.disabled = i === 0;
    this.el.again.disabled = !this.step || this.step.t === 'ask';
    const last = i === this.count - 1, c = CHAPTERS[CHAPTERS.indexOf(this.ch) + 1];
    this.el.next.firstElementChild.textContent = i === 0 ? 'Boshlash' : !last ? 'Keyingi' : this.opts.embed ? 'Boshidan' : c ? 'Keyingi bekat' : "Yo'l xaritasi";
    if (i === 0) this.cover(); else if (last) this.end(); else this.showStep(this.step);
    this.renderMore();
    this.opts.onSlide?.(i);
  }

  text(kind, route, h, p) {
    const [ic, name] = KIND[kind] || [];
    this.el.text.innerHTML = `
      ${kind ? `<div class="pl-kind k-${kind}">${icon(ic)}<b>${name}</b>${route.map((r) => `<span>${r.map(esc).join(` ${icon('right')} `)}</span>`).join('<em>va</em>')}</div>` : ''}
      <h2>${h}</h2>${p ? `<p>${p}</p>` : ''}`;
  }

  cover() {
    const n = CHAPTERS.indexOf(this.ch) + 1;
    this.el.text.innerHTML = `<div class="pl-kind"><b>${n}-bekat</b><span>${esc(this.ch.part)}</span></div><h2>${esc(this.ch.title)}</h2><p>${esc(this.ch.intro)}</p>`;
    this.stage?.overview();
    this.wait(this.ch.intro);
  }

  showStep(s) {
    const mv = movesOf(s), kinds = mv.map((m) => m.kind);
    const kind = mv.length ? (kinds.includes('money') ? 'money' : kinds.includes('no') ? 'no' : 'msg') : s.t;
    this.text(kind, routeText(this.ch, s), esc(s.h), s.say ? esc(s.say) : '');
    const seq = this.seq = (this.seq || 0) + 1;
    const done = () => { if (seq === this.seq && !this.dead) this.wait(s.say); };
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
    this.text('ask', [], esc(s.q), '');
    this.over(`<div class="ov ask">${s.opts.map((o, k) => `<button data-k="${k}">${esc(o)}</button>`).join('')}<p hidden></p></div>`);
    const box = this.el.over, p = box.querySelector('p');
    box.querySelectorAll('button').forEach((b) => {
      b.onclick = () => {
        const ok = +b.dataset.k === s.a;
        box.querySelectorAll('button').forEach((x) => { x.disabled = true; if (+x.dataset.k === s.a) x.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        p.hidden = false; p.innerHTML = `<b>${ok ? "To'g'ri." : "Unchalik emas."}</b> ${esc(s.why)}`;
        this.wait(s.why);
      };
    });
  }

  end() {
    this.el.text.innerHTML = `<div class="pl-kind"><b>Xulosa</b></div><h2>${esc(this.ch.title)}</h2>${this.opts.embed ? '' : `<p><a href="#/dars/${this.ch.lesson}/0">Shu mavzuni darslikda batafsil o'qish</a></p>`}`;
    this.stage?.overview();
    this.over(`<ol class="ov sum">${this.ch.sum.map((x, k) => `<li style="animation-delay:${0.2 + k * 0.4}s">${esc(x)}</li>`).join('')}</ol>`);
    store.see(this.ch.id);
    this.setAuto(false);
  }

  over(html) { this.el.over.innerHTML = html; this.el.over.hidden = false; }

  renderMore() {
    const s = this.step, has = !!(s && (s.more || s.term || s.tech));
    this.el.bMore.disabled = !has;
    const open = has && this.more;
    this.el.bMore.setAttribute('aria-expanded', String(open));
    this.el.more.hidden = !open;
    this.el.root.classList.toggle('with-more', open);
    if (!open) return;
    this.el.more.innerHTML = `<button class="ib x" aria-label="Yopish">${icon('no')}</button>
      ${s.more ? `<p>${s.more}</p>` : ''}
      ${s.term ? `<dl><dt>${esc(s.term[0])}</dt><dd>${esc(s.term[1])}</dd></dl>` : ''}
      ${s.tech ? `<details><summary>Dasturchilar uchun</summary><pre>${renderPayload(s.tech)}</pre></details>` : ''}`;
    this.el.more.querySelector('.x').onclick = () => { this.more = false; this.renderMore(); this.el.bMore.focus(); };
  }

  // ---- avtomatik namoyish: harakat tugagach, gapni o'qishga vaqt beriladi
  wait(txt = '') {
    clearTimeout(this.timer);
    this.ready = true; this.lastText = txt;
    if (!this.auto) return;
    const extra = this.step?.t === 'split' || this.step?.t === 'think' ? 2500 : 0;
    this.timer = setTimeout(() => this.next(), 2200 + txt.length * 45 + extra);
  }
  setAuto(on) {
    this.auto = on;
    this.el.auto.innerHTML = icon(on ? 'pause' : 'play'); this.el.auto.setAttribute('aria-pressed', String(on));
    if (!on) clearTimeout(this.timer);
  }
  toggleAuto() {
    if (this.auto) { this.setAuto(false); return; }
    this.setAuto(true);
    if (this.i === this.count - 1) this.go(0); else if (this.step?.t !== 'ask') this.next();
  }

  toggleFull() {
    if (document.fullscreenElement) document.exitFullscreen();
    else this.el.root.requestFullscreen?.().then(() => this.el.root.focus()).catch(() => {});
  }

  key(e) {
    if (document.querySelector('.modal-back') || e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.('input, select, textarea')) return;
    if (this.opts.embed && document.fullscreenElement !== this.el.root) return;
    const onButton = e.target.matches?.('button, a, summary');
    const act = { ArrowRight: () => this.el.next.click(), PageDown: () => this.el.next.click(), ArrowLeft: () => this.el.prev.click(), PageUp: () => this.el.prev.click(),
      f: () => this.toggleFull(), r: () => this.el.again.click(), b: () => this.el.bMore.click(), ' ': onButton ? null : () => this.toggleAuto() }[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (act) { e.preventDefault(); act(); }
  }

  dispose() {
    this.dead = true; clearTimeout(this.timer);
    window.removeEventListener('keydown', this.onKey);
    document.removeEventListener('fullscreenchange', this.onFull);
    if (document.fullscreenElement === this.el.root) document.exitFullscreen();
    this.stage?.dispose();
  }
}
