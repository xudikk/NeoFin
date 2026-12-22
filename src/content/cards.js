// Darslik slaydlari uchun qisqa yordamchilar. Har slaydda BITTA fikr:
//   h — sarlavha (42 belgigacha), say — ekrandagi bitta gap (110 belgigacha), to'liq izoh izoh.js da, o.more — uning ikkinchi xatboshisi (HTML).
//   o.dev: true — slayd dasturchilar uchun ekanini bildiruvchi belgi.
// Rasm nomlari: public/img/*.webp (scripts/thumbs.mjs yasaydi).

/** Bitta katta rasm */
export const big = (img, h, say, o = {}) => ({ v: 'big', img, h, say, ...o });
/** Bosiladigan kartochkalar: [[rasm yoki '=matn', 'Nomi', 'izoh', 'ok'|'no'?], ...] */
export const tiles = (h, say, items, o = {}) => ({ v: 'tiles', h, say, items, ...o });
/** Ikki narsani solishtirish: [rasm, 'Nomi', ['qisqa', 'qatorlar']] */
export const vs = (h, say, a, b, o = {}) => ({ v: 'vs', h, say, a, b, ...o });
/** Yo'l: [[rasm yoki '=matn', 'Nomi', 'izoh'?], ...]. cargo: 'msg' | 'money' | null — nima yuradi */
export const path = (h, say, cargo, nodes, o = {}) => ({ v: 'path', h, say, cargo, nodes, ...o });
/** Bo'laklarga ajratilgan yozuv: [['8600', 'Nomi', 'izoh'], ...] */
export const parts = (h, say, items, o = {}) => ({ v: 'parts', h, say, items, ...o });
/** Ulushlar: [['Kim', son, 'rang'], ...] */
export const share = (h, say, unit, items, o = {}) => ({ v: 'share', h, say, unit, items, ...o });
/** Kod, bo'lib-bo'lib tushuntiriladi: notes = [[boshSatr, oxirgiSatr, 'izoh'], ...] (1 dan) */
export const code = (h, say, src, notes, o = {}) => ({ v: 'code', h, say, src, notes, dev: true, ...o });
/** Laboratoriya: widgets/index.js dagi nom */
export const lab = (name, h, say, o = {}) => ({ v: 'lab', name, h, say, ...o });
/** Jonli 3D ko'rgazma: guide/chapters.js dagi bekatlar */
export const show = (ids, h, say, o = {}) => ({ v: 'show', ids: [].concat(ids), h, say, ...o });
