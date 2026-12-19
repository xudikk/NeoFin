// "O'z fintechingni qur" — ekran: boshlash, oy qarorlari, qurilmalar, hodisalar, yakun.
import * as E from './engine.js';
import { EVENTS, eventById } from './events.js';
import { flowList, mountFlow } from './flows.js';
import { esc, modal, toast } from '../util.js';
import { store } from '../state.js';
import { lessonById } from '../content/index.js';

const KEY = 'neofin.sim.v1';
const load = () => { try { const c = JSON.parse(localStorage.getItem(KEY)); return c && c.v === 1 ? c : null; } catch { return null; } };
const save = (c) => { localStorage.setItem(KEY, JSON.stringify(c)); window.dispatchEvent(new Event('neofin:sim')); };
export const simSummary = () => { const c = load(); return c ? { month: c.month, over: !!c.over, name: c.name } : null; };

let disposeFlow = null;
const stopFlow = () => { disposeFlow?.(); disposeFlow = null; };
export function disposeSim() { stopFlow(); }

const flowById = (c, id) => flowList(c ? c.name : 'MiniPay').find((f) => f.id === id);

export function showFlow(c, id) {
  const f = flowById(c, id);
  if (!f) return;
  stopFlow();
  modal(`<h2>${f.icon} Pul yo'li: ${esc(f.title)}</h2><div class="flow-host"></div>
    <div class="row-btns"><button class="ghost" data-x="lesson">📖 Batafsil darsda</button><button class="primary" data-x="close">Tushunarli</button></div>`, (m, close) => {
    m.classList.add('wide');
    disposeFlow = mountFlow(m.querySelector('.flow-host'), f);
    const done = () => { stopFlow(); close(); };
    m.querySelector('[data-x="close"]').onclick = done;
    m.querySelector('[data-x="lesson"]').onclick = () => { openLesson(f.lesson); done(); };
    m.parentElement.addEventListener('click', (e) => { if (e.target === m.parentElement) stopFlow(); });
  });
}

function openLesson(id) {
  if (!id) return;
  store.unlockLessons([id]);
  location.hash = `#/lesson/${id}/0`;
}

// ---------- Maslahatchi: eng muhim bitta maslahat ----------
function advice(c, last) {
  const fixed = E.monthlyFixed(c) + c.marketing;
  if (last && last.profit < 0 && c.cash < -last.profit * 3) return `⚠️ Pul ${Math.max(1, Math.floor(c.cash / -last.profit))} oyga yetadi. Marketingni kamaytiring yoki sarmoya toping.`;
  if (last && last.revenue > 0 && last.fraud > last.revenue * 0.35) return '🦹 Firibgarlik daromadingizning katta qismini yeyapti. SMS-kod, KYC yoki antifrod quring.';
  if (!c.built.license && c.users > 3000) return '🏛 Mijozlar ko\'paydi: litsenziyasiz ishlash xavfli, regulyator tekshiruvi kelishi mumkin.';
  if (c.fee < 0.6 && c.users > 2000) return '🪙 Komissiya juda past: har to\'lovdan deyarli daromad qolmaydi, firibgarlik zarari esa o\'zgarmaydi.';
  if (c.fee > 2) return '💸 Komissiya baland: mijozlar kamroq keladi va tezroq ketadi.';
  if (c.trust < 45) return '🤝 Ishonch past: mijozlar ketmoqda. Qo\'llab-quvvatlash va xavfsizlikka e\'tibor bering.';
  if (!c.built.qr && c.month >= 3) return '🔳 QR to\'lov yangi mijozlar oqimini va do\'kon komissiyasini beradi.';
  if (c.cash > fixed * 6 && c.marketing < 60) return '📣 Pul yetarli: marketingni oshirib, tezroq o\'sish mumkin.';
  return '✅ Yaxshi ketyapti. Har oyda raqamlarni kuzating: daromad xarajatdan tez o\'sishi kerak.';
}

