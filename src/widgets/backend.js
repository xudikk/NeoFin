// Backend muammolari: idempotency va race condition
import { fmtNum, sleep } from '../util.js';

export function mountIdempotency(host) {
  host.innerHTML = `
    <div class="widget">
      <div class="widget-title">🔁 Idempotency laboratoriyasi</div>
      <div class="widget-sub">Mijozning interneti yomon: server javoblari ko'pincha yo'qoladi va ilova so'rovni avtomatik qayta yuboradi. "To'lash"ni bosing va hisobdan necha marta pul yechilishini kuzating.</div>
      <div class="row">
        <label class="row"><input type="checkbox" class="cb-key"> <b>Idempotency-Key</b> ishlatish</label>
        <label class="row small">Javob yo'qolish ehtimoli <input type="range" class="rng" min="0" max="0.9" step="0.1" value="0.6" style="width:110px"> <b class="pv">60%</b></label>
        <button class="primary b-pay">💳 100 000 so'm to'lash</button>
        <button class="small ghost b-reset">↺</button>
      </div>
      <div class="row" style="margin-top:12px">
        <div class="stat"><div class="l">Mijoz hisobi</div><div class="v bal">500 000</div></div>
        <div class="stat"><div class="l">Mijoz necha marta bosdi</div><div class="v clicks">0</div></div>
        <div class="stat"><div class="l">Server necha marta pul yechdi</div><div class="v charges">0</div></div>
      </div>
      <div class="log" style="margin-top:12px"></div>
    </div>`;
  const $ = (s) => host.querySelector(s);
  let bal = 500000, clicks = 0, charges = 0, busy = false;
  const seen = new Map();
  const log = (t, cls = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = t; $('.log').prepend(d); };
  $('.rng').oninput = () => { $('.pv').textContent = Math.round($('.rng').value * 100) + '%'; };
  $('.b-reset').onclick = () => { bal = 500000; clicks = 0; charges = 0; seen.clear(); $('.log').innerHTML = ''; upd(); };
  const upd = () => { $('.bal').textContent = fmtNum(bal); $('.clicks').textContent = clicks; $('.charges').textContent = charges; $('.charges').className = 'v ' + (charges > clicks ? 'bad' : 'ok'); };

  function server(key) {
    if (key && seen.has(key)) { log(`&nbsp;&nbsp;🖥 Server: kalit <code>${key}</code> avval ko'rilgan → saqlangan javob qaytarildi, pul yechilmadi`, 'ok'); return seen.get(key); }
    if (bal < 100000) { log('&nbsp;&nbsp;🖥 Server: mablag\' yetarli emas', 'bad'); return { ok: false }; }
    bal -= 100000; charges++; upd();
    const r = { ok: true, id: 'tr_' + Math.random().toString(36).slice(2, 7) };
    log(`&nbsp;&nbsp;🖥 Server: −100 000 so'm yechildi (${r.id})`, charges > clicks ? 'bad' : '');
    if (key) seen.set(key, r);
    return r;
  }

  $('.b-pay').onclick = async () => {
    if (busy) return; busy = true; $('.b-pay').disabled = true;
    clicks++; upd();
    const useKey = $('.cb-key').checked;
    const key = useKey ? Math.random().toString(16).slice(2, 8) : null;
    log(`📱 Mijoz "To'lash"ni bosdi ${useKey ? `(Idempotency-Key: <code>${key}</code>)` : '(kalitsiz)'}`);
    for (let attempt = 1; attempt <= 3; attempt++) {
      await sleep(450);
      log(`&nbsp;📡 So'rov #${attempt} yuborildi`);
      await sleep(350);
      const r = server(key);
      await sleep(350);
      if (Math.random() >= +$('.rng').value || attempt === 3) {
        log(`&nbsp;📱 Javob keldi: ${r.ok ? '✅ To\'landi' : '❌ Rad'}`);
        break;
      }
      log('&nbsp;⏱ Javob yo\'qoldi (timeout) → ilova qayta urinadi…', 'warnc');
    }
    if (charges > clicks) log(`🚨 Mijoz ${clicks} marta bosdi, lekin ${charges} marta to'ladi! Ertaga call-markaz shikoyatga to'ladi.`, 'bad');
    busy = false; $('.b-pay').disabled = false;
  };
  upd();
}

