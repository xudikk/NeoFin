// Jonli ovoz: ovoz.js matnini brauzerning o'zi o'qiydi (speechSynthesis), audio fayl yo'q.
// O'zbekcha ovoz faqat Edge'da bor (Sardor, Madina; onlayn). Topilmasa yoki internet bo'lmasa, ko'rgazma ovozsiz ishlaydi.

export const VOICES = [['sardor', 'Sardor'], ['madina', 'Madina']];

// Talaffuz ro'yxati: [ekrandagi yozuv, ovozga beriladigani]. Qo'shimcha o'z joyida qoladi: SWIFTning → sviftning.
// Atama xato eshitilsa, shu yerga qator qo'shing: ovoz.js va ekran matni o'zgarmaydi.
const TALAFFUZ = [
  ['SMS', 'es em es'],
  ['API Gateway\'?', 'ey pi ay geytvey'],
  ['SWIFT', 'svift'],
  ['Visa', 'viza'],
  ['Uzcard', 'uzkard'],
];
const RULES = TALAFFUZ.map(([a, b]) => [new RegExp(`\\b${a}`, 'g'), b]);
export const spoken = (t) => RULES.reduce((s, [re, b]) => s.replace(re, b), t);

const S = typeof speechSynthesis === 'undefined' ? null : speechSynthesis;
const uzVoices = () => (S ? S.getVoices().filter((v) => /^uz/i.test(v.lang)) : []);
const pick = (name) => { const l = uzVoices(); return l.find((v) => v.name.toLowerCase().includes(name)) || l[0]; };

// Edge ovozlar ro'yxatini sahifa ochilgandan keyin yuklaydi: birinchi safar 4 soniyagacha kutamiz
let waiting;
const ready = () => (waiting ||= new Promise((ok) => {
  const t0 = Date.now();
  const look = () => (!S || uzVoices().length || Date.now() - t0 > 4000 ? ok() : setTimeout(look, 150));
  look();
}));

let turn = 0, guard, live; // live — gap tugamasdan xotiradan o'chib ketmasin

/** Gapni to'xtatish. To'xtatilgan gapning `end` i chaqirilmaydi. */
export function stop() { turn++; clearTimeout(guard); live = null; S?.cancel(); }

/** Matnni o'qiydi. end('ok') — oxirigacha o'qildi, 'jim' — brauzer bosishni kutyapti, 'yoq' — ovoz yoki internet yo'q */
export async function speak(text, name, end) {
  stop();
  const my = turn;
  const finish = (r) => { if (my !== turn) return; stop(); end(r); };
  await ready();
  if (my !== turn) return;
  const v = pick(name);
  if (!v || (!v.localService && !navigator.onLine)) { finish('yoq'); return; }
  const u = live = new SpeechSynthesisUtterance(spoken(text));
  u.voice = v; u.lang = v.lang;
  u.onend = () => finish('ok');
  u.onerror = (e) => finish(e.error === 'not-allowed' ? 'jim' : 'yoq');
  // Internet uzilsa, brauzer ba'zan hech qanday xabar bermaydi: ko'rgazma kutib qolmasin
  guard = setTimeout(() => finish('yoq'), 12000);
  u.onstart = () => { if (my !== turn) return; clearTimeout(guard); guard = setTimeout(() => finish('yoq'), 10000 + text.length * 150); };
  S.speak(u);
}

if (S) window.addEventListener('pagehide', stop);
