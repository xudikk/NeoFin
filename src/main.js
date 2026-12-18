// NeoFin — ilova kirish nuqtasi: marshrutlash (hash router), yon panel, bosh sahifa, darslar, sozlamalar.
import { MODULES, LESSONS, lessonById, XP_PER_LESSON, XP_PER_CORRECT } from './content/index.js';
import { store, levelInfo } from './state.js';
import { renderBlock, disposeActive } from './lesson.js';
import { esc, toast, modal } from './util.js';
import { initUpdater } from './updater.js';

const $main = document.getElementById('main');
const $nav = document.getElementById('nav');
const $player = document.getElementById('player-card');

// ---------------- Qulf mantiqi ----------------
function isUnlocked(lesson) {
  const s = store.get();
  if (s.settings.unlockAll) return true;
  const idx = LESSONS.findIndex((l) => l.id === lesson.id);
  return idx === 0 || !!s.done[LESSONS[idx - 1].id] || !!s.done[lesson.id];
}
const moduleProgress = (m) => {
  const d = store.get().done;
  const n = m.lessons.filter((l) => d[l.id]).length;
  return { n, total: m.lessons.length, pct: Math.round((n / m.lessons.length) * 100) };
};

// ---------------- Yon panel ----------------
function renderPlayer() {
  const s = store.get();
  const lv = levelInfo(s.xp);
  const doneCount = Object.keys(s.done).length;
  $player.innerHTML = `
    <div class="player-row"><b>${esc(lv.title)}</b><span class="level-pill">${lv.level}-daraja</span></div>
    <div class="xpbar"><i style="width:${(lv.cur / lv.need) * 100}%"></i></div>
    <div class="player-row muted small"><span>${s.xp} XP</span><span>${doneCount}/${LESSONS.length} dars</span></div>
    ${s.badges.length ? `<div class="badges-mini" title="Modul nishonlari">${s.badges.map((b) => MODULES.find((m) => m.id === b)?.icon || '').join('')}</div>` : ''}`;
}

function renderNav(currentId) {
  const s = store.get();
  $nav.innerHTML = MODULES.map((m, mi) => {
    const pr = moduleProgress(m);
    return `<div class="nav-module">
      <div class="nav-module-head" data-mod="${m.id}"><span class="num">${mi + 1}</span> ${m.icon} ${esc(m.title)} <span class="prog">${pr.n}/${pr.total}</span></div>
      ${m.lessons.map((l) => {
        const lesson = lessonById(l.id);
        const locked = !isUnlocked(lesson);
        const done = !!s.done[l.id];
        const has3d = l.steps.some((st) => st.blocks.some((b) => b.type === 'scene'));
        return `<div class="nav-lesson ${l.id === currentId ? 'active' : ''} ${locked ? 'locked' : ''} ${done ? 'done' : ''}" data-lesson="${l.id}" title="${locked ? 'Avval oldingi darsni tugating' : ''}">
          <span class="st">${done ? '✔' : locked ? '🔒' : l.icon}</span><span>${esc(l.title)}</span>${has3d ? '<span class="tag3d">3D</span>' : ''}</div>`;
      }).join('')}
    </div>`;
  }).join('');
  $nav.querySelectorAll('.nav-lesson').forEach((el) => {
    el.onclick = () => { if (!el.classList.contains('locked')) location.hash = `#/lesson/${el.dataset.lesson}/0`; };
  });
  $nav.querySelector('.nav-lesson.active')?.scrollIntoView({ block: 'nearest' });
}

