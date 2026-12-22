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

// ---- Mavzuga mos ko'rgazmalar (chizilishi: views.js). Avval shulardan mosini tanlang: tiles, vs, path faqat boshqasi to'g'ri kelmasa.
// Bosiladigan joyning izohi tips ga yig'iladi: [[nomi, izoh]], elementda esa faqat raqami (t) qoladi.
export const C = { blue: '#2f6fed', green: '#14805a', violet: '#7a4cc8', gold: '#a66a00', red: '#c9341d', grey: '#5f6f68' };
const tipper = () => { const tips = []; return [tips, (name, izoh) => (izoh ? tips.push([name, izoh]) - 1 : null)]; };

/** Kim kimga nima yuboradi, tartib bilan. who: [[rasm, 'Nomi'], ...]; msgs: [[kimdan, kimga, 'yozuv', 'msg'|'money'|'rej'|'no'|'resp', 'izoh'?], ...]. Kimdan = kimga bo'lsa, ichki ish. rej: rad javobi, no: yo'lda yo'qolgan xabar, resp: javob */
export const seq = (h, say, who, msgs, o = {}) => { const [tips, tip] = tipper(); return { v: 'seq', h, say, who, msgs: msgs.map(([a, b, x, k = 'msg', iz]) => ({ a, b, x, k, t: tip(x, iz) })), tips, ...o }; };
/** Vaqt o'qi: pts [[joyi 0–100, 'qachon', 'nima bo'ldi', 'ok'|'no'|''?, 'izoh'?], ...], spans [[dan, gacha, 'yozuv', rang], ...] */
export const time = (h, say, pts, spans, o = {}) => { const [tips, tip] = tipper(); return { v: 'time', h, say, pts: pts.map(([p, when, x, k = '', iz]) => ({ p, when, x, k, t: tip(when, iz) })), spans, tips, ...o }; };
/** Daftar sahifasi: cols ustunlar, rows [[kataklar], 'sum'|'bad'|''?, 'izoh'?]. «+» yashil, «−» qizil chiqadi */
export const book = (h, say, cols, rows, o = {}) => { const [tips, tip] = tipper(); return { v: 'book', h, say, cols, rows: rows.map(([c, k = '', iz]) => ({ c, k, t: tip(c[0], iz) })), tips, ...o }; };
/** Bo'laklardan yig'ilgan ustunlar: cols [['Nomi', [['bo'lak', son, 'qiymat', rang, 'izoh'?], ...]], ...]. Balandligi songa mos */
export const stack = (h, say, cols, o = {}) => { const [tips, tip] = tipper(); return { v: 'stack', h, say, cols: cols.map(([n, ps]) => ({ n, ps: ps.map(([x, w, val, c, iz]) => ({ x, w, val, c, t: tip(x, iz) })) })), tips, ...o }; };
/** Yotiq ustunlar: [['Nomi', son, 'qiymat', rang, 'izoh'?], ...] */
export const bars = (h, say, items, o = {}) => { const [tips, tip] = tipper(); return { v: 'bars', h, say, items: items.map(([x, w, val, c, iz]) => ({ x, w, val, c, t: tip(x, iz) })), tips, ...o }; };
/** Ikki ish bir vaqtda, o'rtada umumiy ma'lumot: rows [[0|1, 'nima qildi', 'umumiy qiymat', 'ok'|'no'?], ...] */
export const lanes = (h, say, who, mid, rows, o = {}) => ({ v: 'lanes', h, say, who, mid, rows, ...o });
/** Tugun va strelkalar: nodes [[id, ustun, qator, 'Nomi', 'izohcha'?, 'ok'|'no'|'wait'|''?, 'izoh'?, rasm?], ...]; edges [[dan, ga, 'yozuv'?, 'no'?], ...] */
export const graph = (h, say, nodes, edges, o = {}) => { const [tips, tip] = tipper(); return { v: 'graph', h, say, nodes: nodes.map(([id, x, y, n, sub, k = '', iz, img]) => ({ id, x, y, n, sub, k, img, t: tip(n, iz) })), edges, tips, ...o }; };
/** Telefon ekranlari: [['Sarlavha', [['tur', ...], ...], 'ostidagi yozuv'?], ...]. Turlar views.js dagi LINE da */
export const phone = (h, say, screens, o = {}) => ({ v: 'phone', h, say, screens, ...o });
/** Qog'oz chek: rows [['chap', 'o'ng', 'Nomi', 'izoh'], ...] */
export const slip = (h, say, title, rows, o = {}) => { const [tips, tip] = tipper(); return { v: 'slip', h, say, title, rows: rows.map(([l, r, n, iz]) => ({ l, r, t: tip(n || l, iz) })), tips, ...o }; };
/** Qora ekrandagi yozuvlar: rows [['kod', 'matn', 'ok'|'no'|''?, 'Nomi', 'izoh'], ...] */
export const term = (h, say, rows, o = {}) => { const [tips, tip] = tipper(); return { v: 'term', h, say, rows: rows.map(([c, x, k, n, iz]) => ({ c, x, k: k || '', t: tip(n, iz) })), tips, ...o }; };
/** Ajratish mashqi: bins ['No', 'Yes'] tartibida, items [['yozuv', 0|1, 'izoh'], ...]. 0: mumkin emas, 1: mumkin */
export const sort = (h, say, bins, items, o = {}) => ({ v: 'sort', h, say, bins, items, tips: items.map((x) => [x[0], x[2]]), ...o });
/** Muammo va javobi: heads ikki ustun nomi, rows [[rasm, 'muammo', 'javobi', 'izoh'], ...] */
export const fix = (h, say, heads, rows, o = {}) => { const [tips, tip] = tipper(); return { v: 'fix', h, say, heads, rows: rows.map(([img, a, b, iz]) => ({ img, a, b, t: tip(a, iz) })), tips, ...o }; };
/** Tarozi: a, b — [rasm, 'Nomi', 'qiymat'], tilt gradusda (musbat: o'ng pastga) */
export const scale = (h, say, a, b, tilt, o = {}) => ({ v: 'scale', h, say, a, b, tilt, ...o });
/** Ikki xil tarmoq: [['Nomi', 'star'|'mesh', ['qisqa', 'qatorlar']], ...] */
export const nets = (h, say, items, o = {}) => ({ v: 'nets', h, say, items, ...o });
/** T-hisoblar: [['Nomi', 'turi', ['debet qatorlar'], ['kredit qatorlar'], 'D'|'K', 'qoldiq'], ...] */
export const tacc = (h, say, items, o = {}) => ({ v: 'tacc', h, say, items, ...o });
