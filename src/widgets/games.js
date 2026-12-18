// O'yinlar: antifrod tahlilchisi va kliring (netting)
import { fmtNum, esc } from '../util.js';

const FRAUD_TXNS = [
  { t: '09:12', m: 'Korzinka supermarket, Toshkent', a: 86000, dev: 'Odatiy telefon', fraud: false },
  { t: '13:40', m: 'Evos, Toshkent', a: 54000, dev: 'Odatiy telefon', fraud: false },
  { t: '02:14', m: 'Online: crypto-exchange.xyz', a: 9800000, dev: 'Yangi qurilma, Android emulyator', fraud: true, why: 'Tungi vaqt + juda katta summa + yangi qurilma + yuqori riskli savdogar (kripto).' },
  { t: '02:15', m: 'Online: steam-gift (1$)', a: 12800, dev: 'Yangi qurilma', fraud: true, why: '"Karta testing": firibgar o\'g\'irlangan kartani avval kichik summa bilan sinaydi.' },
  { t: '02:15', m: 'Online: steam-gift (1$)', a: 12800, dev: 'Yangi qurilma', fraud: true, why: 'Bir daqiqada bir xil kichik to\'lovlar — velocity (tezlik) qoidasi.' },
  { t: '18:05', m: 'Uzum Market', a: 230000, dev: 'Odatiy telefon', fraud: false },
  { t: '18:31', m: 'POS: Dubai Mall, BAA', a: 4100000, dev: 'Karta (chip)', fraud: true, why: '"Imkonsiz sayohat": 26 daqiqa oldin Toshkentda xarid qilgan, endi Dubayda fizik karta bilan. Bu — karta nusxasi (skimming).' },
  { t: '19:20', m: 'Payme: Uzmobile balansini to\'ldirish', a: 20000, dev: 'Odatiy telefon', fraud: false },
  { t: '20:02', m: 'P2P: noma\'lum kartaga', a: 3000000, dev: 'Odatiy telefon, 5 daqiqa oldin parol tiklangan', fraud: true, why: 'Parol endigina tiklangan va darhol katta P2P — akkaunt o\'g\'irlangan bo\'lishi mumkin (social engineering: "SMS kodni ayting").' },
  { t: '20:45', m: 'Yandex Go', a: 18000, dev: 'Odatiy telefon', fraud: false },
  { t: '21:10', m: 'Kommunal to\'lov: elektr', a: 145000, dev: 'Odatiy telefon', fraud: false },
  { t: '22:30', m: 'Online kinoteatr obunasi', a: 39000, dev: 'Odatiy noutbuk', fraud: false },
];

export function mountFraud(host) {
  host.innerHTML = `
    <div class="widget">
      <div class="widget-title">🕵️ O'yin: Antifrod tahlilchisi</div>
      <div class="widget-sub"><b>Mijoz profili:</b> Dilnoza, 29 yosh, Toshkent. Odatda kuniga 3–6 ta operatsiya, o'rtacha 50–250 ming so'm. Doim bitta telefondan foydalanadi. Chet elga chiqmagan.<br>Shubhali deb hisoblagan operatsiyalarni belgilang va "Tekshirish"ni bosing.</div>
      <div class="list"></div>
      <div class="row" style="margin-top:10px"><button class="primary b-check">🔍 Tekshirish</button><button class="ghost small b-reset">↺ Qaytadan</button></div>
      <div class="res" style="margin-top:10px"></div>
    </div>`;
  const $ = (s) => host.querySelector(s);
  let sel = new Set(), checked = false;
  const render = () => {
    $('.list').innerHTML = FRAUD_TXNS.map((x, i) => `
      <div class="txn ${sel.has(i) ? 'sel' : ''} ${checked ? (x.fraud ? 'reveal-fraud' : 'reveal-ok') : ''}" data-i="${i}" style="cursor:pointer">
        <div><b>${esc(x.m)}</b><div class="small muted">${x.t} · ${esc(x.dev)}</div>${checked && x.why ? `<div class="small bad">${esc(x.why)}</div>` : ''}</div>
        <div style="font-family:var(--mono)">${fmtNum(x.a)} so'm</div>
        <div>${sel.has(i) ? '🚩' : '⬜'}</div>
      </div>`).join('');
    $('.list').querySelectorAll('.txn').forEach((d) => { d.onclick = () => { if (checked) return; const i = +d.dataset.i; sel.has(i) ? sel.delete(i) : sel.add(i); render(); }; });
  };
  $('.b-check').onclick = () => {
    checked = true; render();
    let tp = 0, fp = 0, fn = 0;
    FRAUD_TXNS.forEach((x, i) => { if (x.fraud && sel.has(i)) tp++; else if (!x.fraud && sel.has(i)) fp++; else if (x.fraud) fn++; });
    const total = FRAUD_TXNS.filter((x) => x.fraud).length;
    $('.res').innerHTML = `
      <div class="row">
        <div class="stat"><div class="l">To'g'ri ushlangan</div><div class="v ok">${tp} / ${total}</div></div>
        <div class="stat"><div class="l">O'tkazib yuborilgan (firibgar yutdi)</div><div class="v bad">${fn}</div></div>
        <div class="stat"><div class="l">Bekorga bloklangan (mijoz jahli chiqdi)</div><div class="v warnc">${fp}</div></div>
      </div>
      <p class="small" style="margin-top:8px">Real antifrod tizimlari xuddi shu belgilarni avtomatik hisoblaydi: <b>qoidalar</b> (velocity, geo, summa limiti) + <b>ML-model</b> (odatiy xulq-atvordan og'ish). Ikki xil xato bor: firibgarlikni o'tkazib yuborish va halol mijozni bloklash. Ikkalasi ham bankka qimmatga tushadi.</p>`;
  };
  $('.b-reset').onclick = () => { sel = new Set(); checked = false; $('.res').innerHTML = ''; render(); };
  render();
}