export function mountRace(host) {
  host.innerHTML = `
    <div class="widget">
      <div class="widget-title">⚡ Race condition: bir vaqtda ikki so'rov</div>
      <div class="widget-sub">Hisobda <b>100 000</b> so'm. Ikki so'rov (masalan, ikki qurilmadan) bir vaqtning o'zida <b>80 000</b> dan yechmoqchi. Ikkalasi ham o'tib ketsa — bank 60 000 zarar ko'radi.</div>
      <div class="row">
        <select class="mode">
          <option value="naive">1) Oddiy kod: o'qish → tekshirish → yozish</option>
          <option value="lock">2) SELECT … FOR UPDATE (qator qulfi)</option>
          <option value="atomic">3) Atomar UPDATE … WHERE balance >= summa</option>
        </select>
        <button class="primary b-run">▶ Ishga tushirish</button>
      </div>
      <div class="col2" style="margin-top:12px">
        <div><b>So'rov A</b><div class="log la" style="min-height:150px"></div></div>
        <div><b>So'rov B</b><div class="log lb" style="min-height:150px"></div></div>
      </div>
      <pre class="code" style="margin-top:10px"></pre>
      <div class="res"></div>
    </div>`;
  const $ = (s) => host.querySelector(s);
  const CODE = {
    naive: `<span class="c">-- har bir so'rov alohida:</span>\nbalance = <span class="k">SELECT</span> balance <span class="k">FROM</span> accounts <span class="k">WHERE</span> id = 1;\n<span class="k">if</span> balance >= 80000:\n    <span class="k">UPDATE</span> accounts <span class="k">SET</span> balance = <span class="n">{balance - 80000}</span> <span class="k">WHERE</span> id = 1;`,
    lock: `<span class="k">BEGIN</span>;\nbalance = <span class="k">SELECT</span> balance <span class="k">FROM</span> accounts <span class="k">WHERE</span> id = 1 <span class="k">FOR UPDATE</span>;  <span class="c">-- qator qulflanadi</span>\n<span class="k">if</span> balance >= 80000: <span class="k">UPDATE</span> accounts <span class="k">SET</span> balance = balance - 80000 <span class="k">WHERE</span> id = 1;\n<span class="k">COMMIT</span>;  <span class="c">-- qulf ochiladi</span>`,
    atomic: `<span class="k">UPDATE</span> accounts <span class="k">SET</span> balance = balance - 80000\n<span class="k">WHERE</span> id = 1 <span class="k">AND</span> balance >= 80000;\n<span class="c">-- o'zgargan qatorlar soni 0 bo'lsa → "mablag' yetarli emas"</span>`,
  };
  const showCode = () => { $('.code').innerHTML = CODE[$('.mode').value]; };
  $('.mode').onchange = showCode; showCode();

  $('.b-run').onclick = async () => {
    const mode = $('.mode').value;
    $('.b-run').disabled = true; $('.la').innerHTML = ''; $('.lb').innerHTML = ''; $('.res').innerHTML = '';
    let db = 100000, withdrawn = 0;
    const L = (side, t, cls = '') => { const d = document.createElement('div'); d.className = cls; d.innerHTML = t; $(side === 'A' ? '.la' : '.lb').append(d); };
    const step = () => sleep(700);
    if (mode === 'naive') {
      const a = db; L('A', `SELECT → ${fmtNum(a)}`); await step();
      const b = db; L('B', `SELECT → ${fmtNum(b)}`); await step();
      L('A', `${fmtNum(a)} ≥ 80 000 ✓`); await step();
      L('B', `${fmtNum(b)} ≥ 80 000 ✓ (eski qiymatni ko'rmoqda!)`, 'warnc'); await step();
      db = a - 80000; withdrawn += 80000; L('A', `UPDATE balance = ${fmtNum(db)} · 💵 80 000 berildi`); await step();
      db = b - 80000; withdrawn += 80000; L('B', `UPDATE balance = ${fmtNum(db)} · 💵 80 000 berildi`, 'bad'); await step();
    } else if (mode === 'lock') {
      L('A', 'BEGIN; SELECT … FOR UPDATE → 100 000 🔒'); await step();
      L('B', 'BEGIN; SELECT … FOR UPDATE → ⏳ kutyapti (qator qulflangan)', 'warnc'); await step();
      db -= 80000; withdrawn += 80000; L('A', `UPDATE → ${fmtNum(db)}; COMMIT 🔓 · 💵 80 000`); await step();
      L('B', `…qulf ochildi → SELECT → ${fmtNum(db)}`); await step();
      L('B', `${fmtNum(db)} < 80 000 → ROLLBACK, "mablag' yetarli emas"`, 'ok'); await step();
    } else {
      L('A', 'UPDATE … WHERE balance >= 80000'); L('B', 'UPDATE … WHERE balance >= 80000'); await step();
      db -= 80000; withdrawn += 80000; L('A', `1 qator o'zgardi → balance ${fmtNum(db)} · 💵 80 000`); await step();
      L('B', `0 qator o'zgardi (endi ${fmtNum(db)} < 80 000) → rad`, 'ok'); await step();
    }
    const bad = withdrawn > 100000;
    $('.res').innerHTML = `<div class="stat" style="margin-top:10px"><div class="l">Natija</div><div class="v ${bad ? 'bad' : 'ok'}">Berildi: ${fmtNum(withdrawn)} · Bazadagi balans: ${fmtNum(db)}</div></div>
      <p class="small" style="margin-top:8px">${bad ? '🚨 Hisobda 100 000 bor edi, lekin 160 000 berildi. Bazada esa 20 000 qolgan — ya\'ni zarar hech qayerda ko\'rinmaydi! Bunday xato ataylab ham ishlatiladi (bir vaqtda ko\'p so\'rov yuborish hujumi).' : '✅ Ma\'lumotlar bazasi darajasida himoya bor — ikkinchi so\'rov to\'g\'ri rad etildi.'}</p>`;
    $('.b-run').disabled = false;
  };
}

