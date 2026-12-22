// Kontent tekshiruvi: `npm run check`. Bekat yoki dars o'zgartirgandan keyin ishga tushiring.
import { existsSync, readFileSync } from 'node:fs';
import { MODULES, LESSONS } from '../src/content/index.js';
import { CHAPTERS, PARTS, balancesAt, glossary } from '../src/guide/chapters.js';
import { OVOZ } from '../src/guide/ovoz.js';
import { WIDGETS } from '../src/widgets/index.js';

const errors = [];
const err = (m) => errors.push(m);
const uniq = (list, what) => list.forEach((x, i) => { if (list.indexOf(x) !== i) err(`Takroriy ${what}: ${x}`); });
const read = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

// 3D model turlari (three.js ni yuklamasdan, matndan o'qiladi)
const src = read('src/guide/models.js');
const KINDS = [...src.slice(src.indexOf('const BUILDERS'), src.indexOf('export const KINDS')).matchAll(/^ {2}(\w+)\(k, c\)/gm)].map((m) => m[1]);
const CARGO = ['msg', 'money', 'no'];
const MAX_SAY = 110, MAX_TITLE = 42, MAX_TAG = 28, MIN_IZOH = 150; // sarlavha va asosiy gap qisqa, izoh esa yetarlicha to'liq
const izoh = (x, w) => { const n = [...(x.izoh || []), ...(x.v === 'tiles' ? x.items.map((i) => i[2]) : []), ...(x.tips || []).map((i) => i[1])].join(' ').replace(/<[^>]+>/g, '').length; if (n < MIN_IZOH) err(`${w}: izoh yo'q yoki qisqa (${n}): ${x.h}`); if (/\?/.test(x.h + x.say)) err(`${w}: so'roq belgisi faqat savolda bo'lsin: ${x.h}`); };

// ---- bekatlar
uniq(CHAPTERS.map((c) => c.id), 'bekat');
for (const c of CHAPTERS) {
  const ids = c.nodes.map((n) => n.id), has = (id, w) => { if (!ids.includes(id)) err(`${w}: "${id}" binosi yo'q`); };
  uniq(ids, `bino (${c.id})`);
  if (!PARTS.includes(c.part)) err(`${c.id}: qism noma'lum`);
  if (!LESSONS.some((l) => l.id === c.lesson)) err(`${c.id}: dars topilmadi "${c.lesson}"`);
  if (c.sum?.length !== 3) err(`${c.id}: xulosa 3 ta gap bo'lishi kerak`);
  if (c.intro.length > MAX_SAY) err(`${c.id}: kirish gapi uzun (${c.intro.length})`);
  if (c.steps.at(-1).t !== 'ask') err(`${c.id}: oxirgi qadam savol bo'lishi kerak`);
  c.nodes.forEach((n, i) => {
    if (!KINDS.includes(n.kind)) err(`${c.id}/${n.id}: model yo'q "${n.kind}"`);
    c.nodes.slice(i + 1).forEach((m) => { const d = Math.hypot(n.at[0] - m.at[0], n.at[1] - m.at[1]); if (d < 4.6) err(`${c.id}: ${n.id} va ${m.id} juda yaqin (${d.toFixed(1)})`); });
  });
  const start = balancesAt(c, -1), used = new Set();
  c.steps.forEach((s, i) => {
    const w = `${c.id}, ${i + 1}-qadam`;
    if (s.t === 'ask') { if (!s.opts[s.a] || !s.why) err(`${w}: savol noto'g'ri`); return; }
    if (!s.h || s.h.length > MAX_TITLE) err(`${w}: sarlavha yo'q yoki uzun: ${s.h}`);
    if (!s.say || s.say.length > MAX_SAY) err(`${w}: gap yo'q yoki uzun (${s.say?.length})`);
    izoh(s, w);
    [].concat(s.at || []).forEach((id) => { has(id, w); used.add(id); });
    (s.t === 'move' ? [s] : s.moves || []).forEach((m) => {
      has(m.from, w); has(m.to, w); used.add(m.from); used.add(m.to);
      if (m.from === m.to || !CARGO.includes(m.kind)) err(`${w}: yuk noto'g'ri`);
      if (!m.tag || m.tag.length > MAX_TAG) err(`${w}: yuk yozuvi yo'q yoki uzun: ${m.tag}`);
    });
    if (s.t === 'split') { const t = s.parts.reduce((a, p) => a + p.n, 0); if (Math.abs(t - s.sum) > 0.001) err(`${w}: ulushlar yig'indisi ${t}, kerak ${s.sum}`); }
    for (const [id, o] of Object.entries({ ...s.d, ...s.set })) { has(id, w); for (const k of Object.keys(o)) if (!(k in (start[id] || {}))) err(`${w}: ${id} da "${k}" balansi yo'q`); }
  });
  ids.forEach((id) => { if (!used.has(id)) err(`${c.id}: "${id}" binosi hech qaysi qadamda qatnashmaydi`); });
  if (!errors.length) c.steps.forEach((_, i) => { for (const [id, b] of Object.entries(balancesAt(c, i))) for (const [k, v] of Object.entries(b)) if (typeof v === 'number' && !(v >= 0)) err(`${c.id}, ${i + 1}-qadam: ${id} "${k}" = ${v}`); });
}