// ---------- Asosiy chizish ----------
export function renderSim($main) {
  stopFlow();
  const c = load();
  if (!c) return renderStart($main);
  if (c.over) return renderEnd($main, c);
  const last = c.lastReport || null;
  const forecast = (() => {
    const t = JSON.parse(JSON.stringify(c)); t.seed = 1;
    const r = E.endMonth(t, null);
    return r;
  })();
  const bar = (v, cls = '') => `<div class="sim-bar ${cls}"><i style="width:${Math.round(v)}%"></i></div>`;
  $main.innerHTML = `
  <div class="page sim">
    <div class="sim-head">
      <div><h1>🏢 ${esc(c.name)}</h1><div class="muted small">${c.month}-oy / ${E.MONTHS} · to'lov xizmati</div></div>
      <div class="sim-head-btns"><button class="small" id="sim-flows">📽 Pul yo'li</button><button class="small ghost" id="sim-reset">↺ Yangi o'yin</button></div>
    </div>
    <div class="sim-kpis">
      <div><span>💰 Kassa</span><b class="${c.cash < 60 ? 'bad' : ''}">${E.fmtM(c.cash)}</b></div>
      <div><span>👥 Mijozlar</span><b>${c.users.toLocaleString('ru-RU')}</b></div>
      <div><span>🤝 Ishonch</span><b>${Math.round(c.trust)}</b>${bar(c.trust, c.trust < 45 ? 'bad' : '')}</div>
      <div><span>🏛 Regulyator</span><b>${Math.round(c.compliance)}</b>${bar(c.compliance, c.compliance < 30 ? 'bad' : '')}</div>
      <div><span>📊 Ulushingiz</span><b>${Math.round(c.share)}%</b></div>
    </div>
    <div class="sim-tip">${advice(c, last)}</div>
    <div class="sim-cols">
      <section class="sim-panel">
        <h3>Bu oy qarorlari</h3>
        <label class="sim-range"><span>Komissiya: <b id="v-fee">${c.fee.toFixed(1)}%</b></span>
          <input type="range" id="in-fee" min="0.3" max="3" step="0.1" value="${c.fee}">
          <small class="muted">Har o'tkazmadan olinadigan haq. Kam — mijoz ko'p, daromad oz. Ko'p — aksincha.</small></label>
        <label class="sim-range"><span>Marketing: <b id="v-mkt">${E.fmtM(c.marketing)}</b> / oy</span>
          <input type="range" id="in-mkt" min="0" max="300" step="5" value="${c.marketing}">
          <small class="muted">Reklama yangi mijozlar olib keladi.</small></label>
        <div class="sim-forecast" id="forecast">${forecastHtml(forecast)}</div>
        <button class="primary big" id="sim-next">Oyni yakunlash ▶</button>
        ${last ? reportHtml(last) : '<p class="muted small">Birinchi oy: komissiya va marketingni tanlang, keyin "Oyni yakunlash"ni bosing. O\'ngda kompaniyangizga qurilmalar qo\'shishingiz mumkin.</p>'}
      </section>
      <section class="sim-panel">
        <h3>Qurish <span class="muted small">(bir martalik narx · oylik xarajat)</span></h3>
        <div class="sim-feats">${E.FEATURES.map((f) => featHtml(c, f)).join('')}</div>
      </section>
    </div>
    ${c.history.length > 1 ? `<section class="sim-panel"><h3>Tarix</h3>${chartHtml(c)}</section>` : ''}
    ${c.journal.length ? `<section class="sim-panel"><h3>Jurnal</h3><div class="sim-journal">${c.journal.slice(0, 12).map((j) => `<div><span class="muted">${j.month}-oy</span> ${j.icon} <b>${esc(j.title)}</b>${j.choice ? ` → ${esc(j.choice)}` : ''}<div class="muted small">${esc(j.result)}</div></div>`).join('')}</div></section>` : ''}
  </div>`;

  const $ = (s) => $main.querySelector(s);
  const refreshForecast = () => {
    const t = JSON.parse(JSON.stringify(c)); t.seed = 1;
    $('#forecast').innerHTML = forecastHtml(E.endMonth(t, null));
  };
  $('#in-fee').oninput = (e) => { c.fee = +e.target.value; $('#v-fee').textContent = c.fee.toFixed(1) + '%'; refreshForecast(); save(c); };
  $('#in-mkt').oninput = (e) => { c.marketing = +e.target.value; $('#v-mkt').textContent = E.fmtM(c.marketing); refreshForecast(); save(c); };
  $('#sim-reset').onclick = () => modal(`<h2>Yangi o'yin?</h2><p>${esc(c.name)} yopiladi va hammasi boshidan boshlanadi.</p><div class="row-btns"><button class="ghost" data-x="no">Yo'q</button><button class="danger" data-x="yes">Ha, boshidan</button></div>`, (m, close) => {
    m.querySelector('[data-x="no"]').onclick = close;
    m.querySelector('[data-x="yes"]').onclick = () => { localStorage.removeItem(KEY); window.dispatchEvent(new Event('neofin:sim')); close(); renderSim($main); };
  });
  $('#sim-flows').onclick = () => showFlowMenu(c);
  $main.querySelectorAll('[data-build]').forEach((b) => b.onclick = () => {
    const f = E.featureById(b.dataset.build);
    if (!E.build(c, f.id)) { toast('Pul yetmaydi'); return; }
    store.unlockLessons([f.lesson]);
    save(c); toast(`${f.icon} ${f.title} qurildi`, 'ok');
    renderSim($main);
  });
  $main.querySelectorAll('[data-flow]').forEach((b) => b.onclick = () => showFlow(c, b.dataset.flow));
  $main.querySelectorAll('[data-lesson]').forEach((b) => b.onclick = () => openLesson(b.dataset.lesson));
  $('#sim-next').onclick = () => {
    const rep = E.endMonth(c, EVENTS);
    c.lastReport = rep;
    save(c);
    if (c.event) return showEvent($main, c);
    renderSim($main);
    $main.querySelector('.sim-report')?.classList.add('flash');
  };
  if (c.event) showEvent($main, c);
}

