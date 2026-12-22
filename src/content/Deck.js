// Dars ekrani: slaydlar ketma-ketligi. Tepada rasm yoki harakat, pastda bitta gap, qolgani "Batafsil" ichida.
// Slaydlar tartibi: lesson.cards → savollar (har biri alohida) → natija. Slayd turlari: cards.js.
import { WIDGETS } from '../widgets/index.js';
import { chapterById } from '../guide/chapters.js';
import { esc, fmtMoney } from '../util.js';
import { icon } from '../icons.js';
import { store } from '../state.js';

const PASS = 0.8;
const pic = (x, cls = '') => (x[0] === '=' ? `<span class="glyph ${cls}">${esc(x.slice(1))}</span>` : `<img class="${cls}" src="/img/${x}.webp" alt="" width="384" height="384">`);

const PLASTIC = [
  ['chip', 'Chip', "Kichik kompyuter. Har bir to'lovga yangi imzo yaratadi, shuning uchun nusxalash qiyin."],
  ['nfc', 'Tekkizib to\'lash', "NFC: kartani yaqinlashtirasiz. Himoyasi chip bilan bir xil."],
  ['num', 'Karta raqami', '16 ta raqam. Boshidagi 6–8 tasi qaysi bank ekanini aytadi.'],
  ['date', 'Muddati', "Oy va yil. O'tib ketsa, to'lov rad etiladi (54 kodi)."],
  ['mag', 'Magnit tasma', "Eski usul. Ma'lumoti o'zgarmaydi, shuning uchun oson nusxalanadi."],
  ['cvv', 'CVV', "Faqat internet to'lovlari uchun. Hech kimga aytmang, hech kim uni saqlamasligi kerak."],
];

