// Ovoz matnini o'qish uchun chiqarish: `node scripts/voice-script.mjs` → docs/ovoz-matni.md
// Manba: src/guide/ovoz.js (matnni o'sha yerda o'zgartiring).
import { writeFileSync } from 'node:fs';
import { CHAPTERS } from '../src/guide/chapters.js';
import { OVOZ } from '../src/guide/ovoz.js';

const out = [`# Ovoz matni

Bu fayl \`src/guide/ovoz.js\` dan yasaladi, uni qo'lda o'zgartirmang.
Har raqam ko'rgazmadagi bitta ekranga to'g'ri keladi: 1 kirish, oxirgisi xulosa, o'rtadagilar qadamlar.
`];
CHAPTERS.forEach((c, i) => out.push(`## ${i + 1}-bekat. ${c.title}\n\n${OVOZ[c.id].map((t, k) => `${k + 1}. ${t}`).join('\n')}\n`));
writeFileSync(new URL('../docs/ovoz-matni.md', import.meta.url), out.join('\n'));
const all = Object.values(OVOZ).flat();
console.log(`Bekatlar: ${CHAPTERS.length}, bo'laklar: ${all.length}, belgilar: ${all.join('').length}`);
