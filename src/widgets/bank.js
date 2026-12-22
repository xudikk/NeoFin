// Bank laboratoriyalari: tiyinni taqsimlash, aylanma qaydnoma, ISO 8583 bitmap
import { fmtNum } from '../util.js';

const som = (t) => `${fmtNum(Math.floor(t / 100))},${String(t % 100).padStart(2, '0')}`;
/** Pastga yaxlitlab, ortgan tiyinlarni boshidan bittadan tarqatadi */
export const allocate = (total, n) => Array.from({ length: n }, (_, i) => Math.floor(total / n) + (i < total % n ? 1 : 0));

export function mountSplit(host) {
  host.innerHTML = `
    <div class="widget">
      <div class="row">
        <label class="row">Summa, so'm <input type="number" class="sum" min="1" max="1000000" step="1" value="100" style="width:120px"></label>
        <label class="row">Odamlar <input type="range" class="ppl" min="2" max="9" value="3" style="width:120px"> <b class="pv">3</b></label>
      </div>
      <div class="col2" style="margin-top:12px">
        <div><b>Har birini yaxlitlash</b><div class="log a"></div><p class="ra"></p></div>
        <div><b>Ortganini tarqatish</b><div class="log b"></div><p class="rb"></p></div>
      </div>
    </div>`;
  const $ = (s) => host.querySelector(s);
  const upd = () => {
    const n = +$('.ppl').value, total = Math.max(1, Math.min(1e6, Math.floor(+$('.sum').value) || 1)) * 100;
    $('.pv').textContent = n;
    const show = (list, log, res) => {
      const d = list.reduce((x, y) => x + y, 0) - total;
      $(log).innerHTML = list.map((x, i) => `<div>${i + 1}-odam: ${som(x)}</div>`).join('');
      $(res).className = `${res.slice(1)} ${d ? 'bad' : 'ok'}`;
      $(res).textContent = d ? `Jami ${som(total + d)}: ${Math.abs(d)} tiyin ${d < 0 ? "yo'qoldi" : 'ortiqcha'}` : `Jami ${som(total)}: aniq`;
    };
    show(Array(n).fill(Math.round(total / n)), '.a', '.ra');
    show(allocate(total, n), '.b', '.rb');
  };
  $('.sum').oninput = upd; $('.ppl').oninput = upd; upd();
}

const ACC = ['Kassa', 'Kreditlar', 'Ali hisobi', 'Vali hisobi', 'Komissiya daromadi'];
const OPS = [
  ["Ali 500 000 naqd qo'ydi", [[0, 500000, 0], [2, 0, 500000]]],
  ['Ali Valiga 200 000, komissiya 1 000', [[2, 201000, 0], [3, 0, 200000], [4, 0, 1000]]],
  ['Vali 100 000 naqd yechdi', [[3, 100000, 0], [0, 0, 100000]]],
  ['Bank Aliga 1 000 000 kredit berdi', [[1, 1000000, 0], [2, 0, 1000000]]],
];
const HALF = ["Xato: faqat Alidan yechildi", [[2, 50000, 0]]];