// ---------------- Bosh sahifa ----------------
function renderHome() {
  const s = store.get();
  const next = LESSONS.find((l) => !s.done[l.id]) || LESSONS[0];
  const last = s.lastLesson && lessonById(s.lastLesson);
  const resume = last && !s.done[last.id] ? last : next;
  const started = Object.keys(s.done).length > 0 || s.lastLesson;
  const featured = LESSONS.find((l) => l.featured);
  $main.innerHTML = `
    <div class="page">
      <section class="hero">
        <div class="muted small" style="text-transform:uppercase;letter-spacing:1.5px">Fintechhub · interaktiv darslik</div>
        <h1>Pul kartadan kartaga qanday o'tadi? Endi buni <span style="color:var(--accent)">ko'rasiz</span>.</h1>
        <p>Bank, karta, protsessing, SWIFT, ledger, xavfsizlik va backend arxitekturasi — ${MODULES.length} modul, ${LESSONS.length} dars, 3D sahnalar, laboratoriyalar va testlar. Doskada chizish shart emas: har bir xabar va har bir so'm yo'lini 3D da kuzating.</p>
        <div class="hero-actions">
          <button class="primary" id="go-resume">${started ? '▶ Davom etish: ' + esc(resume.title) : '🚀 Kursni boshlash'}</button>
          ${featured ? `<button id="go-featured">🔀 3D: ${esc(featured.title)}</button>` : ''}
          <button class="ghost" id="go-help">👩‍🏫 O'qituvchi uchun qo'llanma</button>
        </div>
      </section>
      <h2>Kurs dasturi</h2>
      <p class="muted">Mavzular ketma-ket ochiladi: har bir dars oldingisiga tayanadi. O'qituvchi sozlamalarda barcha darslarni birdaniga ochishi mumkin.</p>
      <div class="grid-cards">
        ${MODULES.map((m, mi) => {
          const pr = moduleProgress(m);
          const first = lessonById(m.lessons[0].id);
          const locked = !isUnlocked(first);
          return `<div class="mcard ${locked ? 'locked' : ''}" data-first="${first.id}" data-locked="${locked}">
            <div class="icon">${m.icon}</div>
            <div class="muted small">${mi + 1}-modul · ${m.lessons.length} dars</div>
            <div class="t">${esc(m.title)}</div>
            <div class="d">${esc(m.desc)}</div>
            <div class="pbar"><i style="width:${pr.pct}%"></i></div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  document.getElementById('go-resume').onclick = () => { location.hash = `#/lesson/${resume.id}/${s.lastLesson === resume.id ? s.seenSteps[resume.id] ?? 0 : 0}`; };
  document.getElementById('go-featured')?.addEventListener('click', () => {
    if (isUnlocked(featured)) location.hash = `#/lesson/${featured.id}/0`;
    else toast('Bu dars hali qulflangan. Sozlamalarda "Barcha darslarni ochish"ni yoqing yoki avvalgi darslarni tugating.');
  });
  document.getElementById('go-help').onclick = showHelp;
  $main.querySelectorAll('.mcard').forEach((c) => {
    c.onclick = () => {
      if (c.dataset.locked === 'true') toast('🔒 Avval oldingi modulni tugating');
      else location.hash = `#/lesson/${c.dataset.first}/0`;
    };
  });
}

function showHelp() {
  modal(`
    <h2>👩‍🏫 O'qituvchi uchun qo'llanma</h2>
    <ul>
      <li><b>Ketma-ketlik:</b> 1→7 modul tartibida o'ting. Backend guruhlari uchun 6-modul — asosiy amaliy qism.</li>
      <li><b>3D sahnalar:</b> ⛶ tugmasi bilan to'liq ekranga chiqaring. <b>Space</b> — ijro/pauza, <b>← →</b> — qadamlar. Har bir qadamda to'xtab, o'quvchilardan "keyingi qadamda nima bo'ladi?" deb so'rang.</li>
      <li><b>Tezlik:</b> sahna pastidagi slayder bilan sekinlashtiring.</li>
      <li><b>Barcha darslarni ochish:</b> ⚙ Sozlamalar → "Barcha darslarni ochish".</li>
      <li><b>Amaliy loyiha:</b> 6.5-darsdagi "MiniPay" topshirig'i — kurs davomida bosqichma-bosqich berish uchun.</li>
      <li><b>Progress</b> har bir kompyuterda alohida saqlanadi.</li>
    </ul>
    <div class="row" style="justify-content:flex-end"><button class="primary" data-close>Tushunarli</button></div>`,
  (m, close) => { m.querySelector('[data-close]').onclick = close; });
}

