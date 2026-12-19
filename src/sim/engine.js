// "O'z fintechingni qur" — o'yin mantiqi (DOM'siz, sof funksiyalar: test qilish oson).
// Birliklar: pul — mln so'm, mijozlar — dona, komissiya — foiz.

export const MONTHS = 24;
export const START_CASH = 300;

// Qurilishi mumkin bo'lgan narsalar. cost — bir martalik, monthly — har oy.
export const FEATURES = [
  { id: 'license', icon: '📜', title: 'Markaziy bank litsenziyasi', cost: 120, monthly: 4, lesson: 'm4-l1', flow: null,
    desc: 'To\'lov tashkiloti sifatida rasmiy ishlash huquqi. Usiz tekshiruvda jarima yoki yopilish.', effect: 'Regulyator +40' },
  { id: 'kyc', icon: '🪪', title: 'KYC: mijozni tasdiqlash', cost: 40, monthly: 3, lesson: 'm5-l4', flow: null,
    desc: 'Ro\'yxatdan o\'tishda pasport va yuzni tekshirish. Firibgar hisoblar kamayadi, lekin ro\'yxatdan o\'tish biroz qiyinlashadi.', effect: 'Firibgarlik −30%, Regulyator +20, yangi mijozlar −8%' },
  { id: 'twofa', icon: '🔐', title: 'SMS-kod (2FA) va tokenizatsiya', cost: 30, monthly: 4, lesson: 'm5-l2', flow: 'card2card',
    desc: 'To\'lovni SMS-kod bilan tasdiqlash, karta raqami o\'rniga token saqlash.', effect: 'Firibgarlik −35%, Ishonch +5' },
  { id: 'antifraud', icon: '🕵️', title: 'Antifrod tizimi', cost: 80, monthly: 8, lesson: 'm5-l3', flow: 'fraud',
    desc: 'Har bir to\'lovni qoidalar va skoring bilan tekshiradi: g\'alati to\'lov to\'xtatiladi.', effect: 'Firibgarlik −50%' },
  { id: 'humo', icon: '💳', title: 'Humo va Uzcard\'ga ulanish', cost: 60, monthly: 3, lesson: 'm2-l2', flow: 'card2card',
    desc: 'Mijozlar istalgan bank kartasini ulay oladi: ilovadan ko\'proq foydalanishadi.', effect: 'Har mijoz aylanmasi +40%' },
  { id: 'qr', icon: '🔳', title: 'Do\'konlarda QR to\'lov', cost: 50, monthly: 4, lesson: 'm3-l1', flow: 'qr',
    desc: 'Do\'kon kassasidagi QR kodni skanerlab to\'lash. Do\'konlar ham sizga komissiya to\'laydi.', effect: 'Yangi mijozlar +25%, aylanma +15%' },
  { id: 'ledger', icon: '📒', title: 'Ikki tomonlama ledger + idempotency', cost: 40, monthly: 2, lesson: 'm6-l2', flow: null,
    desc: 'Har bir so\'m ikki yozuv bilan hisoblanadi, bir to\'lov ikki marta yechilmaydi.', effect: 'Hisob xatolari va ikki marta yechish yo\'q' },
  { id: 'servers', icon: '🖥', title: 'Zaxira server (2 ta ma\'lumot markazi)', cost: 70, monthly: 10, lesson: 'm6-l4', flow: null,
    desc: 'Bitta server yiqilsa, ikkinchisi davom etadi.', effect: 'Server yiqilishi zarar keltirmaydi' },
  { id: 'support', icon: '🎧', title: '24/7 qo\'llab-quvvatlash', cost: 0, monthly: 12, lesson: 'm3-l3', flow: 'chargeback',
    desc: 'Mijoz muammosi kechasi ham hal qilinadi, nizolar tez yopiladi.', effect: 'Ishonch +, mijoz ketishi −1%' },
  { id: 'cashback', icon: '🎁', title: 'Keshbek dasturi', cost: 20, monthly: 0, lesson: 'm7-l2', flow: null,
    desc: 'Har xariddan mijozga 0,3% qaytarasiz (bu sizning xarajatingiz).', effect: 'Yangi mijozlar +30%, ketish −1,5%; xarajat: aylanmaning 0,3%' },
];
export const featureById = (id) => FEATURES.find((f) => f.id === id);

