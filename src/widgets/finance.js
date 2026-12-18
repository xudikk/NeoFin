// Moliyaviy kalkulyatorlar: kredit, depozit, pul multiplikatori, valyuta ayirboshlash
import { fmtNum } from '../util.js';

export function mountLoan(host) {
  host.innerHTML = `
    <div class="widget">
      <div class="widget-title">🏦 Kredit kalkulyatori: annuitet va differensial</div>
      <div class="widget-sub">Bank kredit foizini qanday hisoblaydi? Ikkita usulni solishtiring.</div>
      <div class="row">
        <label>Summa <input type="number" class="s" value="50000000" step="1000000" style="width:150px"></label>
        <label>Yillik foiz % <input type="number" class="r" value="24" step="0.5" style="width:80px"></label>
        <label>Muddat (oy) <input type="number" class="n" value="24" min="1" max="360" style="width:80px"></label>
      </div>
      <div class="col2" style="margin-top:14px">
        <div><b>Annuitet</b> — har oy bir xil to'lov<div class="o1"></div></div>
        <div><b>Differensial</b> — asosiy qarz teng bo'linadi, to'lov kamayib boradi<div class="o2"></div></div>
      </div>
      <div class="small muted" style="margin-top:6px">Grafik: ko'k — foizga ketadigan qism, yashil — asosiy qarzni yopadigan qism (har oy).</div>
    </div>`;
  const $ = (s) => host.querySelector(s);
  const bars = (rows) => {
    const max = Math.max(...rows.map((r) => r.i + r.p));
    const step = Math.max(1, Math.ceil(rows.length / 60));
    return `<div class="bars">${rows.filter((_, k) => k % step === 0).map((r) => `<i style="height:${((r.i + r.p) / max) * 100}%;background:linear-gradient(180deg,#3b82f6 0 ${(r.i / (r.i + r.p)) * 100}%,#2ee6a6 ${(r.i / (r.i + r.p)) * 100}% 100%)" title="Foiz ${fmtNum(r.i)} / Asosiy ${fmtNum(r.p)}"></i>`).join('')}</div>`;
  };
  function calc() {
    const S = +$('.s').value || 0, r = (+$('.r').value || 0) / 1200, n = Math.max(1, +$('.n').value || 1);
    const ann = r ? S * (r * (1 + r) ** n) / ((1 + r) ** n - 1) : S / n;
    let rest = S; const a = [];
    for (let k = 0; k < n; k++) { const i = rest * r; const p = ann - i; rest -= p; a.push({ i, p }); }
    rest = S; const d = [];
    for (let k = 0; k < n; k++) { const i = rest * r; const p = S / n; rest -= p; d.push({ i, p }); }
    const tA = ann * n, tD = d.reduce((x, y) => x + y.i + y.p, 0);
    $('.o1').innerHTML = `${bars(a)}<div class="row"><div class="stat"><div class="l">Oylik to'lov</div><div class="v">${fmtNum(ann)}</div></div><div class="stat"><div class="l">Jami ortiqcha to'lov</div><div class="v warnc">${fmtNum(tA - S)}</div></div></div>`;
    $('.o2').innerHTML = `${bars(d)}<div class="row"><div class="stat"><div class="l">1-oy → oxirgi oy</div><div class="v">${fmtNum(d[0].i + d[0].p)} → ${fmtNum(d[n - 1].i + d[n - 1].p)}</div></div><div class="stat"><div class="l">Jami ortiqcha to'lov</div><div class="v ok">${fmtNum(tD - S)}</div></div></div>`;
  }
  host.querySelectorAll('input').forEach((i) => { i.oninput = calc; });
  calc();
}

