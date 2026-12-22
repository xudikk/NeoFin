// Darslik tarkibi: modullar shu tartibda ko'rsatiladi. Slaydlar m*.js da, savollar quiz.js da.
import m1 from './m1-money.js';
import m2 from './m2-cards.js';
import m3 from './m3-commerce.js';
import m4 from './m4-interbank.js';
import m5 from './m5-security.js';
import m6 from './m6-backend.js';
import m7 from './m7-modern.js';
import { QUIZ } from './quiz.js';
import { IZOH } from './izoh.js';

export const MODULES = [m1, m2, m3, m4, m5, m6, m7];
export const LESSONS = MODULES.flatMap((m) => m.lessons.map((l) => ({
  ...l, module: m, quiz: QUIZ[l.id] || [],
  cards: l.cards.map((c) => ({ ...c, izoh: [IZOH[l.id]?.[c.h], c.more].filter(Boolean) })), // to'liq tushuntirish: izoh.js + slaydning o'z `more` xatboshisi
})));
export const lessonById = (id) => LESSONS.find((l) => l.id === id);