const KW = /\b(SELECT|FROM|WHERE|UPDATE|INSERT|INTO|VALUES|CREATE|TABLE|ALTER|ADD|CONSTRAINT|CHECK|REFERENCES|PRIMARY|KEY|NOT|NULL|DEFAULT|UNIQUE|IN|ORDER|BY|FOR|async|await|def|return|if|raise|const|let|from|import|function|POST|GET)\b/g;
const paint = (line) => esc(line).replace(/(^|\s)(#\s.*|\/\/\s.*)$/, '$1<span class="c">$2</span>').replace(KW, '<span class="k">$1</span>') || ' ';

export class Deck {
  /** @param {{start?: number|string, next?: object, onSlide?: Function}} opts — start: slayd raqami yoki laboratoriya nomi */
  constructor(host, lesson, opts = {}) {
    this.host = host; this.l = lesson; this.opts = opts; this.more = false;
    this.quiz = lesson.quiz.map((q) => ({ ...q, order: q.opts.map((_, i) => i).sort(() => Math.random() - 0.5), pick: null }));
    this.slides = [...lesson.cards, ...this.quiz.map((q) => ({ v: 'quiz', q })), { v: 'result' }];
    const byName = lesson.cards.findIndex((c) => c.name === opts.start);
    this.build();
    this.onKey = (e) => this.key(e); window.addEventListener('keydown', this.onKey);
    this.go(byName >= 0 ? byName : +opts.start || 0);
  }

  build() {
    this.host.innerHTML = `
      <section class="player deck">
        <div class="pl-stage"><div class="dk"></div><aside class="pl-more" hidden aria-label="Batafsil"></aside></div>
        <div class="pl-dots" role="group" aria-label="Slaydlar">${this.slides.map((s, k) => `<button data-k="${k}" class="${s.v === 'quiz' ? 'q' : ''}" aria-label="${k + 1}-slayd"><i></i></button>`).join('')}</div>
        <div class="pl-band"><div class="pl-text" aria-live="polite"></div>
          <div class="pl-ctrl"><button class="b-more">${icon('info')}<span>Batafsil</span></button><span class="pl-tools"><a class="btn" href="#/darslik">Darslar</a></span>
            <span class="pl-nav"><button class="ib big b-prev" aria-label="Oldingi">${icon('left')}</button><button class="primary big b-next"><span></span>${icon('right')}</button></span></div></div>
      </section>`;
    const $ = (s) => this.host.querySelector(s);
    this.el = { root: $('.player'), dk: $('.dk'), more: $('.pl-more'), text: $('.pl-text'), bMore: $('.b-more'), prev: $('.b-prev'), next: $('.b-next') };
    this.dots = [...this.host.querySelectorAll('.pl-dots button')];
    this.dots.forEach((b) => { b.onclick = () => this.go(+b.dataset.k); });
    this.el.prev.onclick = () => this.go(this.i - 1);
    this.el.next.onclick = () => this.next();
    this.el.bMore.onclick = () => { this.more = !this.more; this.renderMore(); };
  }

  next() {
    if (this.stepIn?.()) return; // slayd ichida yana bosqich bor (kod izohlari)
    if (this.i < this.slides.length - 1) { this.go(this.i + 1); return; }
    location.hash = this.opts.next ? `#/dars/${this.opts.next.id}/0` : '#/darslik';
  }

  go(i) {
    this.clean();
    this.i = i = Math.max(0, Math.min(this.slides.length - 1, i));
    const s = this.s = this.slides[i], last = i === this.slides.length - 1;
    this.dots.forEach((b, k) => { b.classList.toggle('was', k < i); b.classList.toggle('now', k === i); b.setAttribute('aria-current', k === i ? 'step' : 'false'); });
    this.el.prev.disabled = i === 0;
    this.el.next.firstElementChild.textContent = !last ? 'Keyingi' : this.opts.next ? 'Keyingi dars' : 'Darslar';
    this.detail = s.more || '';
    this.el.dk.className = `dk v-${s.v}`; this.el.dk.innerHTML = ''; this.el.dk.scrollTop = 0;
    this.text(s);
    this[`v_${s.v}`](s, this.el.dk);
    this.renderMore();
    this.opts.onSlide?.(i);
  }

  text(s) {
    const tag = s.v === 'quiz' ? `<b>Savol ${this.quiz.indexOf(s.q) + 1} / ${this.quiz.length}</b>` : `${s.dev ? '<b class="devtag">Dasturchi uchun</b>' : ''}<span>${esc(this.l.title)}</span>`;
    const h = s.v === 'quiz' ? s.q.q : s.h;
    this.el.text.innerHTML = `<div class="pl-kind">${tag}</div><h2>${esc(h || '')}</h2>${s.say ? `<p>${esc(s.say)}</p>` : ''}`;
  }

  renderMore() {
    const open = !!this.detail && this.more;
    this.el.bMore.disabled = !this.detail; this.el.bMore.setAttribute('aria-expanded', String(open));
    this.el.more.hidden = !open; this.el.root.classList.toggle('with-more', open);
    if (!open) return;
    this.el.more.innerHTML = `<button class="ib x" aria-label="Yopish">${icon('no')}</button><p>${this.detail}</p>`;
    this.el.more.querySelector('.x').onclick = () => { this.more = false; this.renderMore(); this.el.bMore.focus(); };
  }

  // ------------------------------------------------------------------ slayd turlari
  v_big(s, d) { d.innerHTML = pic(s.img); }

  /** Tugmalar guruhi va ostidagi bitta izoh: bosilgani ko'rsatiladi */
  picker(d, html, items) {
    d.innerHTML = `${html}<div class="say" aria-live="polite"></div>`;
    const bs = [...d.querySelectorAll('[data-t]')], out = d.querySelector('.say');
    const sel = (k) => {
      bs.forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.t === k)));
      bs.filter((b) => +b.dataset.t === k).forEach((b) => b.classList.add('seen'));
      out.innerHTML = `<b>${esc(items[k][0])}</b> ${items[k][1]}`;
    };
    bs.forEach((b) => { b.onclick = () => sel(+b.dataset.t); });
    sel(0);
  }
  v_tiles(s, d) {
    this.picker(d, `<div class="tiles n${s.items.length}">${s.items.map(([im, t, , m], k) => `<button data-t="${k}" class="${m || ''}">${m ? `<i>${icon(m === 'ok' ? 'check' : 'no')}</i>` : ''}${pic(im)}<b>${esc(t)}</b></button>`).join('')}</div>`, s.items.map((x) => [x[1], x[2]]));
  }
  v_parts(s, d) {
    this.picker(d, `<div class="parts">${s.items.map(([x, t], k) => `<button data-t="${k}" style="--h:${[212, 265, 152, 28][k % 4]}"><code>${esc(x)}</code><b>${esc(t)}</b></button>`).join('')}</div>`, s.items.map((x) => [x[1], x[2]]));
  }
  v_plastic(s, d) {
    const b = (id, inner) => `<button data-t="${PLASTIC.findIndex((x) => x[0] === id)}" class="p-${id}" aria-label="${esc(PLASTIC.find((x) => x[0] === id)[1])}">${inner}</button>`;
    this.picker(d, `<div class="plastics">
      <div class="plastic"><span class="p-bank">Bank A</span>${b('chip', '<i></i>')}${b('nfc', '<svg viewBox="0 0 24 24"><path d="M6 8a8 8 0 0 1 0 8M10 6a12 12 0 0 1 0 12M14 4a16 16 0 0 1 0 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>')}${b('num', '8600 4954 1234 5679')}${b('date', '09/29')}<span class="p-name">ALI ALIYEV</span></div>
      <div class="plastic back">${b('mag', '')}<span class="p-sign"></span>${b('cvv', '123')}</div></div>`, PLASTIC.map((x) => [x[1], x[2]]));
  }

  v_vs(s, d) {
    const col = ([im, t, li]) => `<div>${pic(im)}<h3>${esc(t)}</h3><ul>${li.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
    d.innerHTML = `<div class="vs">${col(s.a)}${col(s.b)}</div>`;
  }

  v_path(s, d) {
    d.innerHTML = `<div class="way n${s.nodes.length}">${s.nodes.map(([im, t, x], k) => `<div class="stop" style="animation-delay:${s.cargo ? 0 : k * 0.45}s">${pic(im)}<b>${esc(t)}</b>${x ? `<span>${esc(x)}</span>` : ''}</div>`).join(`<div class="arrow">${icon('right')}</div>`)}${s.cargo ? `<img class="mover" src="/img/${s.cargo === 'money' ? 'cash' : 'letter'}.webp" alt="">` : ''}</div>`;
    if (!s.cargo) return;
    const way = d.firstChild, mover = way.querySelector('.mover'), stops = [...way.querySelectorAll('.stop')];
    const run = () => {
      this.anim?.cancel();
      const R = way.getBoundingClientRect(), n = stops.length;
      const at = stops.map((x) => { const r = x.firstElementChild.getBoundingClientRect(); return [r.left - R.left + r.width / 2, r.top - R.top + r.height / 2]; });
      // har bekatda biroz to'xtaydi, keyin navbatdagisiga yuradi
      const kf = at.flatMap(([x, y], k) => [0, 0.45].map((w) => ({ transform: `translate(${x}px,${y}px) translate(-50%,-50%)`, offset: Math.min(1, (k + w) / (n - 0.55)), easing: w ? 'ease-in-out' : 'linear' })));
      kf[kf.length - 1].offset = 1;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) { mover.style.transform = kf.at(-1).transform; return; }
      this.anim = mover.animate(kf, { duration: n * 1500, iterations: Infinity });
    };
    this.ro = new ResizeObserver(run); this.ro.observe(way);
  }

  v_share(s, d) {
    const sum = s.items.reduce((a, x) => a + x[1], 0);
    d.innerHTML = `<div class="ov split"><div class="note">${s.items.map((x) => `<i style="flex-grow:${x[1] / sum};--c:${x[2]}"></i>`).join('')}</div><ul>${s.items.map((x) => `<li style="--c:${x[2]}"><i></i><span>${esc(x[0])}</span><b>${fmtMoney(x[1], s.unit)}</b></li>`).join('')}</ul></div>`;
  }

  v_code(s, d) {
    d.innerHTML = `<pre tabindex="0">${s.src.split('\n').map((l) => `<span class="ln">${paint(l)}</span>`).join('')}</pre><div class="cn"><div class="cnb">${s.notes.map((_, k) => `<button data-n="${k}" aria-label="${k + 1}-izoh">${k + 1}</button>`).join('')}</div><p aria-live="polite"></p></div>`;
    const lines = [...d.querySelectorAll('.ln')], bs = [...d.querySelectorAll('[data-n]')], pre = d.firstChild;
    let cur = 0;
    const sel = (k) => {
      cur = k; const [a, b, t] = s.notes[k];
      lines.forEach((l, i) => l.classList.toggle('on', i + 1 >= a && i + 1 <= b));
      bs.forEach((x, i) => x.setAttribute('aria-pressed', String(i === k)));
      d.querySelector('.cn p').innerHTML = t;
      pre.scrollTop = Math.max(0, lines[a - 1].offsetTop - pre.clientHeight / 3);
    };
    bs.forEach((b) => { b.onclick = () => sel(+b.dataset.n); });
    this.stepIn = () => { if (cur >= s.notes.length - 1) return false; sel(cur + 1); return true; };
    sel(0);
  }

  v_lab(s, d) {
    WIDGETS[s.name](d);
    // vidjetning uzun izohi ekranda emas, "Batafsil" ichida turadi
    const sub = d.querySelector('.widget-sub');
    d.querySelector('.widget-title')?.remove(); sub?.remove();
    if (!s.more && sub) this.detail = sub.innerHTML;
  }

  v_show(s, d) {
    d.innerHTML = `<div class="sh3"></div><div class="shb">${s.ids.map((id, k) => `<a class="btn ${k ? '' : 'primary'} big" href="#/bekat/${id}/0">${icon('play')}${k ? esc(chapterById(id).title) : "Qadam-baqadam ko'rish"}</a>`).join('')}</div>`;
    const my = this.token = {};
    import('../guide/Stage.js').then(({ Stage, movesOf }) => {
      if (this.token !== my) return;
      const st = this.stage = new Stage(d.firstChild, { quality: store.get().settings.quality, interactive: false });
      const ch = chapterById(s.ids[0]); st.load(ch);
      if (import.meta.env.DEV) window.__stage = st;
      const list = ch.steps.map((x, i) => (movesOf(x).length ? i : -1)).filter((i) => i >= 0);
      let k = 0;
      const run = () => { if (this.stage === st) st.show(list[k++ % list.length], () => { this.timer = setTimeout(run, 1300); }); };
      if (!st.still) this.timer = setTimeout(run, 1300);
    }).catch((e) => console.info('3D ochilmadi:', e.message));
  }

  v_quiz({ q }, d) {
    d.innerHTML = `<div class="ov ask">${q.order.map((k) => `<button data-k="${k}">${esc(q.opts[k])}</button>`).join('')}<p hidden></p></div>`;
    const bs = [...d.querySelectorAll('button')], p = d.querySelector('p');
    const paintQ = () => {
      if (q.pick === null) return;
      bs.forEach((b) => { b.disabled = true; b.classList.toggle('right', +b.dataset.k === q.a); b.classList.toggle('wrong', +b.dataset.k === q.pick && q.pick !== q.a); });
      p.hidden = false; p.innerHTML = `<b>${q.pick === q.a ? "To'g'ri." : 'Unchalik emas.'}</b> ${esc(q.why)}`;
      this.dots[this.i].classList.add(q.pick === q.a ? 'ok' : 'bad');
    };
    bs.forEach((b) => { b.onclick = () => { q.pick = +b.dataset.k; paintQ(); }; });
    paintQ();
  }

  v_result(s, d) {
    const total = this.quiz.length, left = this.quiz.filter((q) => q.pick === null), ok = this.quiz.filter((q) => q.pick === q.a).length;
    const say = (h, p) => { this.el.text.innerHTML = `<div class="pl-kind"><span>${esc(this.l.title)}</span></div><h2>${h}</h2><p>${p}</p>`; };
    if (left.length) {
      d.innerHTML = `${pic('doc')}<div class="shb"><button class="primary big">Savollarga o'tish</button></div>`;
      d.querySelector('button').onclick = () => this.go(this.slides.findIndex((x) => x.q === left[0]));
      say(`${left.length} ta savol qoldi`, 'Javob bersangiz, dars tugagan hisoblanadi.');
      return;
    }
    const score = total ? ok / total : 1, pass = score >= PASS;
    store.completeLesson(this.l.id, score);
    if (this.l.exam && pass) store.addBadge('architect');
    d.innerHTML = `${pic(this.l.exam && !pass ? 'warning' : pass ? 'yes' : 'chart')}${total ? `<div class="shb"><button class="big">${icon('again')}Savollarni qayta ishlash</button></div>` : ''}`;
    d.querySelector('button')?.addEventListener('click', () => { this.quiz.forEach((q) => { q.pick = null; }); this.dots.forEach((b) => b.classList.remove('ok', 'bad')); this.go(this.l.cards.length); });
    if (this.l.exam) say(pass ? "Tabriklaymiz, o'tdingiz!" : 'Hozircha yetmadi', `${ok}/${total} to'g'ri. ${pass ? 'Siz endi Fintech arxitektorisiz.' : "O'tish uchun 80% kerak. Qayta urinib ko'ring."}`);
    else say('Dars tugadi', total ? `${ok}/${total} savolga to'g'ri javob berdingiz.` : "Endi o'z loyihangizni boshlashingiz mumkin.");
  }

  key(e) {
    if (document.querySelector('.modal-back') || e.ctrlKey || e.metaKey || e.altKey || e.target.matches?.('input, select, textarea')) return;
    const act = { ArrowRight: () => this.el.next.click(), PageDown: () => this.el.next.click(), ArrowLeft: () => this.el.prev.click(), PageUp: () => this.el.prev.click(), b: () => this.el.bMore.click() }[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (act) { e.preventDefault(); act(); }
  }

  clean() {
    clearTimeout(this.timer); this.token = null; this.stepIn = null;
    this.anim?.cancel(); this.anim = null; this.ro?.disconnect(); this.ro = null;
    this.stage?.dispose(); this.stage = null;
  }
  dispose() { this.clean(); window.removeEventListener('keydown', this.onKey); }
}
