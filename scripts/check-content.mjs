// Kontent tekshiruvi: `npm run check`. Yangi dars/ssenariy qo'shgandan keyin ishga tushiring.
// Tekshiradi: dars ID lari unikal, sahna va vidjet nomlari mavjud, test javob indekslari to'g'ri,
// ssenariy qadamlaridagi tugunlar va balans kalitlari mavjud.
import { MODULES, LESSONS } from '../src/content/index.js';
import { SCENARIOS } from '../src/scene/scenarios.js';
import { NODE_KINDS_LIST } from './node-kinds.mjs';
import { MISSIONS, buildMission, allCards } from '../src/game/missions.js';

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
  if (m.scenario && !SCENARIOS[m.scenario]) { err(`Bob ${m.id}: ssenariy topilmadi "${m.scenario}"`); continue; }
  const b = buildMission(m);
  const ids = new Set(b.nodes.map((n) => n.id));
  b.nodes.forEach((n) => { if (!NODE_KINDS_LIST.includes(n.kind)) err(`${m.id}: noma'lum kind "${n.kind}"`); });
  b.beats.forEach((x, i) => {
    const w = `Bob ${m.id} beat ${i + 1}`;
    if (x.t === 'quiz') { if (!(x.a >= 0 && x.a < x.opts.length)) err(`${w}: noto'g'ri javob indeksi`); return; }
    if (x.t === 'split') { if (!x.parts?.length) err(`${w}: parts bo'sh`); return; }
    if (x.t === 'flow') x.moves.forEach((mv) => { if (!ids.has(mv.from) || !ids.has(mv.to)) err(`${w}: flow tuguni yo'q ${mv.from}->${mv.to}`); });
    else { if (!ids.has(x.from)) err(`${w}: from "${x.from}" yo'q`); if (x.to && !ids.has(x.to)) err(`${w}: to "${x.to}" yo'q`); }
    for (const [nid, obj] of Object.entries(x.bal || {})) {
      const n = b.nodes.find((k) => k.id === nid);
      if (!n) { err(`${w}: bal tuguni "${nid}" yo'q`); continue; }
      Object.keys(obj).forEach((k) => { if (!(k in (n.balances || {}))) err(`${w}: "${nid}" da boshlang'ich balans "${k}" yo'q`); });
    }
  });
  if (!b.beats.some((x) => x.from || x.moves)) err(`Bob ${m.id}: boshlanish tuguni yo'q`);
  if (!LESSONS.some((l) => l.id === m.lesson)) err(`Missiya ${m.id}: dars topilmadi "${m.lesson}"`);
}
const q = LESSONS.reduce((n, l) => n + l.steps.flatMap((s) => s.blocks).filter((b) => b.type === 'quiz').reduce((k, b) => k + b.questions.length, 0), 0);
console.log(`Bilim kartalari: ${allCards().length}`);
console.log(`Boblar: ${MISSIONS.length}, modullar: ${MODULES.length}, darslar: ${LESSONS.length}, ssenariylar: ${Object.keys(SCENARIOS).length}, test savollari: ${q}`);
if (errors.length) { console.error('XATOLAR:\n - ' + errors.join('\n - ')); process.exit(1); }
console.log('✅ Kontent to\'g\'ri');
