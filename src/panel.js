// Ekran qolipi: chapda sahna (rasm, harakat, savol), o'ngda DOIM ochiq "Izoh" oynasi va boshqaruv tugmalari.
// Ko'rgazma (guide/Player.js) va darslik (content/Deck.js) bir xil qolipdan foydalanadi:
// tushuntirish har doim bitta joyda turadi, savol esa faqat chapda va boshqa rangda chiqadi.
import { esc, renderPayload } from './util.js';
import { icon } from './icons.js';

export const shell = (stage, tools) => `
  <section class="player" tabindex="-1">
    <div class="pl-stage">${stage}</div>
    <div class="pl-dots" role="group" aria-label="Qadamlar"></div>
    <aside class="pl-side" aria-label="Izoh">
      <div class="px" tabindex="0" aria-live="polite"></div>
      <div class="pl-ctrl"><span class="pl-tools">${tools}</span>
        <span class="pl-nav"><button class="ib big b-prev" aria-label="Oldingi">${icon('left')}</button><button class="primary big b-next"><span>Keyingi</span>${icon('right')}</button></span></div>
    </aside>
  </section>`;

/**
 * Izoh oynasini to'ldirish.
 * top — kichik yozuv (HTML), h — sarlavha, lead — asosiy gap, paras — izoh xatboshilari (HTML),
 * items — [[nom, izoh(HTML)]] ro'yxati, onItem — bosilganda, term — ['atama','izoh'], tech — dasturchi namunasi
 */
export function fill(px, { top = '', h, lead = '', label = 'Izoh', paras = [], items = [], onItem, numbered = false, term, tech, foot = '' }) {
  px.className = 'px'; px.scrollTop = 0;
  px.innerHTML = `
    <div class="pl-kind">${top}</div><h2>${esc(h)}</h2>${lead ? `<p class="lead">${esc(lead)}</p>` : ''}
    ${paras.length || items.length ? `<div class="iz"><h3>${icon('info')}${label}</h3>${paras.slice(0, 1).map((p) => `<p>${p}</p>`).join('')}
      ${items.length ? `<ul class="its">${items.map(([t, d], k) => { const el = onItem ? 'button' : 'div'; return `<li><${el} data-i="${k}">${numbered ? `<i>${k + 1}</i>` : ''}<span>${t ? `<b>${esc(t)}</b> ` : ''}${d}</span></${el}></li>`; }).join('')}</ul>` : ''}${paras.slice(1).map((p) => `<p>${p}</p>`).join('')}</div>` : ''}
    ${term ? `<div class="tm"><h3>Yangi so'z</h3><b>${esc(term[0])}</b><p>${esc(term[1])}</p></div>` : ''}
    ${tech ? `<details><summary>Dasturchilar uchun namuna</summary><pre>${renderPayload(tech)}</pre></details>` : ''}${foot}`;
  if (onItem) px.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => onItem(+b.dataset.i); });
}

/** Ro'yxatdagi tanlangan izohni ajratib ko'rsatish */
export function pick(px, k) {
  px.querySelectorAll('[data-i]').forEach((b) => {
    const on = +b.dataset.i === k;
    b.classList.toggle('on', on); if (b.tagName === 'BUTTON') b.setAttribute('aria-pressed', String(on));
    if (on) { const r = b.getBoundingClientRect(), p = px.getBoundingClientRect(); if (r.bottom > p.bottom) px.scrollTop += r.bottom - p.bottom + 12; else if (r.top < p.top) px.scrollTop -= p.top - r.top + 12; }
  });
}

/** Savol sahnada: "SAVOL" yozuvi, savolning o'zi va harfli javoblar */
export const askHtml = (tag, q, opts) => `
  <div class="ov ask"><div class="ask-h"><b>${tag}</b><h2>${esc(q)}</h2></div>
    ${opts.map(([k, o], i) => `<button data-k="${k}"><i>${'ABCDE'[i]}</i>${esc(o)}</button>`).join('')}</div>`;

/** Savol paytida izoh oynasi: javobgacha yo'l-yo'riq, javobdan keyin natija va izoh */
export function fillAsk(px, tag, res) {
  px.className = `px qz ${res ? (res.ok ? 'ok' : 'bad') : ''}`; px.scrollTop = 0;
  px.innerHTML = !res ? `<div class="pl-kind"><b class="qtag">${tag}</b></div><h2>Javobni tanlang</h2><p class="lead">To'g'ri deb bilgan javobingizni bosing. Izohi shu yerda chiqadi.</p>`
    : `<div class="pl-kind"><b class="qtag">${tag}</b></div><h2>${res.ok ? "To'g'ri javob!" : "Noto'g'ri javob"}</h2>${res.ok ? '' : `<p class="lead">To'g'risi: ${esc(res.right)}</p>`}<div class="iz"><h3>${icon('info')}Izoh</h3><p>${esc(res.why)}</p></div>`;
}

export function paintAsk(box, pickK, right) {
  box.querySelectorAll('button').forEach((b) => { b.disabled = true; b.classList.toggle('right', +b.dataset.k === right); b.classList.toggle('wrong', +b.dataset.k === pickK && pickK !== right); });
}
