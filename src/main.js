// NeoFin — kirish nuqtasi: sahifalar (hash router), bosh sahifa, darslik, lug'at, sozlamalar.
import { MODULES, LESSONS, lessonById } from './content/index.js';
import { CHAPTERS, PARTS, chapterById, glossary } from './guide/chapters.js';
import { Player } from './guide/Player.js';
import { Deck } from './content/Deck.js';
import { store } from './state.js';
import { icon } from './icons.js';
import { esc, modal, isTauri, RELEASES_URL } from './util.js';
import { initUpdater } from './updater.js';

const LINE = ['#2f6fed', '#8a5cd6', '#f0785a', '#e0a21a', '#1f9d6b']; // har bir qismning yo'l rangi
const $main = document.getElementById('main');
let player = null, deck = null, hero = null, seq = 0;

// ---------------------------------------------------------------- Bosh sahifa: yo'l xaritasi
function renderHome() {
  const s = store.get();
  const seen = CHAPTERS.filter((c) => s.seen[c.id]).length;
  const last = s.last && chapterById(s.last.ch);
  const next = last && !s.seen[last.id] ? last : CHAPTERS.find((c) => !s.seen[c.id]) || CHAPTERS[0];
  const started = seen > 0 || !!last;
  const slide = next === last ? s.last.slide : 0;
  $main.innerHTML = `
    <section class="hero">
      <div class="hero-t">
        <h1>Pul qanday yuradi?</h1>
        <p>Pul bir joydan ikkinchisiga qanday borishini qadam-baqadam ko'ring. Kam yozuv, ko'p harakat.</p>
        <a class="btn primary big" href="#/bekat/${next.id}/${slide}">${seen === CHAPTERS.length ? "Boshidan ko'rish" : started ? `Davom etish: ${esc(next.title)}` : "Ko'rishni boshlash"}${icon('right')}</a>
        <p class="hero-n">${CHAPTERS.length} ta bekat, har biri 2–3 daqiqa${seen ? `. Ko'rilgani: ${seen}` : ''}</p>
      </div>
      <div class="hero-3d" aria-hidden="true"></div>
    </section>
    <section class="page map">
      <h2>Yo'l xaritasi</h2>
      <p class="lead">Tartib bilan ko'rsangiz oson bo'ladi, lekin istalgan bekatdan boshlash mumkin.</p>
      ${PARTS.map((p, k) => `
        <div class="line" style="--c:${LINE[k]}"><h3>${esc(p)}</h3>
          <ol>${CHAPTERS.map((c, i) => (c.part !== p ? '' : `
            <li class="${s.seen[c.id] ? 'seen' : ''}"><a href="#/bekat/${c.id}"><i>${s.seen[c.id] ? icon('check') : i + 1}</i><b>${esc(c.title)}</b><span>${esc(c.intro)}</span></a></li>`)).join('')}</ol></div>`).join('')}
      ${isTauri ? '' : `<p class="lead">Internetsiz ishlatish uchun <a href="${RELEASES_URL}" target="_blank" rel="noopener">ilovani yuklab oling</a>: Windows, Mac, Linux va Android.</p>`}
    </section>`;
  heroDemo($main.querySelector('.hero-3d'), seq);
}

/** Bosh sahifadagi jonli maket: kartadan kartaga o'tkazma o'zi aylanib turadi */
async function heroDemo(host, my) {
  try {
    const { Stage } = await import('./guide/Stage.js');
    if (my !== seq) return;
    const st = hero = new Stage(host, { quality: store.get().settings.quality, interactive: false });
    const ch = chapterById('p2p');
    st.load(ch); if (import.meta.env.DEV) window.__stage = st; host.classList.add('on');
    const list = ch.steps.map((x, i) => [x, i]).filter(([x]) => x.t === 'move' || x.t === 'flow').map(([, i]) => i);
    let k = 0;
    const run = () => { if (hero === st) st.show(list[k++ % list.length], () => setTimeout(run, 1500)); };
    if (!st.still) setTimeout(run, 1400);
  } catch (e) { console.info('3D ochilmadi:', e.message); }
}

// ---------------------------------------------------------------- Bekat (ko'rgazma)
function renderChapter(id, slide) {
  const ch = chapterById(id);
  if (!ch) { location.hash = '#/'; return; }
  document.body.classList.add('show');
  $main.innerHTML = '';
  document.title = `${ch.title} · NeoFin`;
  player = new Player($main, id, {
    start: slide,
    onSlide: (i) => { store.setLast(id, i); history.replaceState(null, '', `#/bekat/${id}/${i}`); },
  });
}

