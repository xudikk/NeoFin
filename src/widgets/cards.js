// Karta raqami anatomiyasi va Luhn algoritmi
import { esc } from '../util.js';

const BINS = [
  { re: /^8600/, name: 'Uzcard', note: 'O\'zbekiston milliy to\'lov tizimi' },
  { re: /^5614/, name: 'Uzcard (co-badge)', note: '' },
  { re: /^9860/, name: 'Humo', note: 'O\'zbekiston milliy to\'lov tizimi' },
  { re: /^4/, name: 'Visa', note: 'Xalqaro to\'lov tizimi' },
  { re: /^(5[1-5]|2[2-7])/, name: 'Mastercard', note: 'Xalqaro to\'lov tizimi' },
  { re: /^220[0-4]/, name: 'Mir', note: '' },
  { re: /^62/, name: 'UnionPay', note: 'Xitoy' },
  { re: /^3[47]/, name: 'American Express', note: '15 xonali' },
];

export function luhnValid(num) {
  let sum = 0;
  const d = num.split('').reverse().map(Number);
  d.forEach((x, i) => { if (i % 2 === 1) { x *= 2; if (x > 9) x -= 9; } sum += x; });
  return sum % 10 === 0;
}
export function luhnCheckDigit(partial) {
  for (let c = 0; c <= 9; c++) if (luhnValid(partial + c)) return c;
  return 0;
}

export function mountLuhn(host) {
  host.innerHTML = `
    <div class="widget">
      <div class="widget-title">💳 Karta raqami laboratoriyasi</div>
      <div class="widget-sub">Ko'k kataklardagi raqam ikkiga ko'paytirilgan (9 dan oshsa, 9 ayirilgan). Pastdagi kichik raqamlar yig'indisi 10 ga bo'linsa, karta raqami to'g'ri yozilgan. O'z kartangizni emas, namunani ishlating.</div>
      <div class="row">
        <input class="inp" maxlength="23" style="font-family:var(--mono);font-size:18px;width:300px;letter-spacing:2px" value="8600 4954 1234 5678">
        <button class="small b-gen">Tasodifiy raqam</button>
        <button class="small b-gen2">Humo namunasi</button>
        <button class="small b-gen3">Visa namunasi</button>
      </div>
      <div class="digits"></div>
      <div class="res"></div>
    </div>`;
  const inp = host.querySelector('.inp');
  const digitsEl = host.querySelector('.digits');
  const res = host.querySelector('.res');
  const gen = (prefix) => {
    let s = prefix; while (s.length < 15) s += Math.floor(Math.random() * 10);
    s += luhnCheckDigit(s);
    inp.value = s.replace(/(\d{4})(?=\d)/g, '$1 ');
    render();
  };
  host.querySelector('.b-gen').onclick = () => gen('8600');
  host.querySelector('.b-gen2').onclick = () => gen('9860');
  host.querySelector('.b-gen3').onclick = () => gen('4');
  inp.oninput = render;

  function render() {
    const raw = inp.value.replace(/\D/g, '');
    const rev = raw.split('').reverse();
    let sum = 0;
    const cells = rev.map((ch, i) => {
      let x = +ch; const dbl = i % 2 === 1;
      if (dbl) { x *= 2; if (x > 9) x -= 9; }
      sum += x;
      return { ch, val: x, dbl };
    }).reverse();
    digitsEl.innerHTML = cells.map((c, i) => `${i && i % 4 === 0 ? '<div class="digit gap"></div>' : ''}<div class="digit ${c.dbl ? 'dbl' : ''}">${c.ch}<small>${c.val}</small></div>`).join('');
    const bin = BINS.find((b) => b.re.test(raw));
    const valid = raw.length >= 13 && luhnValid(raw);
    res.innerHTML = raw.length < 13 ? `<div class="stat"><div class="v">Yana ${13 - raw.length} ta raqam kiriting</div></div>` : `
      <div class="row" style="justify-content:center">
        <div class="stat"><div class="l">Pastki raqamlar yig'indisi</div><div class="v">${sum}</div></div>
        <div class="stat"><div class="l">10 ga bo'linadimi?</div><div class="v ${valid ? 'ok' : 'bad'}">${valid ? "Ha, raqam to'g'ri" : "Yo'q, xato bor"}</div></div>
        ${bin ? `<div class="stat"><div class="l">To'lov tizimi</div><div class="v">${esc(bin.name)}</div></div>` : ''}
      </div>`;
  }
  render();
}
