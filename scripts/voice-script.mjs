// Ovoz yozish uchun matn: `node scripts/voice-script.mjs` → docs/ovoz-matni.md
// Matn chapters.js dan olinadi, shuning uchun ekrandagi gap bilan doim bir xil.
import { writeFileSync } from 'node:fs';
import { CHAPTERS } from '../src/guide/chapters.js';

/** Bekatning o'qiladigan gaplari: kirish, har qadam (savolda — savolning o'zi), xulosa */
export const voiceLines = (c) => [c.intro, ...c.steps.map((s) => (s.t === 'ask' ? s.q : s.say)), ...c.sum];

const out = [`# Ovoz yozish uchun matn

- Har bekat uchun **bitta** ovozli xabar yozing (Telegram bo'laveradi). Fayl nomi yoki izohiga bekat raqamini yozing.
- Boshida hech narsa demang, to'g'ridan-to'g'ri 1-gapdan boshlang. Raqamlarni o'qimang.
- Har gapdan keyin **2 soniya jim turing**. Gap ichida uzoq to'xtamang: fayl shu jimlik bo'yicha bo'linadi.
- Adashsangiz, 2 soniya jim turib, o'sha gapni boshidan ayting va qaysi gap ekanini menga yozing.
- Tinch xona, telefon og'izdan bir qarich uzoqda, hamma bekatda bir xil joyda.
`];
CHAPTERS.forEach((c, i) => out.push(`## ${i + 1}-bekat. ${c.title}\n\n${voiceLines(c).map((t, k) => `${k + 1}. ${t}`).join('\n')}\n`));
writeFileSync(new URL('../docs/ovoz-matni.md', import.meta.url), out.join('\n'));
console.log(CHAPTERS.map((c, i) => `${i + 1}:${voiceLines(c).length}`).join(' '), 'jami', CHAPTERS.reduce((a, c) => a + voiceLines(c).length, 0), 'belgi', CHAPTERS.reduce((a, c) => a + voiceLines(c).join('').length, 0));