export function newCompany(name = 'MiniPay', seed = Date.now()) {
  return {
    v: 1, name, seed: seed >>> 0, month: 1, cash: START_CASH, users: 0, fee: 1.0, marketing: 20,
    trust: 60, compliance: 30, share: 100, built: {}, flags: {}, used: {},
    history: [], journal: [], learned: [], lessons: [], over: null, event: null,
  };
}

// Takrorlanadigan tasodif (seed) — sinov va adolat uchun
export function rnd(c) {
  let t = (c.seed = (c.seed + 0x6d2b79f5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const has = (c, id) => !!c.built[id];

export function monthlyFixed(c) {
  return 25 + FEATURES.reduce((s, f) => s + (has(c, f.id) ? f.monthly : 0), 0);
}

export function fraudRate(c) {
  let r = 0.4; // aylanmaning 0,4% i firibgarlarga ketadi (hech qanday himoyasiz)
  if (has(c, 'kyc')) r *= 0.7;
  if (has(c, 'twofa')) r *= 0.65;
  if (has(c, 'antifraud')) r *= 0.5;
  if (c.flags.fraudWave) r *= 2.2;
  return r;
}

export function perUserVolume(c) {
  let v = 0.9; // bir mijoz oyiga ~900 ming so'm o'tkazadi
  if (has(c, 'humo')) v *= 1.4;
  if (has(c, 'qr')) v *= 1.15;
  if (c.flags.bigMerchant) v *= 1.2;
  return v;
}

export function appeal(c) {
  const feeF = clamp(1.7 - c.fee * 0.6, 0.15, 1.5) * (c.flags.competitorZero ? 0.75 : 1);
  const trustF = 0.4 + c.trust / 100;
  let a = feeF * trustF;
  if (has(c, 'qr')) a *= 1.25;
  if (has(c, 'cashback')) a *= 1.3;
  if (has(c, 'kyc')) a *= 0.92;
  return a;
}

export function churnRate(c) {
  let r = 0.02 + ((100 - c.trust) / 100) * 0.08;
  if (has(c, 'cashback')) r -= 0.015;
  if (has(c, 'support')) r -= 0.01;
  if (c.flags.competitorZero) r += 0.02;
  if (c.fee > 1.2) r += (c.fee - 1.2) * 0.03;
  return clamp(r, 0.005, 0.3);
}

// Oyni yakunlash: hisob-kitob, keyin (o'yin davom etsa) hodisa tanlanadi.
export function endMonth(c, events) {
  if (c.over) return null;
  const startUsers = c.users;
  const gained = Math.round(c.marketing * 60 * appeal(c) + startUsers * 0.05 * (c.trust / 100) * (has(c, 'qr') ? 1.3 : 1));
  const lost = Math.round(startUsers * churnRate(c));
  c.users = Math.max(0, startUsers + gained - lost);
  const volume = c.users * perUserVolume(c);
  const merchantFee = has(c, 'qr') ? volume * 0.15 * 0.004 : 0; // do'konlar QR aylanmasidan 0,4%
  const revenue = (volume * c.fee) / 100 + merchantFee + (c.flags.float ? volume * 0.0008 : 0);
  const fraud = (volume * fraudRate(c)) / 100;
  const cashback = has(c, 'cashback') ? volume * 0.003 : 0;
  const infra = c.users * 0.0005; // server, SMS, qo'llab-quvvatlash: mijoz boshiga ~500 so'm
  const safeguard = c.flags.safeguard ? volume * 0.001 : 0;
  const fixed = monthlyFixed(c);
  const costs = fixed + infra + c.marketing + fraud + cashback + safeguard;
  const profit = revenue - costs;
  c.cash += profit;

  // Ishonch va regulyator
  const fraudShare = volume ? fraud / volume : 0;
  let dt = (70 - c.trust) * 0.08;
  if (fraudShare > 0.004) dt -= 3;
  if (c.fee > 2) dt -= 1.5;
  if (has(c, 'support')) dt += 1;
  c.trust = clamp(c.trust + dt, 0, 100);
  let dc = 0;
  if (!has(c, 'license') && c.users > 3000) dc -= 2;
  if (!has(c, 'kyc') && c.users > 10000) dc -= 1.5;
  if (has(c, 'license')) dc += 0.5;
  c.compliance = clamp(c.compliance + dc, 0, 100);

  // Vaqtinchalik holatlar tugaydi
  for (const k of ['fraudWave', 'competitorZero']) if (c.flags[k] && --c.flags[k + 'Left'] <= 0) { delete c.flags[k]; delete c.flags[k + 'Left']; }

  const report = { month: c.month, gained, lost, users: c.users, volume, revenue, fraud, cashback, infra, fixed, marketing: c.marketing, safeguard, costs, profit, cash: c.cash };
  c.history.push({ month: c.month, users: c.users, cash: Math.round(c.cash), revenue: Math.round(revenue), profit: Math.round(profit) });

  if (c.cash < 0) {
    c.over = { reason: 'bankrupt', text: 'Pul tugadi: xodimlarga oylik to\'lab bo\'lmadi va kompaniya yopildi.' };
  } else if (c.month >= MONTHS) {
    c.over = { reason: 'done', text: `${MONTHS} oy o'tdi. Investorlar kompaniyangizni baholashdi.` };
  }
  c.month++;
  if (!c.over && events) c.event = pickEvent(c, events);
  return report;
}

export function pickEvent(c, events) {
  const ok = events.filter((e) => !(e.once && c.used[e.id]) && (!e.cond || e.cond(c)) && (c.month - (c.used[e.id] || -99)) >= (e.gap || 4));
  const forced = ok.find((e) => e.force && e.force(c));
  if (forced) return forced.id;
  if (!ok.length || rnd(c) < 0.25) return null; // ba'zi oylar tinch o'tadi
  const total = ok.reduce((s, e) => s + (e.weight || 1), 0);
  let x = rnd(c) * total;
  for (const e of ok) { x -= e.weight || 1; if (x <= 0) return e.id; }
  return ok[ok.length - 1].id;
}

export function applyChoice(c, ev, idx) {
  const ch = ev.choices[idx];
  c.used[ev.id] = c.month - 1;
  const out = ch.do(c, rnd(c)) || {};
  if (ev.learn && !c.learned.includes(ev.learn)) c.learned.push(ev.learn);
  if (ev.lesson && !c.lessons.includes(ev.lesson)) c.lessons.push(ev.lesson);
  c.trust = clamp(c.trust, 0, 100);
  c.compliance = clamp(c.compliance, 0, 100);
  c.event = null;
  c.journal.unshift({ month: c.month - 1, icon: ev.icon, title: ev.title, choice: ch.label, result: out.text || '' });
  if (c.journal.length > 30) c.journal.length = 30;
  if (c.cash < 0 && !c.over) c.over = { reason: 'bankrupt', text: 'Pul tugadi: kompaniya yopildi.' };
  return out;
}

export function build(c, id) {
  const f = featureById(id);
  if (!f || has(c, id) || c.cash < f.cost || c.over) return false;
  c.cash -= f.cost;
  c.built[id] = c.month;
  if (id === 'license') c.compliance = clamp(c.compliance + 40, 0, 100);
  if (id === 'kyc') c.compliance = clamp(c.compliance + 20, 0, 100);
  if (id === 'twofa') c.trust = clamp(c.trust + 5, 0, 100);
  if (f.lesson && !c.lessons.includes(f.lesson)) c.lessons.push(f.lesson);
  c.journal.unshift({ month: c.month, icon: f.icon, title: 'Qurildi: ' + f.title, choice: '', result: f.effect });
  return true;
}

export function valuation(c) {
  const last = c.history.slice(-3);
  const rev = last.length ? last.reduce((s, h) => s + h.revenue, 0) / last.length : 0;
  const growth = c.history.length > 6 ? c.users / Math.max(1, c.history[c.history.length - 7].users) : 1;
  const mult = clamp(3 + (growth - 1) * 2, 2, 10) * (0.5 + c.trust / 140) * (c.compliance < 30 ? 0.6 : 1);
  return Math.max(0, rev * 12 * mult + Math.max(0, c.cash));
}

export const RANKS = [
  { min: 0, icon: '🌱', title: 'Kichik startap' },
  { min: 1000, icon: '🚀', title: 'O\'sayotgan fintech' },
  { min: 10000, icon: '🏙', title: 'Mamlakat yetakchilaridan biri' },
  { min: 50000, icon: '🦄', title: 'Unicorn yo\'lida' },
];
export const rankFor = (v) => [...RANKS].reverse().find((r) => v >= r.min);

export const fmtM = (n) => {
  const a = Math.abs(n);
  const s = a >= 1000 ? (a / 1000).toFixed(a >= 10000 ? 0 : 1).replace('.', ',') + ' mlrd' : Math.round(a).toLocaleString('ru-RU').replace(/\u00a0/g, ' ') + ' mln';
  return (n < 0 ? '−' : '') + s;
};