// ---- ovoz matni: kirish + har qadam + xulosa
uniq(Object.keys(OVOZ), 'ovoz');
Object.keys(OVOZ).forEach((id) => { if (!CHAPTERS.some((c) => c.id === id)) err(`Ovoz: bekat topilmadi "${id}"`); });
for (const c of CHAPTERS) {
  const v = OVOZ[c.id] || [];
  if (v.length !== c.steps.length + 2) err(`Ovoz, ${c.id}: ${v.length} bo'lak, kerak ${c.steps.length + 2}`);
  v.forEach((t, i) => {
    const w = `Ovoz, ${c.id}, ${i + 1}-bo'lak`;
    if (/[\d$€%<>\u0400-\u04ff]/.test(t)) err(`${w}: raqam, belgi yoki kirill harfi bor: ${t}`);
    if (t.length > 300) err(`${w}: uzun (${t.length})`);
    if (c.steps[i - 1]?.t === 'ask' && !t.endsWith('?')) err(`${w}: savol bo'lishi kerak`);
  });
}

// ---- darslar (slaydlar)
uniq(LESSONS.map((l) => l.id), 'dars');
const img = (x, w) => { if (x[0] !== '=' && !existsSync(new URL(`../public/img/${x}.webp`, import.meta.url))) err(`${w}: rasm yo'q "${x}"`); };
for (const l of LESSONS) {
  img(l.img, l.id);
  l.cards.forEach((c, i) => {
    const w = `${l.id}, ${i + 1}-slayd`;
    if (!c.h || c.h.length > MAX_TITLE) err(`${w}: sarlavha yo'q yoki uzun (${c.h?.length}): ${c.h}`);
    if (!c.say || c.say.length > MAX_SAY) err(`${w}: gap yo'q yoki uzun (${c.say?.length})`);
    izoh(c, w);
    if (c.v === 'big') img(c.img, w);
    if (c.v === 'tiles') { if (c.items.length > 6) err(`${w}: kartochka ko'p`); c.items.forEach((x) => { img(x[0], w); if (x[2].replace(/<[^>]+>/g, '').length > 210) err(`${w}: "${x[1]}" izohi uzun`); }); }
    (c.tips || []).forEach(([t, d]) => { if (d.replace(/<[^>]+>/g, '').length > 210) err(`${w}: "${t}" izohi uzun`); });
    if (c.v === 'seq') { c.who.forEach((x) => img(x[0], w)); if (c.who.length > 4) err(`${w}: qatnashchi ko'p`); c.msgs.forEach((m) => { if (!c.who[m.a] || !c.who[m.b]) err(`${w}: xabar egasi yo'q: ${m.x}`); }); }
    if (c.v === 'graph') { const ids = c.nodes.map((n) => n.id); c.nodes.forEach((n) => n.img && img(n.img, w)); c.edges.flatMap((e) => e.slice(0, 2)).forEach((id) => { if (!ids.includes(id)) err(`${w}: tugun yo'q "${id}"`); }); }
    if (c.v === 'book') c.rows.forEach((r) => { if (r.c.length !== c.cols.length) err(`${w}: katak soni mos emas: ${r.c[0]}`); });
    if (c.v === 'phone' && c.screens.length > 3) err(`${w}: ekran ko'p`);
    if (c.v === 'fix') c.rows.forEach((r) => img(r.img, w));
    if (c.v === 'scale') [c.a, c.b].forEach((x) => img(x[0], w));
    if (l.cards[i + 1]?.v === c.v && !['code', 'lab'].includes(c.v)) err(`${w}: ketma-ket ikki slayd bir xil turda (${c.v})`);
    if (c.v === 'path') c.nodes.forEach((x) => img(x[0], w));
    if (c.v === 'vs') [c.a, c.b].forEach((x) => { img(x[0], w); if (x[2].length > 3) err(`${w}: qator ko'p`); });
    if (c.v === 'code') { const n = c.src.split('\n').length; c.notes.forEach(([a, b]) => { if (a < 1 || b > n || a > b) err(`${w}: kod izohi satri noto'g'ri ${a}–${b} (${n})`); }); }
    if (c.v === 'lab' && !WIDGETS[c.name]) err(`${w}: vidjet topilmadi "${c.name}"`);
    if (c.v === 'show') c.ids.forEach((id) => { if (!CHAPTERS.some((x) => x.id === id)) err(`${w}: bekat topilmadi "${id}"`); });
  });
  uniq(l.quiz.map((q) => q.q), `savol (${l.id})`);
  l.quiz.forEach((q) => { if (!q.opts[q.a] || !q.why) err(`${l.id}: savol noto'g'ri: ${q.q}`); });
}

// ---- versiyalar bir xil bo'lsin (reliz uchun)
const v = JSON.parse(read('package.json')).version;
const others = { 'package-lock.json': JSON.parse(read('package-lock.json')).version, 'tauri.conf.json': JSON.parse(read('src-tauri/tauri.conf.json')).version, 'Cargo.toml': read('src-tauri/Cargo.toml').match(/^version = "(.+)"/m)[1] };
for (const [f, x] of Object.entries(others)) if (x !== v) err(`Versiya: package.json ${v}, ${f} ${x}`);

console.log(`Bekatlar: ${CHAPTERS.length}, qadamlar: ${CHAPTERS.reduce((a, c) => a + c.steps.length, 0)}, atamalar: ${glossary().length}, modullar: ${MODULES.length}, darslar: ${LESSONS.length}, slaydlar: ${LESSONS.reduce((a, l) => a + l.cards.length, 0)}, savollar: ${LESSONS.reduce((a, l) => a + l.quiz.length, 0)}`);
if (errors.length) { console.error('XATOLAR:\n - ' + errors.join('\n - ')); process.exit(1); }
console.log("Kontent to'g'ri");