export function mountDeposit(host) {
  host.innerHTML = `
    <div class="widget">
      <div class="widget-title">🌱 Depozit: murakkab foiz va inflyatsiya</div>
      <div class="widget-sub">Foiz har oy asosiy summaga qo'shilsa (kapitalizatsiya), "foizga foiz" yig'iladi. Lekin inflyatsiya pulning xarid qobiliyatini yeydi.</div>
      <div class="row">
        <label>Boshlang'ich <input type="number" class="s" value="10000000" step="1000000" style="width:140px"></label>
        <label>Har oy qo'shish <input type="number" class="m" value="500000" step="100000" style="width:120px"></label>
        <label>Yillik foiz % <input type="number" class="r" value="20" step="0.5" style="width:70px"></label>
        <label>Inflyatsiya % <input type="number" class="inf" value="9" step="0.5" style="width:70px"></label>
        <label>Yil <input type="number" class="y" value="5" min="1" max="30" style="width:60px"></label>
      </div>
      <div class="out" style="margin-top:12px"></div>
    </div>`;
  const $ = (s) => host.querySelector(s);
  function calc() {
    const S = +$('.s').value || 0, m = +$('.m').value || 0, r = (+$('.r').value || 0) / 1200, inf = (+$('.inf').value || 0) / 100, y = Math.max(1, Math.min(30, +$('.y').value || 1));
    let comp = S, simple = S, put = S; const rows = [];
    for (let k = 1; k <= y * 12; k++) {
      comp = comp * (1 + r) + m; simple += (S + m * (k - 1)) * r + m; put += m;
      if (k % 12 === 0) rows.push({ comp, simple, put, real: comp / (1 + inf) ** (k / 12) });
    }
    const max = rows[rows.length - 1].comp;
    const last = rows[rows.length - 1];
    $('.out').innerHTML = `
      <div class="bars">${rows.map((x) => `<i class="p" style="height:${(x.comp / max) * 100}%" title="${fmtNum(x.comp)}"><i style="position:absolute;bottom:0;left:0;right:0;height:${(x.put / x.comp) * 100}%;background:rgba(59,130,246,.55);border-radius:0"></i></i>`).join('')}</div>
      <div class="small muted">Yashil — jami summa, ko'k qism — o'zingiz qo'ygan pul. Qolgani — foiz daromadi.</div>
      <div class="row" style="margin-top:8px">
        <div class="stat"><div class="l">O'zingiz qo'ydingiz</div><div class="v">${fmtNum(last.put)}</div></div>
        <div class="stat"><div class="l">Murakkab foiz bilan</div><div class="v ok">${fmtNum(last.comp)}</div></div>
        <div class="stat"><div class="l">Oddiy foiz bilan bo'lganda</div><div class="v">${fmtNum(last.simple)}</div></div>
        <div class="stat"><div class="l">Bugungi pulda (inflyatsiyadan keyin)</div><div class="v warnc">${fmtNum(last.real)}</div></div>
      </div>`;
  }
  host.querySelectorAll('input').forEach((i) => { i.oninput = calc; });
  calc();
}