/** Navbat: ikki worker 6 ta to'lovni bajaradi. Takror ish pulni ikki marta yechishini ko'rsatadi. */
export function mountQueue(host) {
  host.innerHTML = `
    <div class="widget">
      <div class="row">
        <select class="mode" aria-label="Ish olish usuli">
          <option value="naive">1) Oddiy SELECT … LIMIT 1</option>
          <option value="skip">2) FOR UPDATE SKIP LOCKED</option>
        </select>
        <label class="row"><input type="checkbox" class="cb-crash"> A yiqilsin</label>
        <label class="row"><input type="checkbox" class="cb-dedupe"> Takrorni tekshirish</label>
        <button class="primary b-run">▶ Ishga tushirish</button>
      </div>
      <div class="row" style="margin-top:12px">
        <div class="stat"><div class="l">Tugagan ishlar</div><div class="v done">0 / 6</div></div>
        <div class="stat"><div class="l">Yechilishi kerak</div><div class="v">60 000</div></div>
        <div class="stat"><div class="l">Aslida yechildi</div><div class="v paid">0</div></div>
      </div>
      <div class="col2" style="margin-top:12px">
        <div><b>Worker A</b><div class="log la" style="min-height:150px"></div></div>
        <div><b>Worker B</b><div class="log lb" style="min-height:150px"></div></div>
      </div>
      <div class="res" role="status"></div>
    </div>`;
  const $ = (s) => host.querySelector(s);
  const controls = [...host.querySelectorAll('select, input, button')];
  $('.b-run').onclick = async () => {
    const skip = $('.mode').value === 'skip', crash = $('.cb-crash').checked, dedupe = $('.cb-dedupe').checked;
    const jobs = Array.from({ length: 6 }, (_, i) => ({ id: i + 1, s: 'QUEUED' })), charged = new Set();
    let paid = 0, alive = true;
    const log = (w, t, cls = '') => { const d = document.createElement('div'); d.className = cls; d.textContent = t; $(w === 'A' ? '.la' : '.lb').append(d); };
    const upd = () => { $('.done').textContent = `${jobs.filter((j) => j.s === 'DONE').length} / 6`; $('.paid').textContent = fmtNum(paid); $('.paid').className = `v paid ${paid > 60000 ? 'bad' : ''}`; };
    const charge = (w, j) => {
      if (dedupe && charged.has(j.id)) { log(w, `#${j.id}: avval yechilgan, o'tkazib yuborildi`, 'ok'); return; }
      const again = charged.has(j.id);
      charged.add(j.id); paid += 10000;
      log(w, `#${j.id}: −10 000 so'm${again ? ' (ikkinchi marta!)' : ''}`, again ? 'bad' : '');
    };
    controls.forEach((x) => { x.disabled = true; });
    $('.la').textContent = ''; $('.lb').textContent = ''; $('.res').textContent = ''; upd();
    while (jobs.some((j) => j.s === 'QUEUED')) {
      const free = jobs.filter((j) => j.s === 'QUEUED');
      const take = [alive && ['A', free[0]], ['B', skip && alive ? free[1] : free[0]]].filter((x) => x && x[1]);
      take.forEach(([w, j]) => { j.s = 'RUNNING'; log(w, `#${j.id} ishni oldi`); });
      await sleep(550);
      if (!host.isConnected) return;
      for (const [w, j] of take) {
        charge(w, j);
        if (w === 'A' && crash && j.id >= 3) { alive = false; j.lost = true; log('A', "Yiqildi: «tugadi» deb yozishga ulgurmadi", 'bad'); } else { j.s = 'DONE'; j.lost = false; }
      }
      upd();
      await sleep(450);
      if (!host.isConnected) return;
      // navbat tugagach, yiqilgan workerning muddati o'tgan ishi qayta ochiladi
      const lost = jobs.find((j) => j.lost && j.s === 'RUNNING');
      if (lost && !jobs.some((j) => j.s === 'QUEUED')) { lost.s = 'QUEUED'; lost.lost = false; log('B', `#${lost.id}: A ning muddati tugadi, ish yana ochiq`, 'warnc'); }
      else jobs.forEach((j) => { if (j.s === 'DONE') j.lost = false; });
    }
    const extra = paid - 60000;
    $('.res').innerHTML = extra ? `<p class="bad"><b>Ortiqcha ${fmtNum(extra)} so'm yechildi.</b> ${extra / 10000} ta ish ikki marta bajarildi.</p>` : "<p class=\"ok\"><b>To'g'ri: 60 000 so'm yechildi.</b> Har to'lov bir marta hisoblandi.</p>";
    controls.forEach((x) => { x.disabled = false; });
  };
}

