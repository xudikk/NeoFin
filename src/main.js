// NeoFin — ilova kirish nuqtasi: marshrutlash (hash router), yon panel, bosh sahifa, darslar, sozlamalar.
import { MODULES, LESSONS, lessonById, XP_PER_LESSON, XP_PER_CORRECT } from './content/index.js';
import { store, levelInfo } from './state.js';
import { renderBlock, disposeActive } from './lesson.js';
import { esc, toast, modal, isTauri, RELEASES_URL } from './util.js';
import { initUpdater } from './updater.js';
import { MISSIONS, allCards } from './game/missions.js';
import { renderSim, disposeSim, simSummary, showFlow } from './sim/ui.js';
import { flowList } from './sim/flows.js';

let game = null; // faol o'yin (sahifa almashganda yo'q qilinadi)
let routeSeq = 0; // tez almashganda eski (kech yuklangan) o'yin ochilib qolmasligi uchun
const missionUnlocked = (i) => store.get().settings.unlockAll || i === 0 || !!store.get().missions[MISSIONS[i - 1].id];

const $main = document.getElementById('main');
const $nav = document.getElementById('nav');
const $player = document.getElementById('player-card');

// ---------------- Qulf mantiqi ----------------
function isUnlocked(lesson) {
  const s = store.get();
  if (s.settings.unlockAll) return true;
  const idx = LESSONS.findIndex((l) => l.id === lesson.id);
  return idx === 0 || !!s.done[LESSONS[idx - 1].id] || !!s.done[lesson.id] || s.simLessons.includes(lesson.id);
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
  document.getElementById('topbar-xp').textContent = `${lv.level}-daraja · ${s.xp} XP`;
}

