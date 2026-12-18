// Kurs tarkibi: modullar shu tartibda ko'rsatiladi. Yangi modul qo'shish — fayl yaratib shu yerga import qiling.
import m1 from './m1-money.js';
import m2 from './m2-cards.js';
import m3 from './m3-commerce.js';
import m4 from './m4-interbank.js';
import m5 from './m5-security.js';
import m6 from './m6-backend.js';
import m7 from './m7-modern.js';

export const MODULES = [m1, m2, m3, m4, m5, m6, m7];

// Tekis ro'yxat: ketma-ketlik va qulf mantiqi uchun
export const LESSONS = MODULES.flatMap((m, mi) => m.lessons.map((l, li) => ({ ...l, module: m, mi, li })));
export const lessonById = (id) => LESSONS.find((l) => l.id === id);
export const XP_PER_LESSON = 50;
export const XP_PER_CORRECT = 10;
