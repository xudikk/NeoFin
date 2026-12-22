// Dars ekrani: slaydlar ketma-ketligi. Chapda rasm, harakat yoki savol, o'ngda doim ochiq izoh (panel.js).
// Slaydlar tartibi: lesson.cards → savollar (har biri alohida) → natija. Slayd turlari: cards.js.
import { WIDGETS } from '../widgets/index.js';
import { chapterById } from '../guide/chapters.js';
import { esc, fmtMoney } from '../util.js';
import { icon } from '../icons.js';
import { store } from '../state.js';
import { shell, fill, pick, askHtml, fillAsk, paintAsk } from '../panel.js';
import { VIEWS, drawEdges, pic } from './views.js';

const PASS = 0.8;

const PLASTIC = [
  ['chip', 'Chip', "Kichik kompyuter. Har bir to'lovga yangi imzo yaratadi, shuning uchun nusxalash qiyin."],
  ['nfc', 'Tekkizib to\'lash', "NFC: kartani yaqinlashtirasiz. Himoyasi chip bilan bir xil."],
  ['num', 'Karta raqami', '16 ta raqam. Boshidagi 6–8 tasi qaysi bank ekanini aytadi.'],
  ['date', 'Muddati', "Oy va yil. O'tib ketsa, to'lov rad etiladi (54 kodi)."],
  ['mag', 'Magnit tasma', "Eski usul. Ma'lumoti o'zgarmaydi, shuning uchun oson nusxalanadi."],
  ['cvv', 'CVV', "Faqat internet to'lovlari uchun. Hech kimga aytmang, hech kim uni saqlamasligi kerak."],
];