export function mountNetting(host) {
  host.innerHTML = `
    <div class="widget">
      <div class="widget-title">🧮 O'yin: Kliring markazi operatori</div>
      <div class="widget-sub">Kun davomida 3 bank o'rtasida quyidagi o'tkazmalar bo'ldi. Har bir bankning <b>sof pozitsiyasini</b> hisoblang (olishi kerak bo'lsa +, berishi kerak bo'lsa −). Kun oxirida faqat shu sof summalar ko'chiriladi.</div>
      <div class="list"></div>
      <div class="row" style="margin-top:10px">
        <label>Bank A <input type="number" class="ia" style="width:120px"></label>
        <label>Bank B <input type="number" class="ib" style="width:120px"></label>
        <label>Bank C <input type="number" class="ic" style="width:120px"></label>
        <button class="primary b-check">Tekshirish</button>
        <button class="ghost small b-new">🎲 Yangi kun</button>
      </div>
      <div class="res" style="margin-top:10px"></div>
    </div>`;
  const $ = (s) => host.querySelector(s);
  let txns = [];
  const banks = ['A', 'B', 'C'];
  const gen = () => {
    txns = Array.from({ length: 7 }, () => {
      const f = banks[Math.floor(Math.random() * 3)];
      let t = banks[Math.floor(Math.random() * 3)]; while (t === f) t = banks[Math.floor(Math.random() * 3)];
      return { f, t, a: (Math.floor(Math.random() * 40) + 5) * 10000 };
    });
    $('.list').innerHTML = `<table><tr><th>#</th><th>Kimdan</th><th>Kimga</th><th>Summa</th></tr>${txns.map((x, i) => `<tr><td>${i + 1}</td><td>Bank ${x.f}</td><td>Bank ${x.t}</td><td style="font-family:var(--mono)">${fmtNum(x.a)}</td></tr>`).join('')}</table>`;
    $('.res').innerHTML = ''; ['.ia', '.ib', '.ic'].forEach((s) => { $(s).value = ''; });
  };
  $('.b-new').onclick = gen;
  $('.b-check').onclick = () => {
    const net = { A: 0, B: 0, C: 0 };
    txns.forEach((x) => { net[x.f] -= x.a; net[x.t] += x.a; });
    const ans = { A: +$('.ia').value, B: +$('.ib').value, C: +$('.ic').value };
    const ok = banks.every((b) => ans[b] === net[b]);
    const gross = txns.reduce((s, x) => s + x.a, 0);
    const netMoved = Object.values(net).filter((v) => v > 0).reduce((s, v) => s + v, 0);
    $('.res').innerHTML = `
      <div class="stat"><div class="l">${ok ? '✅ To\'g\'ri!' : '❌ Hali emas. To\'g\'ri javob:'}</div><div class="v">${banks.map((b) => `${b}: ${net[b] > 0 ? '+' : ''}${fmtNum(net[b])}`).join(' · ')}</div></div>
      <p class="small" style="margin-top:8px">Netting'siz banklar <b>${fmtNum(gross)}</b> ko'chirishi kerak edi, netting bilan esa atigi <b>${fmtNum(netMoved)}</b> (${Math.round((1 - netMoved / gross) * 100)}% tejash). Pozitsiyalar yig'indisi doim 0 ga teng — pul yo'qolmaydi, faqat qayta taqsimlanadi.</p>`;
    host.dispatchEvent(new CustomEvent('widget-success', { bubbles: true, detail: { ok } }));
  };
  gen();
}
