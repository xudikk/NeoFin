// Darslik slaydlari uchun qisqa yordamchilar. Har slaydda BITTA fikr:
//   h — sarlavha (42 belgigacha), say — ekrandagi bitta gap (110 belgigacha), to'liq izoh izoh.js da, o.more — uning ikkinchi xatboshisi (HTML).
//   o.dev: true — slayd dasturchilar uchun ekanini bildiruvchi belgi.
// Rasm nomlari: public/img/*.webp (scripts/thumbs.mjs yasaydi).

/** Ulushlar: [['Kim', son, 'rang'], ...] */
export const share = (h, say, unit, items, o = {}) => ({ v: 'share', h, say, unit, items, ...o });
/** Kod, bo'lib-bo'lib tushuntiriladi: notes = [[boshSatr, oxirgiSatr, 'izoh'], ...] (1 dan) */
export const code = (h, say, src, notes, o = {}) => ({ v: 'code', h, say, src, notes, dev: true, ...o });
/** Laboratoriya: widgets/index.js dagi nom */
export const lab = (name, h, say, o = {}) => ({ v: 'lab', name, h, say, ...o });
/** Jonli 3D ko'rgazma: guide/chapters.js dagi bekatlar */
export const show = (ids, h, say, o = {}) => ({ v: 'show', ids: [].concat(ids), h, say, ...o });

// ---- Mavzuga mos ko'rgazmalar (chizilishi: views.js). Har slaydga mazmunini ko'rsatadigan turini tanlang.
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
/** Uzun raqam yoki xabar bo'laklari, bitta chiziqda: [['8600', 'Nomi', 'izoh'], ...] */
export const ruler = (h, say, items, o = {}) => { const [tips, tip] = tipper(); return { v: 'ruler', h, say, items: items.map(([x, n, iz]) => ({ x, n, t: tip(n, iz) })), tips, ...o }; };
/** Ikki narsa bir xil savollar bo'yicha: a, b [rasm, 'Nomi'], rows [['nima haqida', 'chapdagisi', 'o'ngdagisi'], ...] */
export const duel = (h, say, a, b, rows, o = {}) => ({ v: 'duel', h, say, a, b, rows, ...o });
/** Yonma-yon kod: [['Nomi', 'kod', 'ostidagi yozuv', 'ok'|'no'|''?], ...] */
export const panes = (h, say, items, o = {}) => ({ v: 'panes', h, say, items, dev: true, ...o });
/** Belgilangan ro'yxat: [['yozuv', 'izoh'?, 'belgi'?], ...]. Belgi berilmasa, galochka */
export const check = (h, say, rows, o = {}) => { const [tips, tip] = tipper(); return { v: 'check', h, say, rows: rows.map(([x, iz, m]) => ({ x, m, t: tip(x, iz) })), tips, ...o }; };
/** Himoya qatlamlari, tashqarisidan ichkarisiga: core — markazdagi [rasm, 'Nomi'], layers [['Nomi', 'izoh'], ...] */
export const rings = (h, say, core, layers, o = {}) => { const [tips, tip] = tipper(); return { v: 'rings', h, say, core, layers: layers.map(([n, iz]) => ({ n, t: tip(n, iz) })), tips, ...o }; };
/** Zinapoya, tartibli bosqichlar: [['Nomi', 'izohcha'?, 'izoh'?], ...] */
export const stairs = (h, say, steps, o = {}) => { const [tips, tip] = tipper(); return { v: 'stairs', h, say, steps: steps.map(([n, sub, iz]) => ({ n, sub, t: tip(n, iz) })), tips, ...o }; };
/** Chegarasi bor o'lchagich: [['Nomi', to'lgani 0–100, 'qiymat', 'izoh'?], ...] */
export const meter = (h, say, items, o = {}) => { const [tips, tip] = tipper(); return { v: 'meter', h, say, items: items.map(([n, p, val, iz]) => ({ n, p, val, t: tip(n, iz) })), tips, ...o }; };
/** Kichik bank kartalari: [['Nomi', 'kartadagi yozuv', rang, 'izoh'], ...] */
export const minis = (h, say, items, o = {}) => { const [tips, tip] = tipper(); return { v: 'minis', h, say, items: items.map(([n, x, c, iz]) => ({ n, x, c, t: tip(n, iz) })), tips, ...o }; };
/** Sonlar o'qi: ticks [2, 3, 4], rows [['Nomi', [[dan, ga], ...], 'natija'], ...] */
export const axis = (h, say, ticks, rows, o = {}) => ({ v: 'axis', h, say, ticks, rows, ...o });