// ---- testlar laboratoriyasi: kichik bank va haqiqatan ishlaydigan to'rtta test
function miniBank(bug) {
  const acc = { ali: 100, vali: 50, fee: 0 }, keys = new Set();
  let n = 0;
  return {
    acc, total: () => acc.ali + acc.vali + acc.fee,
    /** Generator: yield joyida boshqa so'rov aralashishi mumkin (faqat qulf unutilganda) */
    * transfer(from, to, sum, key = `k${n++}`) {
      if (bug !== 'key' && keys.has(key)) return 'takror';
      keys.add(key);
      const seen = acc[from];
      if (bug !== 'neg' && seen < sum + 1) return 'rad';
      if (bug === 'lock') yield;
      acc[from] = (bug === 'lock' ? seen : acc[from]) - sum - 1;
      acc[to] += sum;
      if (bug !== 'fee') acc.fee += 1;
      return 'ok';
    },
  };
}
const finish = (g) => { let r = g.next(); while (!r.done) r = g.next(); return r.value; };
const TESTS = [
  ["Oddiy: Ali Valiga 30 yubordi", (b) => { finish(b.transfer('ali', 'vali', 30)); return b.acc.ali === 69 && b.acc.vali === 80 ? '' : `Ali ${b.acc.ali}, Vali ${b.acc.vali}`; }],
  ['Invariant: 300 ta tasodifiy amal', (b) => {
    const t = b.total();
    for (let i = 1; i <= 300; i++) {
      const [f, to] = Math.random() < 0.5 ? ['ali', 'vali'] : ['vali', 'ali'];
      finish(b.transfer(f, to, 1 + Math.floor(Math.random() * 80)));
      if (b.total() !== t) return `${i}-amalda jami pul ${t} emas, ${b.total()} bo'ldi`;
      if (b.acc.ali < 0 || b.acc.vali < 0) return `${i}-amalda balans manfiy: ${Math.min(b.acc.ali, b.acc.vali)}`;
    }
    return '';
  }],
  ["Parallel: birga ikki marta 80 so'raldi", (b) => {
    const a = b.transfer('ali', 'vali', 80), c = b.transfer('ali', 'vali', 80);
    const rs = [a.next(), c.next()].map((r, i) => (r.done ? r.value : finish([a, c][i])));
    const ok = rs.filter((r) => r === 'ok').length;
    return ok === 1 ? '' : `100 dan ${ok} ta 80 lik o'tkazma o'tdi`;
  }],
  ["Takror: bitta kalit ikki marta keldi", (b) => { finish(b.transfer('ali', 'vali', 30, 'c1a7')); finish(b.transfer('ali', 'vali', 30, 'c1a7')); return b.acc.ali === 69 ? '' : `Ali 69 emas, ${b.acc.ali} bo'lib qoldi`; }],
];
/** Tanlangan xatoda har bir test natijasi: '' — o'tdi, matn — nega yiqildi */
export const runTests = (bug) => TESTS.map(([name, f]) => [name, f(miniBank(bug))]);