function forecastHtml(r) {
  return `<span class="muted small">Taxminan shu oy:</span> <b>+${r.gained.toLocaleString('ru-RU')}</b> mijoz · daromad <b>${E.fmtM(r.revenue)}</b> · foyda <b class="${r.profit < 0 ? 'bad' : 'good'}">${E.fmtM(r.profit)}</b>`;
}

function reportHtml(r) {
  const row = (k, v, cls = '') => `<tr><td>${k}</td><td class="${cls}">${v}</td></tr>`;
  return `<div class="sim-report"><div class="muted small">${r.month}-oy hisoboti</div><table>
    ${row('👥 Yangi / ketgan mijozlar', `+${r.gained.toLocaleString('ru-RU')} / −${r.lost.toLocaleString('ru-RU')}`)}
    ${row('🔄 To\'lovlar aylanmasi', E.fmtM(r.volume))}
    ${row('💵 Daromad (komissiya)', E.fmtM(r.revenue), 'good')}
    ${row('🦹 Firibgarlik zarari', '−' + E.fmtM(r.fraud), r.fraud > r.revenue * 0.35 ? 'bad' : '')}
    ${row('👩‍💻 Jamoa va qurilmalar', '−' + E.fmtM(r.fixed))}
    ${row('🖥 Server, SMS (har mijozga)', '−' + E.fmtM(r.infra))}
    ${row('📣 Marketing', '−' + E.fmtM(r.marketing))}
    ${r.cashback ? row('🎁 Keshbek', '−' + E.fmtM(r.cashback)) : ''}
    ${r.safeguard ? row('🔒 Bank (himoyalangan hisob)', '−' + E.fmtM(r.safeguard)) : ''}
    ${row('<b>Foyda</b>', `<b>${E.fmtM(r.profit)}</b>`, r.profit < 0 ? 'bad' : 'good')}
  </table></div>`;
}

