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

/** CRC-16/CCITT-FALSE: EMV QR kodining oxirgi maydoni (63) */
export function crc16(text) {
  let c = 0xffff;
  for (const b of new TextEncoder().encode(text)) { c ^= b << 8; for (let i = 0; i < 8; i++) c = (c & 0x8000 ? (c << 1) ^ 0x1021 : c << 1) & 0xffff; }
  return c.toString(16).toUpperCase().padStart(4, '0');
}
const tlv = (id, v) => id + String(v.length).padStart(2, '0') + v;
/** Xalqaro EMV tuzilishidagi namuna; do'kon identifikatori o'ylab topilgan */
export function qrFields(name, som) {
  const f = [['00', '01', 'Format'], ['01', som ? '12' : '11', som ? 'Dinamik kod' : 'Statik kod'], ['26', tlv('00', 'uz.misol') + tlv('01', '100200'), "Do'kon identifikatori"], ['52', '5812', "Do'kon turi (MCC)"], ['53', '860', "Valyuta: so'm"]];
  if (som) f.push(['54', String(som), 'Summa']);
  return [...f, ['58', 'UZ', 'Davlat'], ['59', name, "Do'kon nomi"], ['60', 'TASHKENT', 'Shahar']];
}
export const qrText = (fields) => { const s = `${fields.map(([id, v]) => tlv(id, v)).join('')}6304`; return s + crc16(s); };
export const qrValid = (s) => crc16(s.slice(0, -4)) === s.slice(-4);

export function mountQr(host) {
  host.innerHTML = `
    <div class="widget">
      <div class="row">
        <label class="row">Do'kon <input type="text" class="name" maxlength="25" value="CHOYXONA" style="width:150px"></label>
        <label class="row">Summa, so'm <input type="number" class="sum" min="0" max="99999999" step="1" value="45000" style="width:150px"></label>
        <button class="small danger b-break">1 ta raqamni buzish</button>
      </div>
      <div class="log fields" style="margin-top:12px;max-height:none"></div>
      <div class="stat" style="margin-top:12px"><div class="l">QR ichidagi yozuv</div><code class="raw" style="overflow-wrap:anywhere"></code></div>
      <p class="res" role="status"></p>
    </div>`;
  const $ = (s) => host.querySelector(s);
  const verdict = (s) => { const ok = qrValid(s); $('.raw').textContent = s; $('.res').className = `res ${ok ? 'ok' : 'bad'}`; $('.res').textContent = ok ? "Nazorat kodi to'g'ri: yozuv buzilmagan." : `Nazorat kodi mos emas: ${s.slice(-4)} turibdi, ${crc16(s.slice(0, -4))} bo'lishi kerak. Ilova bu kodni rad etadi.`; };
  let text = '';
  const upd = () => {
    const name = $('.name').value.toUpperCase().replace(/[^A-Z0-9 .-]/g, '').trim() || 'DOKON', som = Math.max(0, Math.min(99999999, Math.floor(+$('.sum').value) || 0));
    const f = qrFields(name, som); text = qrText(f);
    $('.fields').innerHTML = [...f, ['63', text.slice(-4), 'Nazorat kodi']].map(([id, v, t]) => `<div><b>${id}</b> · ${String(v.length).padStart(2, '0')} · ${v} <span class="muted">${t}</span></div>`).join('');
    verdict(text);
  };
  $('.name').oninput = upd; $('.sum').oninput = upd;
  $('.b-break').onclick = () => { const i = text.indexOf('5303860') + 6; verdict(`${text.slice(0, i)}1${text.slice(i + 1)}`); };
  upd();
}