function showSettings() {
  const s = store.get();
  modal(`
    <h2>⚙ Sozlamalar</h2>
    <div class="switch"><div><b>Barcha darslarni ochish</b><div class="small muted">O'qituvchi rejimi: qulflarsiz erkin harakat</div></div><input type="checkbox" id="st-unlock" ${s.settings.unlockAll ? 'checked' : ''}></div>
    <div class="switch"><div><b>Grafika sifati</b><div class="small muted">Kuchsiz kompyuterlarda "past" ni tanlang</div></div>
      <select id="st-q"><option value="high" ${s.settings.quality === 'high' ? 'selected' : ''}>Yuqori</option><option value="low" ${s.settings.quality === 'low' ? 'selected' : ''}>Past</option></select></div>
    <div class="switch"><div><b>Progressni tozalash</b><div class="small muted">Barcha XP va tugatilgan darslar o'chadi</div></div><button class="danger small" id="st-reset">Tozalash</button></div>
    <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="primary" data-close>Yopish</button></div>`,
  (m, close) => {
    m.querySelector('#st-unlock').onchange = (e) => { store.setSetting('unlockAll', e.target.checked); route(); };
    m.querySelector('#st-q').onchange = (e) => { store.setSetting('quality', e.target.value); toast('Grafika sifati keyingi sahnadan boshlab qo\'llanadi'); };
    m.querySelector('#st-reset').onclick = () => { if (confirm('Rostdan ham barcha progress o\'chirilsinmi?')) { store.reset(); close(); route(); } };
    m.querySelector('[data-close]').onclick = close;
  });
}

