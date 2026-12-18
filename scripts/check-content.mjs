// Kontent tekshiruvi: `npm run check`. Yangi dars/ssenariy qo'shgandan keyin ishga tushiring.
// Tekshiradi: dars ID lari unikal, sahna va vidjet nomlari mavjud, test javob indekslari to'g'ri,
// ssenariy qadamlaridagi tugunlar va balans kalitlari mavjud.
import { MODULES, LESSONS } from '../src/content/index.js';
import { SCENARIOS } from '../src/scene/scenarios.js';
import { NODE_KINDS_LIST } from './node-kinds.mjs';
import { MISSIONS } from '../src/game/missions.js';

const WIDGETS = ['luhn', 'ledger', 'idempotency', 'race', 'loan', 'deposit', 'multiplier', 'fx', 'fraud', 'netting'];
const errors = [];
const err = (m) => errors.push(m);

const ids = new Set();
for (const l of LESSONS) {
  if (ids.has(l.id)) err(`Takroriy dars ID: ${l.id}`);
  ids.add(l.id);
  if (!l.steps?.length) err(`${l.id}: bosqich yo'q`);
  l.steps.forEach((st, si) => st.blocks.forEach((b) => {
    const where = `${l.id} / ${si + 1}-bosqich`;
    if (b.type === 'scene') {
      if (!SCENARIOS[b.id]) err(`${where}: sahna topilmadi "${b.id}"`);
      (b.variants || []).forEach((v) => { if (!SCENARIOS[v]) err(`${where}: variant topilmadi "${v}"`); });
    }
    if (b.type === 'widget' && !WIDGETS.includes(b.name)) err(`${where}: vidjet topilmadi "${b.name}"`);
    if (b.type === 'quiz') b.questions.forEach((q) => {
      if (!(q.a >= 0 && q.a < q.opts.length)) err(`${where}: noto'g'ri javob indeksi — "${q.q}"`);
    });
  }));
}
for (const sc of Object.values(SCENARIOS)) {
  const nodes = new Set(sc.nodes.map((n) => n.id));
  sc.nodes.forEach((n) => { if (!NODE_KINDS_LIST.includes(n.kind)) err(`${sc.id}: noma'lum kind "${n.kind}"`); });
  sc.steps.forEach((s, i) => {
    if (!nodes.has(s.from)) err(`${sc.id} qadam ${i + 1}: from "${s.from}" yo'q`);
    if (s.to && !nodes.has(s.to)) err(`${sc.id} qadam ${i + 1}: to "${s.to}" yo'q`);
    for (const [nid, obj] of Object.entries(s.bal || {})) {
      if (!nodes.has(nid)) { err(`${sc.id} qadam ${i + 1}: bal tuguni "${nid}" yo'q`); continue; }
      const init = sc.nodes.find((n) => n.id === nid).balances || {};
      Object.keys(obj).forEach((k) => { if (!(k in init)) err(`${sc.id} qadam ${i + 1}: "${nid}" da boshlang'ich balans "${k}" yo'q`); });
    }
  });
}
// o'yin missiyalari: ssenariy va bog'langan dars mavjud bo'lishi kerak
const mids = new Set();
for (const m of MISSIONS) {
  if (mids.has(m.id)) err(`Takroriy missiya ID: ${m.id}`);
  mids.add(m.id);
  if (!SCENARIOS[m.scenario]) err(`Missiya ${m.id}: ssenariy topilmadi "${m.scenario}"`);
  if (!LESSONS.some((l) => l.id === m.lesson)) err(`Missiya ${m.id}: dars topilmadi "${m.lesson}"`);
}
const q = LESSONS.reduce((n, l) => n + l.steps.flatMap((s) => s.blocks).filter((b) => b.type === 'quiz').reduce((k, b) => k + b.questions.length, 0), 0);
console.log(`Missiyalar: ${MISSIONS.length}, modullar: ${MODULES.length}, darslar: ${LESSONS.length}, ssenariylar: ${Object.keys(SCENARIOS).length}, test savollari: ${q}`);
if (errors.length) { console.error('XATOLAR:\n - ' + errors.join('\n - ')); process.exit(1); }
console.log('✅ Kontent to\'g\'ri');
