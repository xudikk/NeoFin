// Darslik bloklari uchun qisqa yordamchilar. Yangi dars yozishda shulardan foydalaning.
// Har bir dars: { id, title, icon, minutes, steps: [{ title, blocks: [...] }] }

/** Oddiy HTML matn (h2, p, ul, table va h.k.) */
export const p = (html) => ({ type: 'html', html });
/** Ajratilgan izoh: kind = 'info' | 'tip' | 'warn' | 'dev' */
export const callout = (kind, html) => ({ type: 'callout', kind, html });
/** Atamalar lug'ati: [['Atama', 'izoh'], ...] */
export const terms = (pairs) => ({ type: 'terms', pairs });
/** Hayotiy o'xshatish: chap — kundalik hayot, o'ng — fintech */
export const analogy = (lt, lh, rt, rh) => ({ type: 'analogy', lt, lh, rt, rh });
/** Oddiy oqim chizig'i: [['🏦', 'Bank'], ...] */
export const flow = (items) => ({ type: 'flow', items });
/** 3D ko'rgazma: guide/chapters.js dagi bekat id si; variants — almashtirib ko'riladigan bekatlar */
export const scene = (id, variants) => ({ type: 'scene', id, variants });
/** Interaktiv vidjet: widgets/index.js dagi nom */
export const widget = (name) => ({ type: 'widget', name });
/** Kod bloki (HTML-escape qilinadi) */
export const code = (src, lang = '') => ({ type: 'code', src, lang });
/** Jadval */
export const table = (head, rows) => ({ type: 'table', head, rows });
/** Test: [{ q, opts: [...], a: to'g'ri javob indeksi, why }] */
export const quiz = (questions) => ({ type: 'quiz', questions });
