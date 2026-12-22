// Kichik yordamchi funksiyalar

/** Telefon yoki planshetmi (barmoq bilan boshqariladigan ekran) */
export const isTouch = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
export const isTauri = typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
export const RELEASES_URL = 'https://github.com/xudikk/NeoFin/releases/latest';
export const isMobileOS = typeof navigator !== 'undefined' && /Android|iPhone|iPad/i.test(navigator.userAgent);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function fmtNum(n, frac = 0) {
  const neg = n < 0;
  const [i, f] = Math.abs(n).toFixed(frac).split('.');
  return (neg ? '−' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (f ? ',' + f : '');
}

export function fmtMoney(n, currency = 'so\'m') {
  if (currency === '%') return fmtNum(n, 2) + '%';
  if (currency === '$' || currency === '€') return (n < 0 ? '−' : '') + currency + fmtNum(Math.abs(n), 2);
  return fmtNum(n) + ' ' + currency;
}

// JSON obyektini rangli qilib chiqarish (scene payload, kod bloklari uchun)
export function renderPayload(p) {
  if (typeof p === 'string') return esc(p);
  const json = JSON.stringify(p, null, 2);
  return esc(json)
    .replace(/(&quot;[^&]*?&quot;)(\s*:)/g, '<span class="k">$1</span>$2')
    .replace(/:\s(&quot;.*?&quot;)/g, ': <span class="s">$1</span>')
    .replace(/:\s(-?\d+(\.\d+)?|true|false|null)/g, ': <span class="n">$1</span>');
}

export function el(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

export function toast(msg, kind = '') {
  const d = el(`<div class="toast ${kind}">${msg}</div>`);
  document.getElementById('toast-root').append(d);
  setTimeout(() => d.remove(), 3800);
}

export function modal(html, onMount, opts = {}) {
  const back = el(`<div class="modal-back"><div class="modal">${html}</div></div>`);
  if (!opts.sticky) back.addEventListener('click', (e) => { if (e.target === back) back.remove(); });
  document.getElementById('modal-root').append(back);
  onMount?.(back.querySelector('.modal'), () => back.remove());
  return () => back.remove();
}

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