export function mountMutants(host) {
  host.innerHTML = `
    <div class="widget">
      <div class="row">
        <select class="mode" aria-label="Kod turi">
          <option value="">To'g'ri kod</option>
          <option value="fee">Xato: komissiya hisobiga yozilmaydi</option>
          <option value="neg">Xato: pul yetishi tekshirilmaydi</option>
          <option value="lock">Xato: qulf unutilgan</option>
          <option value="key">Xato: takroriy kalit tekshirilmaydi</option>
        </select>
        <button class="primary b-run">▶ Testlarni ishga tushirish</button>
      </div>
      <p>Boshida Alida 100, Valida 50 so'm bor. Har o'tkazma uchun 1 so'm komissiya.</p>
      <div class="log out" style="min-height:190px"></div>
      <div class="res" role="status"></div>
    </div>`;
  const $ = (s) => host.querySelector(s);
  const clear = () => { $('.out').textContent = ''; $('.res').textContent = ''; };
  $('.mode').onchange = clear;
  $('.b-run').onclick = () => {
    clear();
    const bug = $('.mode').value, rs = runTests(bug);
    rs.forEach(([name, why]) => { const d = document.createElement('div'); d.className = why ? 'bad' : 'ok'; d.textContent = `${why ? "✗ Yiqildi" : "✓ O'tdi"} · ${name}${why ? ` → ${why}` : ''}`; $('.out').append(d); });
    const n = rs.filter((r) => r[1]).length;
    $('.res').innerHTML = !bug ? "<p class=\"ok\"><b>Hamma test yashil.</b> Endi kodga xato qo'shib ko'ring.</p>" : `<p class="ok"><b>Xato topildi: ${n} ta test yiqildi.</b> Oddiy testning o'zi buni sezmagan bo'lardi.</p>`;
  };
}
