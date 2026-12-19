// "Fintech quruvchi" o'yinining sinovi: barcha hodisalar ishlaydi, o'ylab o'ynagan o'yinchi 24 oyni yakunlaydi,
// hech narsa qilmagan o'yinchi esa yutmaydi (muvozanat buzilmaganini tekshiradi).
import * as E from '../src/sim/engine.js';
import { EVENTS, eventById } from '../src/sim/events.js';
import { flowList } from '../src/sim/flows.js';
import { LESSONS } from '../src/content/index.js';

let errors = 0;
const fail = (m) => { console.error('❌ ' + m); errors++; };
const lessonIds = new Set(LESSONS.map((l) => l.id));
const flowIds = new Set(flowList().map((f) => f.id));
for (const f of E.FEATURES) { if (!lessonIds.has(f.lesson)) fail(`qurilma ${f.id}: dars yo'q ${f.lesson}`); if (f.flow && !flowIds.has(f.flow)) fail(`qurilma ${f.id}: flow yo'q`); }
for (const ev of EVENTS) {
  if (ev.lesson && !lessonIds.has(ev.lesson)) fail(`hodisa ${ev.id}: dars yo'q ${ev.lesson}`);
  if (ev.flow && !flowIds.has(ev.flow)) fail(`hodisa ${ev.id}: flow yo'q ${ev.flow}`);
}

function play(strategy, seed) {
  const c = E.newCompany('Test', seed);
  let guard = 0;
  while (!c.over && guard++ < 40) {
    strategy(c);
    E.endMonth(c, EVENTS);
    if (c.event) {
      const ev = eventById(c.event);
      const ok = ev.choices.map((ch, i) => i).filter((i) => !ev.choices[i].when || ev.choices[i].when(c));
      if (!ok.length) { fail(`hodisa ${ev.id}: tanlov yo'q`); break; }
      ev.text(c);
      const out = E.applyChoice(c, ev, ok[(seed + c.month) % ok.length]);
      if (typeof out.text !== 'string') fail(`hodisa ${ev.id}: natija matni yo'q`);
    }
  }
  return c;
}
const smart = (c) => {
  c.fee = 1.0; c.marketing = Math.max(10, Math.min(300, Math.round(c.cash * 0.1)));
  for (const id of ['twofa', 'qr', 'license', 'antifraud', 'kyc', 'ledger', 'humo', 'servers', 'support']) { if (c.built[id]) continue; if (c.cash > E.featureById(id).cost + 150) E.build(c, id); break; }
};
let smartDone = 0, passiveWin = 0;
for (let seed = 1; seed <= 20; seed++) {
  const a = play(smart, seed); if (a.over?.reason === 'done') smartDone++;
  const b = play(() => {}, seed); if (b.over?.reason === 'done' && E.valuation(b) > 10000) passiveWin++;
}
if (smartDone < 14) fail(`o'ylab o'ynagan o'yinchi 20 dan atigi ${smartDone} marta yakunladi`);
if (passiveWin > 2) fail(`hech narsa qilmagan o'yinchi ${passiveWin} marta katta natija oldi`);
console.log(`Fintech quruvchi: ${E.FEATURES.length} qurilma, ${EVENTS.length} hodisa, ${flowIds.size} "Pul yo'li"; o'ylab o'ynaganda ${smartDone}/20 yakun`);
if (errors) process.exit(1);
console.log('✅ O\'yin mantiqi to\'g\'ri');