const KW = /\b(SELECT|FROM|WHERE|UPDATE|INSERT|INTO|VALUES|CREATE|TABLE|ALTER|ADD|CONSTRAINT|CHECK|REFERENCES|PRIMARY|KEY|NOT|NULL|DEFAULT|UNIQUE|IN|ORDER|BY|FOR|SET|AND|OR|JOIN|LEFT|ON|GROUP|HAVING|LIMIT|SKIP|LOCKED|RETURNING|assert|async|await|def|return|if|raise|const|let|from|import|function|POST|GET)\b/g;
const paint = (line) => esc(line).replace(/(^|\s)(#\s.*|\/\/\s.*)$/, '$1<span class="c">$2</span>').replace(KW, '<span class="k">$1</span>') || ' ';

export class Deck {
  /** @param {{start?: number|string, next?: object, onSlide?: Function}} opts — start: slayd raqami yoki laboratoriya nomi */
  constructor(host, lesson, opts = {}) {
    this.host = host; this.l = lesson; this.opts = opts;
    this.quiz = lesson.quiz.map((q) => ({ ...q, order: q.opts.map((_, i) => i).sort(() => Math.random() - 0.5), pick: null }));
    this.slides = [...lesson.cards, ...this.quiz.map((q) => ({ v: 'quiz', q })), { v: 'result' }];
    const byName = lesson.cards.findIndex((c) => c.name === opts.start);
    this.build();
    this.onKey = (e) => this.key(e); window.addEventListener('keydown', this.onKey);
    this.go(byName >= 0 ? byName : +opts.start || 0);
  }

  build() {
    this.host.innerHTML = shell('<div class="dk"></div>', `<a class="btn" href="#/darslik">Hamma darslar</a>`);
    const $ = (s) => this.host.querySelector(s);
    this.el = { dk: $('.dk'), px: $('.px'), prev: $('.b-prev'), next: $('.b-next') };
    $('.pl-dots').innerHTML = this.slides.map((s, k) => `<button data-k="${k}" class="${s.v === 'quiz' ? 'q' : ''}" aria-label="${s.v === 'quiz' ? 'Savol' : s.v === 'result' ? 'Natija' : esc(s.h)}" title="${s.v === 'quiz' ? 'Savol' : s.v === 'result' ? 'Natija' : esc(s.h)}"><i></i></button>`).join('');
    this.dots = [...this.host.querySelectorAll('.pl-dots button')];
    this.dots.forEach((b) => { b.onclick = () => this.go(+b.dataset.k); });
    this.el.prev.onclick = () => this.go(this.i - 1);
    this.el.next.onclick = () => this.next();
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
    this.el.dk.className = `dk v-${s.v}`; this.el.dk.innerHTML = ''; this.el.dk.scrollTop = 0;
    if (VIEWS[s.v]) this.view(s, this.el.dk); else this[`v_${s.v}`](s, this.el.dk);
    this.opts.onSlide?.(i);
  }

  /** O'ng tomondagi izoh; items — sahnadagi kartochkalarga mos izohlar */
  side(s, x = {}) {
    fill(this.el.px, { top: `${s.dev ? '<b class="devtag">Dasturchi uchun</b>' : `<b>${esc(this.l.title)}</b>`}<span class="cnt">${this.i + 1} / ${this.l.cards.length}</span>`, h: s.h, lead: s.say, paras: s.izoh, ...x });
  }

  // ------------------------------------------------------------------ slayd turlari
  v_big(s, d) { d.innerHTML = pic(s.img); this.side(s); }

  /** Sahnadagi tugma va o'ngdagi izoh bir-biriga bog'langan: qaysi biri bosilsa ham ikkalasi ajralib ko'rinadi */
  picker(s, d, html, items) {
    d.innerHTML = html;
    const bs = [...d.querySelectorAll('[data-t]')];
    const sel = (k) => { bs.forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.t === k))); pick(this.el.px, k); };
    this.side(s, { items, onItem: sel });
    bs.forEach((b) => { b.onclick = () => sel(+b.dataset.t); });
  }
  /** Mavzuga mos ko'rgazmalar (views.js) */
  view(s, d) {
    if (s.v === 'sort') { this.sorter(s, d); return; }
    this.picker(s, d, VIEWS[s.v](s), s.tips || []);
    if (s.v !== 'graph') return;
    const g = d.querySelector('.gr');
    this.ro = new ResizeObserver(() => drawEdges(g, s)); this.ro.observe(g);
  }
  /** Ajratish mashqi: javob berilgan yozuvlarning izohi o'ngda bittadan qo'shilib boradi */
  sorter(s, d) {
    d.innerHTML = VIEWS.sort(s);
    const q = d.querySelector('.so-q'), bins = [...d.querySelectorAll('.so-bin')], done = [];
    const ask = () => {
      const x = s.items[done.length];
      q.innerHTML = x ? `<small>${done.length + 1} / ${s.items.length}</small><b>${esc(x[0])}</b>` : `<b>${done.filter(Boolean).length} / ${s.items.length} to'g'ri</b><button class="small">${icon('again')}Qaytadan</button>`;
      d.querySelectorAll('[data-bin]').forEach((b) => { b.disabled = !x; });
      if (!x) q.querySelector('button').onclick = () => this.sorter(s, d);
    };
    d.querySelectorAll('[data-bin]').forEach((b) => {
      b.onclick = () => {
        const k = done.length, [text, right] = s.items[k], ok = +b.dataset.bin === right;
        done.push(ok);
        bins[right].querySelector('ul').insertAdjacentHTML('beforeend', `<li class="${ok ? 'ok' : 'bad'}">${icon(ok ? 'check' : 'no')}${esc(text)}</li>`);
        this.side(s, { items: s.tips.slice(0, k + 1).reverse() }); pick(this.el.px, 0);
        ask();
      };
    });
    this.side(s); ask();
  }
  v_tiles(s, d) {
    this.picker(s, d, `<div class="tiles n${s.items.length}">${s.items.map(([im, t, , m], k) => `<button data-t="${k}" class="${m || ''}">${m ? `<i>${icon(m === 'ok' ? 'check' : 'no')}</i>` : ''}${pic(im)}<b>${esc(t)}</b></button>`).join('')}</div>`, s.items.map((x) => [x[1], x[2]]));
  }
  v_parts(s, d) {
    this.picker(s, d, `<div class="parts">${s.items.map(([x, t], k) => `<button data-t="${k}" style="--h:${[212, 265, 152, 28][k % 4]}"><code>${esc(x)}</code><b>${esc(t)}</b></button>`).join('')}</div>`, s.items.map((x) => [x[1], x[2]]));
  }
  v_plastic(s, d) {
    const b = (id, inner) => `<button data-t="${PLASTIC.findIndex((x) => x[0] === id)}" class="p-${id}" aria-label="${esc(PLASTIC.find((x) => x[0] === id)[1])}">${inner}</button>`;
    this.picker(s, d, `<div class="plastics">
      <div class="plastic"><span class="p-bank">Bank A</span>${b('chip', '<i></i>')}${b('nfc', '<svg viewBox="0 0 24 24"><path d="M6 8a8 8 0 0 1 0 8M10 6a12 12 0 0 1 0 12M14 4a16 16 0 0 1 0 16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>')}${b('num', '8600 4954 1234 5679')}${b('date', '09/29')}<span class="p-name">ALI ALIYEV</span></div>
      <div class="plastic back">${b('mag', '')}<span class="p-sign"></span>${b('cvv', '123')}</div></div>`, PLASTIC.map((x) => [x[1], x[2]]));
  }

  v_vs(s, d) {
    const col = ([im, t, li]) => `<div>${pic(im)}<h3>${esc(t)}</h3><ul>${li.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
    d.innerHTML = `<div class="vs">${col(s.a)}${col(s.b)}</div>`;
    this.side(s);
  }

  v_path(s, d) {
    d.innerHTML = `<div class="way n${s.nodes.length}">${s.nodes.map(([im, t, x], k) => `<div class="stop" style="animation-delay:${s.cargo ? 0 : k * 0.45}s">${pic(im)}<b>${esc(t)}</b>${x ? `<span>${esc(x)}</span>` : ''}</div>`).join(`<div class="arrow">${icon('right')}</div>`)}${s.cargo ? `<img class="mover" src="/img/${s.cargo === 'money' ? 'cash' : 'letter'}.webp" alt="">` : ''}</div>`;
    this.side(s);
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
    this.side(s);
  }

  v_code(s, d) {
    d.innerHTML = `<pre tabindex="0">${s.src.split('\n').map((l) => `<span class="ln">${paint(l)}</span>`).join('')}</pre>`;
    const lines = [...d.querySelectorAll('.ln')], pre = d.firstChild;
    let cur = 0;
    const sel = (k) => {
      cur = k; const [a, b] = s.notes[k];
      lines.forEach((l, i) => l.classList.toggle('on', i + 1 >= a && i + 1 <= b));
      pre.scrollTop = Math.max(0, lines[a - 1].offsetTop - pre.clientHeight / 3);
      pick(this.el.px, k);
    };
    this.side(s, { items: s.notes.map((n) => ['', n[2]]), onItem: sel, numbered: true });
    this.stepIn = () => { if (cur >= s.notes.length - 1) return false; sel(cur + 1); return true; };
    sel(0); this.el.px.scrollTop = 0;
  }

  v_lab(s, d) {
    WIDGETS[s.name](d);
    d.querySelector('.widget-title')?.remove(); d.querySelector('.widget-sub')?.remove(); // izoh o'ng tomonda
    this.side(s, { label: 'Nima qilish kerak' });
  }

  v_show(s, d) {
    d.innerHTML = `<div class="sh3"></div><div class="shb">${s.ids.map((id, k) => `<a class="btn ${k ? '' : 'primary'} big" href="#/bekat/${id}/0">${icon('play')}${k ? esc(chapterById(id).title) : "Qadam-baqadam ko'rish"}</a>`).join('')}</div>`;
    this.side(s);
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
    const tag = `Savol ${this.quiz.indexOf(q) + 1} / ${this.quiz.length}`;
    d.innerHTML = askHtml(tag, q.q, q.order.map((k) => [k, q.opts[k]]));
    const show = () => {
      if (q.pick === null) { fillAsk(this.el.px, tag); return; }
      paintAsk(d, q.pick, q.a);
      fillAsk(this.el.px, tag, { ok: q.pick === q.a, right: q.opts[q.a], why: q.why });
      this.dots[this.i].classList.add(q.pick === q.a ? 'ok' : 'bad');
    };
    d.querySelectorAll('button').forEach((b) => { b.onclick = () => { q.pick = +b.dataset.k; show(); }; });
    show();
  }

  v_result(s, d) {
    const total = this.quiz.length, left = this.quiz.filter((q) => q.pick === null), ok = this.quiz.filter((q) => q.pick === q.a).length;
    const say = (h, lead) => fill(this.el.px, { top: `<b>${esc(this.l.title)}</b>`, h, lead });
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
    const act = { ArrowRight: () => this.el.next.click(), PageDown: () => this.el.next.click(), ArrowLeft: () => this.el.prev.click(), PageUp: () => this.el.prev.click() }[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    if (act) { e.preventDefault(); act(); }
  }

  clean() {
    clearTimeout(this.timer); this.token = null; this.stepIn = null;
    this.anim?.cancel(); this.anim = null; this.ro?.disconnect(); this.ro = null;
    this.stage?.dispose(); this.stage = null;
  }
  dispose() { this.clean(); window.removeEventListener('keydown', this.onKey); }
}