function featHtml(c, f) {
  const built = !!c.built[f.id];
  return `<div class="sim-feat ${built ? 'built' : ''}">
    <div class="sim-feat-top"><span class="ic">${f.icon}</span><div><b>${esc(f.title)}</b><div class="muted small">${f.cost ? E.fmtM(f.cost) : 'bepul'}${f.monthly ? ` · ${E.fmtM(f.monthly)}/oy` : ''}</div></div>
      ${built ? '<span class="ok-pill">✔</span>' : `<button class="small" data-build="${f.id}" ${c.cash < f.cost ? 'disabled' : ''}>Qurish</button>`}</div>
    <div class="small">${esc(f.desc)}</div>
    <div class="small sim-eff">${esc(f.effect)}</div>
    <div class="sim-feat-links">${f.flow ? `<a href="#" data-flow="${f.flow}" onclick="return false">📽 Pul yo'li</a>` : ''}<a href="#" data-lesson="${f.lesson}" onclick="return false">📖 ${esc(lessonById(f.lesson)?.title || 'Dars')}</a></div>
  </div>`;
}

function chartHtml(c) {
  const h = c.history.slice(-24), W = 600, H = 120, n = h.length;
  const maxU = Math.max(1, ...h.map((x) => x.users)), maxC = Math.max(1, ...h.map((x) => Math.abs(x.cash)));
  const bw = W / n;
  const bars = h.map((x, i) => `<rect x="${i * bw + 2}" y="${H - (x.users / maxU) * (H - 10)}" width="${bw - 4}" height="${(x.users / maxU) * (H - 10)}" rx="3" fill="rgba(59,130,246,.55)"><title>${x.month}-oy: ${x.users} mijoz</title></rect>`).join('');
  const pts = h.map((x, i) => `${i * bw + bw / 2},${H - (Math.max(0, x.cash) / maxC) * (H - 10)}`).join(' ');
  return `<svg viewBox="0 0 ${W} ${H}" class="sim-chart" preserveAspectRatio="none">${bars}<polyline points="${pts}" fill="none" stroke="#2ee6a6" stroke-width="2.5"/></svg>
    <div class="muted small"><span style="color:#3b82f6">■</span> mijozlar · <span style="color:#2ee6a6">━</span> kassa</div>`;
}

function showFlowMenu(c) {
  const fl = flowList(c.name);
  modal(`<h2>📽 Pul yo'li</h2><p class="muted">Har bir jarayonda pul va xabarlar qaysi yo'ldan yurishini qadam-baqadam ko'ring.</p>
    <div class="flow-menu">${fl.map((f) => `<button data-f="${f.id}">${f.icon} ${esc(f.title)}</button>`).join('')}</div>
    <div class="row-btns"><button class="ghost" data-x="close">Yopish</button></div>`, (m, close) => {
    m.querySelector('[data-x="close"]').onclick = close;
    m.querySelectorAll('[data-f]').forEach((b) => b.onclick = () => { close(); showFlow(c, b.dataset.f); });
  });
}

function showEvent($main, c) {
  const ev = eventById(c.event);
  if (!ev) { c.event = null; save(c); return renderSim($main); }
  const choices = ev.choices.map((ch, i) => ({ ch, i })).filter(({ ch }) => !ch.when || ch.when(c));
  const close = modal(`<div class="sim-ev"><div class="muted small">${c.month - 1}-oy oxiri · hodisa</div><h2>${ev.icon} ${esc(ev.title)}</h2>
    <p>${esc(ev.text(c))}</p>
    <div class="sim-choices">${choices.map(({ ch, i }) => `<button data-i="${i}">${esc(ch.label)}</button>`).join('')}</div></div>`, (m) => {
    m.querySelectorAll('[data-i]').forEach((b) => b.onclick = () => {
      const out = E.applyChoice(c, ev, +b.dataset.i);
      if (ev.lesson) store.unlockLessons([ev.lesson]);
      save(c);
      close();
      showOutcome($main, c, ev, out);
    });
  }, { sticky: true }); // hodisani tanlovsiz yopib bo'lmaydi
}

function showOutcome($main, c, ev, out) {
  const lesson = ev.lesson && lessonById(ev.lesson);
  modal(`<div class="sim-ev"><h2>${ev.icon} Natija</h2><p>${esc(out.text || '')}</p>
    <div class="sim-why"><b>💡 Nega shunday?</b><p>${esc(ev.explain)}</p>${ev.learn ? `<div class="small muted">📘 Yangi bilim kartasi: <b>${esc(ev.learn)}</b></div>` : ''}</div>
    <div class="row-btns">${ev.flow ? '<button data-x="flow">📽 Pul yo\'lini ko\'rish</button>' : ''}${lesson ? `<button class="ghost" data-x="lesson">📖 ${esc(lesson.title)}</button>` : ''}<button class="primary" data-x="go">Davom etish</button></div></div>`, (m, close) => {
    const go = () => { close(); renderSim($main); };
    m.querySelector('[data-x="go"]').onclick = go;
    m.querySelector('[data-x="flow"]')?.addEventListener('click', () => { go(); showFlow(c, ev.flow); });
    m.querySelector('[data-x="lesson"]')?.addEventListener('click', () => { close(); openLesson(ev.lesson); });
    m.parentElement.addEventListener('click', (e) => { if (e.target === m.parentElement) renderSim($main); });
    if (out.flow && ev.flow) { go(); showFlow(c, ev.flow); }
  });
}

function renderStart($main) {
  $main.innerHTML = `
  <div class="page sim">
    <section class="hero">
      <h1>O'z fintech kompaniyangizni quring</h1>
      <p>Sizda 300 mln so'm va to'lov ilovasi g'oyasi bor. 24 oy ichida uni mamlakatdagi eng yaxshi to'lov xizmatiga aylantiring: komissiya, reklama, xavfsizlik va regulyator bo'yicha qarorlar sizdan.</p>
      <label class="sim-name">Kompaniya nomi <input id="sim-name" maxlength="24" value="MiniPay"></label>
      <div class="hero-actions"><button class="primary big" id="sim-start">🚀 Boshlash</button><button id="sim-flows0">📽 Avval pul yo'lini ko'rish</button></div>
    </section>
    <div class="how">
      <div><b>1. Qaror qiling</b><span>Har oy komissiya va marketingni tanlang, kerakli tizimlarni quring.</span></div>
      <div><b>2. Hodisalarga javob bering</b><span>Firibgarlar, server yiqilishi, Markaziy bank tekshiruvi, investorlar...</span></div>
      <div><b>3. Nega shunday ekanini ko'ring</b><span>Har qarordan keyin qisqa izoh va "Pul yo'li" animatsiyasi: haqiqiy fintech qanday ishlaydi.</span></div>
    </div>
  </div>`;
  $main.querySelector('#sim-start').onclick = () => {
    const name = ($main.querySelector('#sim-name').value || '').trim().slice(0, 24) || 'MiniPay';
    save(E.newCompany(name));
    renderSim($main);
  };
  $main.querySelector('#sim-flows0').onclick = () => showFlowMenu({ name: ($main.querySelector('#sim-name').value || 'MiniPay').trim() || 'MiniPay' });
}

function renderEnd($main, c) {
  const v = E.valuation(c);
  const rank = c.over.reason === 'done' ? E.rankFor(v) : { icon: c.over.reason === 'closed' ? '🚫' : '💀', title: c.over.reason === 'closed' ? 'Faoliyat to\'xtatildi' : 'Bankrot' };
  const best = store.get().simBest || 0;
  const mine = c.over.reason === 'done' ? v * c.share / 100 : 0;
  if (mine > best) store.setSimBest(Math.round(mine));
  $main.innerHTML = `
  <div class="page sim">
    <section class="hero sim-end">
      <div class="sim-rank">${rank.icon}</div>
      <h1>${esc(c.name)}: ${esc(rank.title)}</h1>
      <p>${esc(c.over.text)}</p>
      <div class="sim-kpis">
        <div><span>Oylar</span><b>${c.history.length}</b></div>
        <div><span>👥 Mijozlar</span><b>${c.users.toLocaleString('ru-RU')}</b></div>
        ${c.over.reason === 'done' ? `<div><span>🏷 Kompaniya bahosi</span><b>${E.fmtM(v)}</b></div><div><span>📊 Sizning ulushingiz</span><b>${Math.round(c.share)}% = ${E.fmtM(mine)}</b></div>` : ''}
        <div><span>🏆 Eng yaxshi natija</span><b>${E.fmtM(Math.max(best, mine))}</b></div>
      </div>
      <div class="hero-actions"><button class="primary big" id="sim-again">↺ Qaytadan o'ynash</button></div>
    </section>
    ${c.learned.length ? `<section class="sim-panel"><h3>📘 O'rganganlaringiz</h3><div class="chips">${c.learned.map((t) => `<span class="chip">${esc(t)}</span>`).join('')}</div></section>` : ''}
    ${c.lessons.length ? `<section class="sim-panel"><h3>📖 Siz uchun ochilgan darslar</h3><div class="sim-journal">${c.lessons.map((id) => lessonById(id)).filter(Boolean).map((l) => `<div><a href="#/lesson/${l.id}/0">${l.icon} ${esc(l.title)}</a></div>`).join('')}</div></section>` : ''}
  </div>`;
  $main.querySelector('#sim-again').onclick = () => { localStorage.removeItem(KEY); window.dispatchEvent(new Event('neofin:sim')); renderSim($main); };
}
