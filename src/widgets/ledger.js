// Ikki tomonlama yozuv (double-entry) simulyatori — bankning "bosh daftari"
import { fmtNum } from '../util.js';

const ACCOUNTS = [
  { id: 'cash', name: 'Bank kassasi (naqd)', type: 'asset' },
  { id: 'loans', name: 'Berilgan kreditlar', type: 'asset' },
  { id: 'ali', name: 'Ali hisobi', type: 'liability' },
  { id: 'vali', name: 'Vali hisobi', type: 'liability' },
  { id: 'fee', name: 'Komissiya daromadi', type: 'income' },
];
const TYPE_UZ = { asset: 'Aktiv', liability: 'Majburiyat', income: 'Daromad (kapital)' };

const OPS = [
  { name: '💵 Ali kassaga 500 000 naqd qo\'ydi', lines: [['cash', 'D', 500000], ['ali', 'C', 500000]] },
  { name: '↔ Ali → Vali 200 000 (komissiya 1 000)', lines: [['ali', 'D', 201000], ['vali', 'C', 200000], ['fee', 'C', 1000]] },
  { name: '🏧 Vali 100 000 naqd yechdi', lines: [['vali', 'D', 100000], ['cash', 'C', 100000]] },
  { name: '🏦 Bank Aliga 1 000 000 kredit berdi', lines: [['loans', 'D', 1000000], ['ali', 'C', 1000000]] },
  { name: '💳 Ali kreditdan 300 000 qaytardi', lines: [['ali', 'D', 300000], ['loans', 'C', 300000]] },
];
const BUG = { name: '🐞 Xatoli kod: faqat Ali hisobidan yechildi', lines: [['ali', 'D', 50000]], bug: true };

export function mountLedger(host) {
  let journal = [];
  host.innerHTML = `
    <div class="widget">
      <div class="widget-title">📒 Bank daftari (Ledger) simulyatori</div>
      <div class="widget-sub">Har bir tugma bitta biznes-operatsiya. Kuzating: har bir operatsiyada <b>Debet = Kredit</b>, va bankning muvozanati <b>Aktivlar = Majburiyatlar + Kapital</b> hech qachon buzilmaydi. Keyin "xatoli kod"ni sinab ko'ring.</div>
      <div class="row ops"></div>
      <div class="acct-grid accts" style="margin-top:14px"></div>
      <div class="col2" style="margin-top:14px">
        <div><div class="small muted">Jurnal (har bir yozuv o'chirilmaydi, faqat qo'shiladi)</div><div class="log journal"></div></div>
        <div class="check"></div>
      </div>
    </div>`;
  const ops = host.querySelector('.ops');
  [...OPS, BUG].forEach((op) => {
    const b = document.createElement('button');
    b.className = 'small' + (op.bug ? ' danger' : '');
    b.textContent = op.name;
    b.onclick = () => { journal.push(op); render(op); };
    ops.append(b);
  });
  const reset = document.createElement('button'); reset.className = 'small ghost'; reset.textContent = '↺ Tozalash';
  reset.onclick = () => { journal = []; render(); }; ops.append(reset);

  function balances() {
    const b = Object.fromEntries(ACCOUNTS.map((a) => [a.id, 0]));
    let dr = 0, cr = 0;
    for (const op of journal) for (const [id, side, amt] of op.lines) {
      const a = ACCOUNTS.find((x) => x.id === id);
      const sign = (a.type === 'asset') === (side === 'D') ? 1 : -1;
      b[id] += sign * amt;
      side === 'D' ? (dr += amt) : (cr += amt);
    }
    return { b, dr, cr };
  }

  function render(last) {
    const { b, dr, cr } = balances();
    host.querySelector('.accts').innerHTML = ACCOUNTS.map((a) => `
      <div class="acct ${last?.lines.some((l) => l[0] === a.id) ? 'flash' : ''}">
        <div class="an">${TYPE_UZ[a.type]}</div><div>${a.name}</div>
        <div class="ab ${b[a.id] < 0 ? 'bad' : ''}">${fmtNum(b[a.id])}</div>
      </div>`).join('');
    host.querySelector('.journal').innerHTML = journal.length ? journal.map((op, i) => `
      <div style="margin-bottom:6px"><span class="${op.bug ? 'bad' : 'ok'}">#${i + 1}</span> ${op.name}<br>${op.lines.map(([id, s, amt]) => `&nbsp;&nbsp;${s === 'D' ? 'Dt' : '&nbsp;&nbsp;&nbsp;&nbsp;Kt'} ${ACCOUNTS.find((a) => a.id === id).name}: ${fmtNum(amt)}`).join('<br>')}</div>`).join('') : '<span class="muted">Hali yozuv yo\'q</span>';
    const assets = b.cash + b.loans, liab = b.ali + b.vali, eq = b.fee;
    const ok = dr === cr && assets === liab + eq;
    host.querySelector('.check').innerHTML = `
      <div class="stat"><div class="l">Jami debet / jami kredit</div><div class="v ${dr === cr ? 'ok' : 'bad'}">${fmtNum(dr)} / ${fmtNum(cr)}</div></div>
      <div class="stat" style="margin-top:10px"><div class="l">Aktivlar = Majburiyatlar + Kapital</div><div class="v ${ok ? 'ok' : 'bad'}">${fmtNum(assets)} ${ok ? '=' : '≠'} ${fmtNum(liab + eq)}</div></div>
      <p class="small" style="margin-top:10px">${ok
        ? (b.loans > 0 ? '💡 E\'tibor bering: kredit berilganda bank kassasidagi naqd o\'zgarmadi, lekin mijoz hisobida yangi pul paydo bo\'ldi. Banklar kredit berib <b>pul yaratadi</b>.' : '✅ Daftar muvozanatda.')
        : '🚨 <b>Daftar buzildi!</b> 50 000 so\'m "yo\'qoldi": u hech qayerga yozilmadi. Real bankda bu kun oxirida <b>reconciliation</b> (solishtirish) xatosi bo\'lib chiqadi va tergov boshlanadi. Shuning uchun ledger kodi doim juft yozuv qiladi va bitta DB tranzaksiyasida bajariladi.'}</p>`;
  }
  render();
}