// ---------------- Dars sahifasi ----------------
function renderLesson(id, stepIdx) {
  const lesson = lessonById(id);
  if (!lesson) { location.hash = '#/'; return; }
  if (!isUnlocked(lesson)) { toast('🔒 Bu dars hali qulflangan'); location.hash = '#/'; return; }
  const steps = lesson.steps;
  stepIdx = Math.max(0, Math.min(steps.length - 1, stepIdx || 0));
  store.setLast(id);
  store.markStep(id, stepIdx);
  const s = store.get();
  const seen = s.seenSteps[id] ?? 0;
  const step = steps[stepIdx];
  const isLast = stepIdx === steps.length - 1;
  const idx = LESSONS.findIndex((l) => l.id === id);
  const nextLesson = LESSONS[idx + 1];

  $main.innerHTML = `
    <div class="page">
      <div class="lesson-head">
        <div style="font-size:40px;line-height:1">${lesson.icon}</div>
        <div style="flex:1">
          <div class="crumb">${lesson.mi + 1}-modul · ${esc(lesson.module.title)} · ${lesson.li + 1}-dars</div>
          <h1>${esc(lesson.title)}</h1>
          <div class="muted small">⏱ ~${lesson.minutes} daqiqa · ${steps.length} bosqich ${s.done[id] ? '· <span class="ok">✔ Tugatilgan</span>' : ''}</div>
        </div>
      </div>
      <div class="steps-bar">${steps.map((st, i) => `<i class="${i === stepIdx ? 'cur' : i <= seen ? 'seen' : ''}" data-i="${i}" title="${esc(st.title)}"></i>`).join('')}</div>
      <div class="muted small" style="margin:-12px 0 12px">${stepIdx + 1}/${steps.length} · <b style="color:var(--text)">${esc(step.title)}</b></div>
      <div class="lesson-body"></div>
      <div class="lesson-foot">
        <button id="b-prev" ${stepIdx === 0 ? 'disabled' : ''}>← Oldingi</button>
        <span class="muted small" id="quiz-status"></span>
        ${isLast ? `<button class="primary" id="b-finish">${s.done[id] ? (nextLesson ? 'Keyingi dars →' : '🏁 Bosh sahifa') : '✔ Darsni yakunlash'}</button>` : '<button class="primary" id="b-next">Keyingi →</button>'}
      </div>
    </div>`;

  const quizState = { answers: {}, total: new Set() };
  const body = $main.querySelector('.lesson-body');
  step.blocks.forEach((b) => body.append(renderBlock(b, quizState)));
  $main.scrollTop = 0;

  const updQuiz = () => {
    const t = quizState.total.size;
    if (!t) return;
    const a = Object.keys(quizState.answers).length;
    const c = Object.values(quizState.answers).filter(Boolean).length;
    document.getElementById('quiz-status').innerHTML = `Test: ${a}/${t} javob · <span class="ok">${c} to'g'ri</span>`;
  };
  body.addEventListener('quiz-answer', updQuiz);
  updQuiz();

  $main.querySelectorAll('.steps-bar i').forEach((el) => {
    el.onclick = () => { const i = +el.dataset.i; if (i <= seen + 1 || s.settings.unlockAll) location.hash = `#/lesson/${id}/${i}`; };
  });
  document.getElementById('b-prev').onclick = () => { location.hash = `#/lesson/${id}/${stepIdx - 1}`; };
  document.getElementById('b-next')?.addEventListener('click', () => { location.hash = `#/lesson/${id}/${stepIdx + 1}`; });
  document.getElementById('b-finish')?.addEventListener('click', () => {
    if (store.get().done[id]) { location.hash = nextLesson ? `#/lesson/${nextLesson.id}/0` : '#/'; return; }
    const t = quizState.total.size;
    const a = Object.keys(quizState.answers).length;
    if (t && a < t) { toast(`Avval testdagi barcha savollarga javob bering (${a}/${t})`); return; }
    const correct = Object.values(quizState.answers).filter(Boolean).length;
    const score = t ? correct / t : 1;
    const xp = XP_PER_LESSON + correct * XP_PER_CORRECT;
    const first = store.completeLesson(id, score, xp);
    if (first) toast(`🎉 Dars tugatildi! +${xp} XP ${t ? `(test: ${correct}/${t})` : ''}`, 'gold');
    const m = lesson.module;
    if (m.lessons.every((l) => store.get().done[l.id]) && store.addBadge(m.id)) {
      setTimeout(() => toast(`🏅 Yangi nishon: ${m.icon} "${esc(m.title)}" moduli tugatildi!`, 'gold'), 600);
    }
    if (id === 'm7-l4' && score >= 0.8) setTimeout(() => toast('🎓 Tabriklaymiz! Siz "Fintech arxitektori" nishonini oldingiz!', 'gold'), 1200);
    location.hash = nextLesson ? `#/lesson/${nextLesson.id}/0` : '#/';
  });
}

// ---------------- Marshrutlash ----------------
function route() {
  disposeActive();
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  if (parts[0] === 'lesson') {
    renderNav(parts[1]);
    renderLesson(parts[1], +parts[2] || 0);
  } else {
    renderNav(null);
    renderHome();
  }
  renderPlayer();
}

store.subscribe(() => renderPlayer());
window.addEventListener('hashchange', route);
document.querySelector('.brand').onclick = () => { location.hash = '#/'; };
document.getElementById('btn-settings').onclick = showSettings;
window.addEventListener('keydown', (e) => {
  if (e.target.matches('input, select, textarea') || document.querySelector('.scene-wrap.fullscreen') || document.querySelector('.modal-back')) return;
  const m = location.hash.match(/^#\/lesson\/([^/]+)\/(\d+)/);
  if (!m) return;
  if (e.key === 'PageDown') document.getElementById('b-next')?.click();
  if (e.key === 'PageUp') document.getElementById('b-prev')?.click();
});
route();
initUpdater();