export function mountMultiplier(host) {
  host.innerHTML = `
    <div class="widget">
      <div class="widget-title">🪄 Banklar pulni qanday "yaratadi"? (pul multiplikatori)</div>
      <div class="widget-sub">Mijoz bankka 1 000 000 so'm qo'ydi. Bank majburiy zaxirani Markaziy bankda qoldirib, qolganini kredit qilib beradi. Kredit olgan odam pulni boshqa bankka qo'yadi... va zanjir davom etadi.</div>
      <div class="row">
        <label>Majburiy zaxira normasi <input type="range" class="rr" min="2" max="50" value="10" style="width:160px"> <b class="rv">10%</b></label>
        <button class="small b-step">➕ Keyingi bank</button>
        <button class="small b-all">⏩ Oxirigacha</button>
        <button class="small ghost b-reset">↺</button>
      </div>
      <div class="log chain" style="margin-top:12px;max-height:200px"></div>
      <div class="row tot" style="margin-top:10px"></div>
    </div>`;
  const $ = (s) => host.querySelector(s);
  let rows = [];
  const rr = () => +$('.rr').value / 100;
  const render = () => {
    $('.chain').innerHTML = rows.map((x, i) => `<div>🏦 Bank ${i + 1}: depozit <b>${fmtNum(x.dep)}</b> → zaxira ${fmtNum(x.res)} → kredit <span class="ok">${fmtNum(x.loan)}</span></div>`).join('') || '<span class="muted">"Keyingi bank" tugmasini bosing</span>';
    const totDep = rows.reduce((a, x) => a + x.dep, 0);
    $('.tot').innerHTML = `
      <div class="stat"><div class="l">Boshlang'ich naqd pul</div><div class="v">1 000 000</div></div>
      <div class="stat"><div class="l">Tizimdagi jami depozitlar (pul massasi)</div><div class="v ok">${fmtNum(totDep)}</div></div>
      <div class="stat"><div class="l">Nazariy chegara = 1 / norma</div><div class="v gold" style="color:var(--gold)">${fmtNum(1000000 / rr())} (×${(1 / rr()).toFixed(1)})</div></div>`;
  };
  const step = () => { const dep = rows.length ? rows[rows.length - 1].loan : 1000000; if (dep < 1) return; rows.push({ dep, res: dep * rr(), loan: dep * (1 - rr()) }); render(); };
  $('.b-step').onclick = step;
  $('.b-all').onclick = () => { for (let i = 0; i < 60; i++) step(); };
  $('.b-reset').onclick = () => { rows = []; render(); };
  $('.rr').oninput = () => { $('.rv').textContent = $('.rr').value + '%'; rows = []; render(); };
  render();
}

export function mountFx(host) {
  host.innerHTML = `
    <div class="widget">
      <div class="widget-title">💱 Valyuta ayirboshlash: bank qayerda pul topadi?</div>
      <div class="widget-sub">Bank dollarni bir narxda <b>sotib oladi</b>, qimmatroq narxda <b>sotadi</b>. Farq — <b>spred</b> — bankning daromadi.</div>
      <div class="row">
        <label>Rasmiy kurs <input type="number" class="cb" value="12800" style="width:100px"></label>
        <label>Spred % <input type="range" class="sp" min="0" max="5" step="0.1" value="1" style="width:120px"> <b class="spv">1%</b></label>
        <label>Summa ($) <input type="number" class="amt" value="1000" style="width:100px"></label>
      </div>
      <div class="out" style="margin-top:12px"></div>
    </div>`;
  const $ = (s) => host.querySelector(s);
  function calc() {
    const cb = +$('.cb').value || 0, sp = +$('.sp').value / 100, amt = +$('.amt').value || 0;
    $('.spv').textContent = $('.sp').value + '%';
    const buy = cb * (1 - sp / 2), sell = cb * (1 + sp / 2);
    $('.out').innerHTML = `
      <div class="row">
        <div class="stat"><div class="l">Bank sotib oladi (siz dollar sotasiz)</div><div class="v">${fmtNum(buy)}</div></div>
        <div class="stat"><div class="l">Bank sotadi (siz dollar olasiz)</div><div class="v">${fmtNum(sell)}</div></div>
        <div class="stat"><div class="l">$${fmtNum(amt)} ni sotib, darhol qaytarib olsangiz yo'qotasiz</div><div class="v bad">${fmtNum(amt * (sell - buy))} so'm</div></div>
      </div>
      <p class="small muted" style="margin-top:8px">Backend uchun: valyuta summalarini <b>hech qachon float</b> bilan saqlamang. 0.1 + 0.2 = ${0.1 + 0.2} (!). Pul doim butun sonda eng kichik birlikda saqlanadi: so'm → tiyin, dollar → sent (<code>BIGINT</code> yoki <code>DECIMAL(19,4)</code>).</p>`;
  }
  host.querySelectorAll('input').forEach((i) => { i.oninput = calc; });
  calc();
}