// ---------------------------------------------------------------- Darslik
function renderBook() {
  const s = store.get();
  const n = LESSONS.filter((l) => s.done[l.id]).length;
  const next = LESSONS.find((l) => !s.done[l.id]);
  $main.innerHTML = `
    <div class="page book">
      <div class="book-h"><div><h1>Darslik</h1><p class="lead">Rasm, tajriba va savollar. Har dars 3–5 daqiqa.${n ? ` Tugatilgani: ${n}/${LESSONS.length}.` : ''}</p></div>
        ${next ? `<a class="btn primary big" href="#/dars/${next.id}/0">${n ? 'Davom etish' : 'Birinchi dars'}: ${esc(next.title)}${icon('right')}</a>` : ''}</div>
      ${s.badges.includes('architect') ? `<p class="badge">${icon('check')} Yakuniy imtihondan o'tdingiz: Fintech arxitektori</p>` : ''}
      ${MODULES.map((m) => `
        <section><h2>${esc(m.title)}</h2>
          <ul class="shelf">${m.lessons.map((l) => { const d = s.done[l.id]; return `<li><a href="#/dars/${l.id}/0"><img src="/img/${l.img}.webp" alt="" width="384" height="384"><b>${esc(l.title)}</b>${d ? `<span>${icon('check')}${Math.round(d.score * 100)}%</span>` : ''}</a></li>`; }).join('')}</ul></section>`).join('')}
    </div>`;
}

function renderLesson(id, start) {
  const lesson = lessonById(id);
  if (!lesson) { location.hash = '#/darslik'; return; }
  store.setLastLesson(id);
  document.title = `${lesson.title} · NeoFin`;
  $main.innerHTML = '';
  deck = new Deck($main, lesson, { start, next: LESSONS[LESSONS.indexOf(lesson) + 1], onSlide: (i) => history.replaceState(null, '', `#/dars/${id}/${i}`) });
}

// ---------------------------------------------------------------- Lug'at
function renderGlossary() {
  const all = glossary();
  $main.innerHTML = `
    <div class="page">
      <h1>Lug'at</h1>
      <p class="lead">Ko'rgazmadagi ${all.length} ta atama. Bosing, u uchragan qadam ochiladi.</p>
      <input id="g-q" type="search" placeholder="Qidirish: emitent, kliring, PIN" aria-label="Atama qidirish" autocomplete="off">
      <div class="gloss">${all.map((g) => `<a href="#/bekat/${g.ch.id}/${g.step + 1}"><b>${esc(g.term)}</b><span>${esc(g.def)}</span><small>${esc(g.ch.title)}</small></a>`).join('')}</div>
      <p class="lead" id="g-none" hidden>Bunday atama topilmadi. Qisqaroq yozib ko'ring.</p>
    </div>`;
  const norm = (t) => t.toLowerCase().replace(/[‘’ʻʼ`´']/g, '');
  const items = [...$main.querySelectorAll('.gloss a')];
  document.getElementById('g-q').oninput = (e) => {
    const q = norm(e.target.value.trim());
    items.forEach((a) => { a.hidden = !norm(a.textContent).includes(q); });
    document.getElementById('g-none').hidden = items.some((a) => !a.hidden);
  };
}

// ---------------------------------------------------------------- Sozlamalar
function showSettings() {
  const { settings } = store.get();
  modal(`
    <h2>Sozlamalar</h2>
    <label class="switch"><span><b>Katta yozuv</b><small>Proyektor va orqa qatorlar uchun</small></span><input type="checkbox" id="st-big" ${settings.big ? 'checked' : ''}></label>
    <label class="switch"><span><b>Grafika sifati</b><small>Kompyuter sekinlashsa, «Past»ni tanlang</small></span>
      <select id="st-q"><option value="high" ${settings.quality === 'high' ? 'selected' : ''}>Yuqori</option><option value="low" ${settings.quality === 'low' ? 'selected' : ''}>Past</option></select></label>
    <div class="switch"><span><b>Natijalarni tozalash</b><small>Ko'rilgan bekatlar va test natijalari o'chadi</small></span><button class="danger" id="st-reset">Tozalash</button></div>
    <h3>O'qituvchiga</h3>
    <p>Ko'rgazmada <b>F</b> to'liq ekran, <b>← →</b> qadamlar, <b>Space</b> o'zi davom etadi, <b>R</b> qayta ko'rsatadi, <b>B</b> batafsil. Har qadamdan oldin so'rang: «Endi pul qayerga boradi?»</p>
    <div class="row end"><button class="primary" data-x>Yopish</button></div>`,
  (m, close) => {
    m.querySelector('#st-big').onchange = (e) => { store.setSetting('big', e.target.checked); applyBig(); };
    m.querySelector('#st-q').onchange = (e) => { store.setSetting('quality', e.target.value); route(); };
    m.querySelector('#st-reset').onclick = () => { if (confirm("Barcha natijalar o'chirilsinmi? Buni qaytarib bo'lmaydi.")) { store.reset(); close(); route(); } };
    m.querySelector('[data-x]').onclick = close;
  });
}
const applyBig = () => document.documentElement.classList.toggle('big', store.get().settings.big);

// ---------------------------------------------------------------- Marshrutlash
function route() {
  seq++;
  deck?.dispose(); deck = null;
  player?.dispose(); player = null;
  hero?.dispose(); hero = null;
  document.body.classList.remove('show');
  document.title = 'NeoFin';
  const [page = '', a, b] = location.hash.replace(/^#\/?/, '').split('/');
  const pages = { bekat: () => renderChapter(a, +b || 0), darslik: renderBook, dars: () => renderLesson(a, b), lesson: () => renderLesson(a, 0), lugat: renderGlossary };
  (pages[page] || renderHome)();
  const tab = { bekat: '', dars: 'darslik', lesson: 'darslik' }[page] ?? (pages[page] ? page : '');
  document.querySelectorAll('#top nav a').forEach((x) => { if (x.dataset.p === tab) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current'); });
  $main.scrollTop = 0;
}

applyBig();
document.getElementById('btn-settings').innerHTML = icon('gear');
document.getElementById('btn-settings').onclick = showSettings;
window.addEventListener('hashchange', route);
route();
initUpdater();