function renderNav(currentId) {
  const s = store.get();
  const stars = Object.values(s.missions).reduce((a, m) => a + m.stars, 0);
  const sim = simSummary();
  $nav.innerHTML = `<div class="nav-game ${currentId === 'fintech' ? 'active' : ''}" data-go="fintech" style="background:rgba(59,130,246,.12);border-color:rgba(59,130,246,.45)">🏢 <span><b>Fintech quruvchi</b><br><small>${sim ? (sim.over ? 'O\'yin tugagan' : `${esc(sim.name)} · ${sim.month}-oy`) : 'Kompaniyangizni quring'}</small></span></div>
    <div class="nav-game ${currentId === 'game' ? 'active' : ''}" data-go="game">🎮 <span><b>3D o'yin: Pulning yo'li</b><br><small>${Object.keys(s.missions).length}/${MISSIONS.length} bob · ${stars}★</small></span></div>
    <div class="nav-game ${currentId === 'cards' ? 'active' : ''}" data-go="cards" style="background:rgba(251,191,36,.1);border-color:rgba(251,191,36,.4)">📘 <span><b>Bilim kitobi</b><br><small>${s.cards.length}/${allCards().length} karta</small></span></div>
    <div class="nav-sep">📖 Darslik</div>` + MODULES.map((m, mi) => {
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
  $nav.querySelectorAll('.nav-game').forEach((el) => { el.onclick = () => { location.hash = '#/' + el.dataset.go; }; });
  $nav.querySelectorAll('.nav-lesson').forEach((el) => {
    el.onclick = () => { if (!el.classList.contains('locked')) location.hash = `#/lesson/${el.dataset.lesson}/0`; };
  });
  $nav.querySelector('.nav-lesson.active')?.scrollIntoView({ block: 'nearest' });
}

// ---------------- Bosh sahifa ----------------
const nextMission = () => {
  const s = store.get();
  const i = MISSIONS.findIndex((m) => !s.missions[m.id]);
  return i < 0 ? 0 : i;
};

function renderHome() {
  const s = store.get();
  const next = LESSONS.find((l) => !s.done[l.id]) || LESSONS[0];
  const last = s.lastLesson && lessonById(s.lastLesson);
  const resume = last && !s.done[last.id] ? last : next;
  const mi = nextMission();
  const played = Object.keys(s.missions).length;
  const allPlayed = played >= MISSIONS.length;
  const lessonsDone = Object.keys(s.done).length;
  const sim = simSummary();
  $main.innerHTML = `
    <div class="page">
      <section class="hero">
        <h1>O'z fintech kompaniyangizni quring. <span style="color:var(--accent)">Pul qanday ishlashini ko'ring.</span></h1>
        <p>Siz to'lov ilovasi asoschisisiz: komissiya, reklama, xavfsizlik va regulyator bo'yicha qaror qilasiz. Har qarordan keyin "Pul yo'li" animatsiyasi orqada aslida nima bo'layotganini ko'rsatadi.</p>
        <div class="hero-actions">
          <button class="primary big" id="go-sim">${sim && !sim.over ? `▶ Davom etish: ${esc(sim.name)}, ${sim.month}-oy` : '🚀 Kompaniyani boshlash'}</button>
          <button id="go-flows">📽 Pul yo'lini ko'rish</button>
        </div>
        <div class="muted small" style="margin-top:10px">24 oy · 10 ta tizim · 15 ta hodisa · har biri darslikdagi darsga bog'langan${s.simBest ? ` · eng yaxshi natijangiz: ${s.simBest >= 1000 ? (s.simBest / 1000).toFixed(1).replace('.', ',') + ' mlrd' : s.simBest + ' mln'} so'm` : ''}</div>
      </section>

      <h2>Yana nimalar bor</h2>
      <div class="how">
        <div class="how-link" id="go-game"><b>🎮 3D o'yin: Pulning yo'li</b><span>${allPlayed ? 'Barcha boblar o\'tilgan.' : played ? `Davom etish: ${MISSIONS[mi].icon} ${esc(MISSIONS[mi].title)}` : 'Kuryer bo\'lib banklar orasida pul olib yuring.'} (${played}/${MISSIONS.length} bob)</span></div>
        <div class="how-link" id="go-resume"><b>📖 Darslik</b><span>${lessonsDone || s.lastLesson ? 'Darsni davom ettirish.' : '7 modul, 27 dars, 3D sxemalar va testlar.'} (${lessonsDone}/${LESSONS.length} dars)</span></div>
        <div class="how-link" id="go-cards"><b>📘 Bilim kitobi</b><span>Yig'ilgan bilim kartalari: ${s.cards.length}/${allCards().length}.</span></div>
      </div>
      ${isTauri ? '' : `<p class="muted small">Natijalaringiz shu brauzerda saqlanadi. Internetsiz ishlatish uchun <a href="${RELEASES_URL}" target="_blank" rel="noopener">Windows, Mac, Linux yoki Android ilovasini</a> yuklab oling.</p>`}

      <h2>Darslik</h2>
      <p class="muted">Mavzular tartib bilan ochiladi. O'qituvchi ⚙ Sozlamalarda hammasini birdaniga ochishi mumkin · <a href="#" id="go-help">O'qituvchi uchun qo'llanma</a></p>
      <div class="grid-cards">
        ${MODULES.map((m, i) => {
          const pr = moduleProgress(m);
          const first = lessonById(m.lessons[0].id);
          const locked = !isUnlocked(first);
          return `<div class="mcard ${locked ? 'locked' : ''}" data-first="${first.id}" data-locked="${locked}">
            <div class="icon">${m.icon}</div>
            <div class="muted small">${i + 1}-modul · ${m.lessons.length} dars</div>
            <div class="t">${esc(m.title)}</div>
            <div class="d">${esc(m.desc)}</div>
            <div class="pbar"><i style="width:${pr.pct}%"></i></div>
          </div>`;
        }).join('')}
      </div>
    </div>`;
  document.getElementById('go-resume').onclick = () => { location.hash = `#/lesson/${resume.id}/${s.lastLesson === resume.id ? s.seenSteps[resume.id] ?? 0 : 0}`; };
  document.getElementById('go-game').onclick = () => { location.hash = allPlayed ? '#/game' : `#/play/${MISSIONS[mi].id}`; };
  document.getElementById('go-sim').onclick = () => { location.hash = '#/fintech'; };
  document.getElementById('go-cards').onclick = () => { location.hash = '#/cards'; };
  document.getElementById('go-flows').onclick = () => showFlowPicker();
  document.getElementById('go-help').onclick = (e) => { e.preventDefault(); showHelp(); };
  $main.querySelectorAll('.mcard').forEach((c) => {
    c.onclick = () => {
      if (c.dataset.locked === 'true') toast('🔒 Avval oldingi modulni tugating');
      else location.hash = `#/lesson/${c.dataset.first}/0`;
    };
  });
}

function showFlowPicker() {
  const name = simSummary()?.name || 'MiniPay';
  modal(`<h2>📽 Pul yo'li</h2><p class="muted">Pul va xabarlar qaysi yo'ldan yurishini qadam-baqadam ko'ring.</p>
    <div class="flow-menu">${flowList(name).map((f) => `<button data-f="${f.id}">${f.icon} ${esc(f.title)}</button>`).join('')}</div>`, (m, close) => {
    m.querySelectorAll('[data-f]').forEach((b) => b.onclick = () => { close(); showFlow({ name }, b.dataset.f); });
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
      <li><b>Telefonda:</b> chapdagi doira — yurish, ekranni barmoq bilan surish — atrofga qarash, ⏸ — pauza.</li>
      <li><b>Progress</b> har bir qurilmada alohida saqlanadi.</li>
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

// ---------------- Kuryer o'yini ----------------
function renderMissions() {
  const s = store.get();
  let part = null;
  const cards = MISSIONS.map((m, i) => {
    const r = s.missions[m.id];
    const open = missionUnlocked(i);
    const head = m.part !== part ? `${part ? '</div>' : ''}<div class="part-h">${esc(m.part)}</div><div class="grid-cards missions">` : '';
    part = m.part;
    return head + `<div class="mcard mission ${open ? '' : 'locked'}" data-id="${m.id}" data-open="${open}">
      <div class="row" style="justify-content:space-between"><span class="icon">${open ? m.icon : '🔒'}</span><span class="mstars">${'★'.repeat(r?.stars || 0)}<i>${'★'.repeat(3 - (r?.stars || 0))}</i></span></div>
      <div class="muted small">${i + 1}-bob${r ? ` · eng yaxshi: ${r.score} ball` : ''}</div>
      <div class="t">${esc(m.title)}</div>
      <div class="d">${m.brief.replace(/<[^>]+>/g, '').slice(0, 130)}…</div>
    </div>`;
  }).join('') + '</div>';
  $main.innerHTML = `
    <div class="page">
      <section class="hero game-hero">
        <div class="muted small" style="text-transform:uppercase;letter-spacing:1.5px">🎮 Kampaniya</div>
        <h1>Pulning yo'li</h1>
        <p>Pul Markaziy bankda paydo bo'lishidan boshlab, bank orqali sizning kartangizga, do'konga, chet elga va oxirida aksiyalar bozorigacha boradi. Har bir bobda binolarga borib odamlar bilan suhbatlashasiz, paket tashiysiz, 3D pul oqimini kuzatasiz va <b>kim qancha foyda olishini</b> ko'rasiz. Har bir suhbat — yangi <b>📘 bilim kartasi</b>.</p>
      </section>
      ${cards}
    </div>`;
  $main.querySelectorAll('.mission').forEach((c) => {
    c.onclick = () => {
      if (c.dataset.open !== 'true') { toast('🔒 Avval oldingi bobni bajaring'); return; }
      location.hash = `#/play/${c.dataset.id}`;
    };
  });
}

function renderCards() {
  const have = new Set(store.get().cards);
  const list = allCards();
  $main.innerHTML = `
    <div class="page">
      <h1>📘 Bilim kitobi</h1>
      <p class="muted">O'yindagi har bir suhbat va pul oqimi sizga yangi tushuncha beradi. To'plangan: <b>${list.filter((c) => have.has(c.term)).length}/${list.length}</b>. Yopiq kartalar o'yinda ochiladi.</p>
      ${MISSIONS.map((m) => {
        const cs = list.filter((c) => c.mission === m.id);
        if (!cs.length) return '';
        return `<div class="part-h">${m.icon} ${esc(m.title)}</div><div class="terms">${cs.map((c) => have.has(c.term)
          ? `<div class="kcard"><b>${esc(c.term)}</b><span>${esc(c.def)}</span></div>`
          : `<div class="kcard locked"><b>🔒 ${esc(c.term)}</b><span>"${esc(m.title)}" bobida ochiladi</span></div>`).join('')}</div>`;
      }).join('')}
    </div>`;
}

async function renderPlay(id, seq) {
  const idx = MISSIONS.findIndex((m) => m.id === id);
  if (idx < 0 || !missionUnlocked(idx)) { location.hash = '#/game'; return; }
  document.getElementById('app').classList.add('game-mode');
  $main.innerHTML = '<div class="game-host"><div class="loading">⏳ 3D shahar yuklanmoqda…</div></div>';
  // 3D dvigatel (three.js) faqat kerak bo'lganda yuklanadi — ilova tezroq ochiladi
  const { Game } = await import('./game/Game.js');
  if (seq !== routeSeq) return; // foydalanuvchi bu orada boshqa sahifaga o'tdi
  game = new Game($main.querySelector('.game-host'), id, {
    quality: store.get().settings.quality,
    onCard: (term) => { store.addCard(term); },
    onExit: () => { location.hash = '#/game'; },
    onLesson: (lessonId) => { location.hash = `#/lesson/${lessonId}/0`; },
    onRestart: (mid) => { if (location.hash === `#/play/${mid}`) route(); else location.hash = `#/play/${mid}`; },
    onComplete: (mid, stars, score) => {
      const r = store.completeMission(mid, stars, score, 100);
      const next = MISSIONS[idx + 1];
      return { xp: r.xp, next: next ? next.id : null };
    },
  });
  if (import.meta.env.DEV) window.__game = game; // faqat dev: test va debug uchun
}

// ---------------- Marshrutlash ----------------
function route() {
  const seq = ++routeSeq;
  document.getElementById('app').classList.remove('nav-open');
  disposeActive();
  disposeSim();
  if (game) { game.dispose(); game = null; }
  document.getElementById('app').classList.remove('game-mode');
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  if (parts[0] === 'fintech') {
    renderNav('fintech');
    renderSim($main);
  } else if (parts[0] === 'play') {
    renderPlay(parts[1], seq);
  } else if (parts[0] === 'cards') {
    renderNav('cards');
    renderCards();
  } else if (parts[0] === 'game') {
    renderNav('game');
    renderMissions();
  } else if (parts[0] === 'lesson') {
    renderNav(parts[1]);
    renderLesson(parts[1], +parts[2] || 0);
  } else {
    renderNav(null);
    renderHome();
  }
  renderPlayer();
}

store.subscribe(() => renderPlayer());
// O'yin holati o'zgarsa, yon paneldagi "Fintech quruvchi" yozuvi yangilansin
window.addEventListener('neofin:sim', () => { if (location.hash.startsWith('#/fintech')) renderNav('fintech'); });
window.addEventListener('hashchange', route);
document.querySelectorAll('[data-go="home"]').forEach((el) => { el.onclick = () => { location.hash = '#/'; }; });
// Telefon: yon panel chapdan chiqadigan menyu bo'ladi
document.getElementById('btn-menu').onclick = () => document.getElementById('app').classList.toggle('nav-open');
document.getElementById('nav-shade').onclick = () => document.getElementById('app').classList.remove('nav-open');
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