export function mountTurnover(host) {
  let turn;
  host.innerHTML = `
    <div class="widget">
      <div class="row ops"></div>
      <div style="overflow-x:auto;margin-top:12px"><table style="width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums"></table></div>
      <p class="res" role="status"></p>
    </div>`;
  const $ = (s) => host.querySelector(s);
  const f = (x) => (x ? fmtNum(x) : '–');
  const render = () => {
    const rows = turn.map(([d, c], i) => [ACC[i], d, c, Math.max(0, d - c), Math.max(0, c - d)]);
    const sum = [1, 2, 3, 4].map((k) => rows.reduce((a, r) => a + r[k], 0));
    const td = 'style="padding:6px 8px;text-align:right;border-top:1px solid #d5dfdc;white-space:nowrap"', th = 'style="padding:6px 8px;text-align:left;border-top:1px solid #d5dfdc"';
    $('table').innerHTML = `<thead><tr>${['Hisob', 'Debet aylanma', 'Kredit aylanma', 'Debet qoldiq', 'Kredit qoldiq'].map((h, i) => `<th scope="col" style="padding:6px 8px;text-align:${i ? 'right' : 'left'}">${h}</th>`).join('')}</tr></thead>
      <tbody>${rows.map((r) => `<tr><th scope="row" ${th}>${r[0]}</th>${r.slice(1).map((x) => `<td ${td}>${f(x)}</td>`).join('')}</tr>`).join('')}
      <tr><th scope="row" ${th}>Jami</th>${sum.map((x) => `<td ${td}><b>${f(x)}</b></td>`).join('')}</tr></tbody>`;
    const ok = sum[0] === sum[1];
    $('.res').className = `res ${ok ? 'ok' : 'bad'}`;
    $('.res').textContent = !sum[0] ? "Hali amal yo'q." : ok ? 'Debet va kredit teng.' : `Teng emas: farqi ${fmtNum(Math.abs(sum[0] - sum[1]))}. Biror amal yarim yozilgan.`;
  };
  const reset = () => { turn = ACC.map(() => [0, 0]); render(); };
  const add = (text, cls, fn) => { const b = document.createElement('button'); b.className = `small ${cls}`; b.textContent = text; b.onclick = fn; $('.ops').append(b); };
  [...OPS, HALF].forEach((op) => add(op[0], op === HALF ? 'danger' : '', () => { op[1].forEach(([i, d, c]) => { turn[i][0] += d; turn[i][1] += c; }); render(); }));
  add('↺ Tozalash', 'ghost', reset);
  reset();
}

const FIELDS = [[2, 'Karta raqami'], [3, 'Amal turi'], [4, 'Summa'], [7, 'Yuborilgan vaqt'], [11, 'STAN'], [37, 'RRN'], [39, 'Javob kodi'], [41, 'Terminal'], [42, "Do'kon"], [49, 'Valyuta'], [52, 'PIN blok']];
/** Maydon raqamlaridan (2–64) 64 bitli bitmap */
export const bitmapOf = (ids) => Array.from({ length: 64 }, (_, i) => (ids.includes(i + 1) ? 1 : 0));
export const hexOf = (bits) => bits.join('').match(/.{4}/g).map((x) => parseInt(x, 2).toString(16).toUpperCase()).join('');

export function mountBitmap(host) {
  const on = new Set([2, 3, 4, 11, 41, 49]);
  host.innerHTML = `
    <div class="widget">
      <div class="row">${FIELDS.map(([n, t]) => `<label class="row small"><input type="checkbox" value="${n}" ${on.has(n) ? 'checked' : ''}> <b>${n}</b> ${t}</label>`).join('')}</div>
      <div class="log bits" style="margin-top:12px;overflow-x:auto"></div>
      <div class="stat" style="margin-top:12px"><div class="l">O'n oltilik yozuv</div><div class="v hex" style="overflow-wrap:anywhere"></div></div>
      <p>Har qatorda 8 ta bit. Birinchi bit 0: 65 va undan keyingi maydonlar yo'q.</p>
    </div>`;
  const $ = (s) => host.querySelector(s);
  const upd = () => {
    const bits = bitmapOf([...on]), hex = hexOf(bits);
    $('.bits').innerHTML = Array.from({ length: 8 }, (_, r) => `<div>${String(r * 8 + 1).padStart(2, '0')}–${String(r * 8 + 8).padStart(2, '0')}: ${bits.slice(r * 8, r * 8 + 8).map((b) => (b ? '<b class="ok">1</b>' : '0')).join(' ')} → <b>${hex.slice(r * 2, r * 2 + 2)}</b></div>`).join('');
    $('.hex').textContent = hex.match(/.{4}/g).join(' ');
  };
  host.querySelectorAll('input').forEach((x) => { x.onchange = () => { on[x.checked ? 'add' : 'delete'](+x.value); upd(); }; });
  upd();
}
