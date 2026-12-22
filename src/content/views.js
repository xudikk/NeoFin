// Mavzuga mos ko'rgazmalar: har biri slayd ma'lumotidan HTML yasaydi (ma'lumot shakli: cards.js).
// data-t="k" bo'lgan element bosiladi va o'ngdagi izoh bilan bog'lanadi (Deck.js → picker).
import { esc } from '../util.js';
import { icon } from '../icons.js';

export const pic = (x, cls = '') => (x[0] === '=' ? `<span class="glyph ${cls}">${esc(x.slice(1))}</span>` : `<img class="${cls}" src="/img/${x}.webp" alt="" width="384" height="384">`);
/** Izohi bor element tugma bo'ladi, yo'g'i oddiy blok */
const box = (t, cls, style, inner) => (t === null || t === undefined ? `<div class="${cls}" style="${style}">${inner}</div>` : `<button data-t="${t}" class="${cls}" style="${style}">${inner}</button>`);
const late = (k, step = 0.35) => `animation-delay:${(k * step).toFixed(2)}s`;
const sign = (x) => (/^\+/.test(x) ? 'up' : /^[−-][\d$]/.test(x) ? 'down' : '');

const LINE = {
  big: ([a, b]) => `<div class="l-big"><b>${esc(a)}</b>${b ? `<span>${esc(b)}</span>` : ''}</div>`,
  row: ([a, b]) => `<div class="l-row"><span>${esc(a)}</span><b>${esc(b)}</b></div>`,
  field: ([a, b]) => `<div class="l-field"><span>${esc(a)}</span><b>${esc(b)}</b></div>`,
  btn: ([a]) => `<div class="l-btn">${esc(a)}</div>`,
  them: ([a]) => `<div class="l-them">${esc(a)}</div>`,
  me: ([a]) => `<div class="l-me">${esc(a)}</div>`,
  ok: ([a]) => `<div class="l-ok">${icon('check')}${esc(a)}</div>`,
  no: ([a]) => `<div class="l-no">${icon('no')}${esc(a)}</div>`,
  url: ([a]) => `<div class="l-url">${esc(a)}</div>`,
  on: ([a]) => `<div class="l-sw on"><span>${esc(a)}</span><i></i></div>`,
  off: ([a]) => `<div class="l-sw"><span>${esc(a)}</span><i></i></div>`,
  note: ([a]) => `<div class="l-note">${esc(a)}</div>`,
};

const net = (kind) => {
  const R = 78, P = Array.from({ length: 7 }, (_, k) => { const a = (k / 7) * 2 * Math.PI - Math.PI / 2; return [100 + R * Math.cos(a), 100 + R * Math.sin(a)]; });
  const line = ([a, b], [c, d]) => `<line x1="${a}" y1="${b}" x2="${c}" y2="${d}"/>`;
  const links = kind === 'star' ? P.map((p) => line(p, [100, 100])) : P.flatMap((p, i) => P.slice(i + 1).map((q) => line(p, q)));
  const page = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-12" y="-15" width="24" height="30" rx="3"/><path d="M-6 -7H6M-6 0H6M-6 7H2"/></g>`;
  return `<svg viewBox="0 0 200 200" class="net" aria-hidden="true"><g class="ln-s">${links.join('')}</g>${kind === 'star' ? P.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8"/>`).join('') + page(100, 100, 1.7) : P.map(([x, y]) => page(x, y, 1)).join('')}</svg>`;
};

export const VIEWS = {
  seq(s) {
    const n = s.who.length;
    return `<div class="sq sheet" style="--n:${n}"><div class="sq-who">${s.who.map(([im, t]) => `<div>${pic(im)}<b>${esc(t)}</b></div>`).join('')}</div>
      <div class="sq-body">${s.who.map((_, k) => `<i class="life" style="left:${((k + 0.5) / n) * 100}%"></i>`).join('')}${s.msgs.map((m, k) => {
    const lo = Math.min(m.a, m.b), self = m.a === m.b, w = self ? 1 : Math.abs(m.a - m.b);
    return box(m.t, `sq-m ${m.k} ${self ? 'self' : m.b < m.a ? 'rtl' : ''}`, `margin-left:${((lo + (self ? 0 : 0.5)) / n) * 100}%;width:${(w / n) * 100}%;${late(k, 0.45)}`, `<span>${esc(m.x)}</span>${self ? '' : `<i>${m.k === 'no' ? icon('no') : ''}</i>`}`);
  }).join('')}</div></div>`;
  },

  time: (s) => `<div class="tl sheet"><div class="tl-in">${s.pts.map((x, i) => box(x.t, `tl-p ${i % 2 ? 'low' : ''} ${x.k}`, `--p:${x.p};${late(i, 0.4)}`, `<b>${esc(x.when)}</b><span>${esc(x.x)}</span>`)).join('')}
    <div class="tl-ax">${s.spans.map(([a, b, x, c]) => `<div style="left:${a}%;width:${b - a}%;background:${c}">${esc(x)}</div>`).join('')}</div>${s.pts.map((x, i) => `<i class="tl-d ${x.k} ${i % 2 ? 'low' : ''}" style="left:${x.p}%"></i>`).join('')}</div></div>`,

  book: (s) => `<div class="bk" style="--cols:minmax(0,1.5fr) repeat(${s.cols.length - 1},minmax(0,1fr))"><div class="bk-h">${s.cols.map((c) => `<span>${esc(c)}</span>`).join('')}</div>${s.rows.map((r, k) => box(r.t, `bk-r ${r.k}`, late(k, 0.3), r.c.map((c) => `<span class="${sign(c)}">${esc(c)}</span>`).join(''))).join('')}</div>`,

  stack(s) {
    const max = Math.max(...s.cols.map((c) => c.ps.reduce((a, p) => a + p.w, 0)));
    return `<div class="sk n${s.cols.length}">${s.cols.map((c) => `<div class="sk-c"><div class="sk-b">${c.ps.map((p, k) => box(p.t, 'sk-p', `flex-basis:${(p.w / max) * 100}%;background:${p.c};${late(k, 0.25)}`, `<b>${esc(p.val)}</b><span>${esc(p.x)}</span>`)).join('')}</div><h3>${esc(c.n)}</h3></div>`).join(s.eq ? `<div class="sk-eq">${esc(s.eq)}</div>` : '')}</div>`;
  },

  bars(s) {
    const max = Math.max(...s.items.map((x) => x.w));
    return `<div class="br sheet">${s.items.map((x, k) => box(x.t, 'br-r', '', `<span>${esc(x.x)}</span><b>${esc(x.val)}</b><i><u style="width:${(x.w / max) * 100}%;background:${x.c};${late(k, 0.3)}"></u></i>`)).join('')}</div>`;
  },

  lanes: (s) => `<div class="lc sheet"><div class="lc-h"><b>${esc(s.who[0])}</b><span>${esc(s.mid)}</span><b>${esc(s.who[1])}</b></div>${s.rows.map(([w, x, mid, k = ''], i) => `<div class="lc-r" style="${late(i, 0.5)}"><div class="${w === 0 ? `lc-b ${k}` : ''}">${w === 0 ? esc(x) : ''}</div><span class="${k}">${esc(mid)}</span><div class="${w === 1 ? `lc-b ${k}` : ''}">${w === 1 ? esc(x) : ''}</div></div>`).join('')}</div>`,

  graph(s) {
    const X = Math.max(...s.nodes.map((n) => n.x)) + 1, Y = Math.max(...s.nodes.map((n) => n.y)) + 1;
    return `<div class="gr sheet" style="--x:${X};--y:${Y}"><svg aria-hidden="true"></svg>${s.nodes.map((n) => box(n.t, `gr-n ${n.k} ${n.img ? 'im' : ''}`, `left:${((n.x + 0.5) / X) * 100}%;top:${((n.y + 0.5) / Y) * 100}%`, `${n.img ? pic(n.img) : ''}<b>${esc(n.n)}</b>${n.sub ? `<span>${esc(n.sub)}</span>` : ''}`)).join('')}</div>`;
  },

  phone: (s) => `<div class="phs n${s.screens.length}">${s.screens.map(([t, ls, cap], k) => `<figure style="${late(k, 0.4)}"><div class="ph"><div class="ph-t">${esc(t)}</div><div class="ph-b">${ls.map(([ty, ...x]) => LINE[ty](x)).join('')}</div></div>${cap ? `<figcaption>${esc(cap)}</figcaption>` : ''}</figure>`).join('')}</div>`,

  slip: (s) => `<div class="sl"><h3>${esc(s.title)}</h3>${s.rows.map((r) => box(r.t, 'sl-r', '', `<span>${esc(r.l)}</span><b>${esc(r.r)}</b>`)).join('')}</div>`,

  term: (s) => `<div class="tm-s">${s.rows.map((r, k) => box(r.t, `tm-r ${r.k}`, late(k, 0.18), `<code>${esc(r.c)}</code><span>${esc(r.x)}</span>`)).join('')}</div>`,

  sort: (s) => `<div class="so"><div class="so-q" aria-live="polite"></div><div class="so-bins">${s.bins.map((b, k) => `<div class="so-bin ${k ? 'yes' : 'not'}"><button data-bin="${k}">${icon(k ? 'check' : 'no')}${esc(b)}</button><ul></ul></div>`).join('')}</div></div>`,

  fix: (s) => `<div class="fx sheet"><div class="fx-h"><b>${esc(s.heads[0])}</b><b>${esc(s.heads[1])}</b></div>${s.rows.map((r, k) => box(r.t, 'fx-r', late(k, 0.15), `${pic(r.img)}<span>${esc(r.a)}</span>${icon('right')}<b>${esc(r.b)}</b>`)).join('')}</div>`,

  scale(s) {
    const pan = (x, side) => `<div class="sc-p ${side}"><i></i>${pic(x[0])}<b>${esc(x[1])}</b><span>${esc(x[2])}</span></div>`;
    return `<div class="sc" style="--tilt:${s.tilt}deg"><div class="sc-beam">${pan(s.a, 'l')}${pan(s.b, 'r')}</div><div class="sc-post"></div></div>`;
  },

  nets: (s) => `<div class="nt">${s.items.map(([t, k, li]) => `<div class="sheet"><h3>${esc(t)}</h3>${net(k)}<ul>${li.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>`,

  tacc: (s) => `<div class="ta">${s.items.map(([t, ty, D, K, side, bal]) => {
    const col = (n, li, on) => `<div><i>${n}</i>${li.map((x) => `<span>${esc(x)}</span>`).join('')}${on ? `<b>${esc(bal)}</b>` : ''}</div>`;
    return `<div class="sheet"><h3>${esc(t)}</h3><small>${esc(ty)}</small><div class="ta-t">${col('Debet', D, side === 'D')}${col('Kredit', K, side === 'K')}</div></div>`;
  }).join('')}</div>`,

  ruler: (s) => `<div class="ru sheet">${s.items.map((x, k) => box(x.t, 'ru-s', `--h:${[212, 265, 152, 28][k % 4]};${late(k, 0.2)}`, `<code>${esc(x.x)}</code><i></i><b>${esc(x.n)}</b>`)).join('')}</div>`,

  duel: (s) => `<div class="du sheet"><div class="du-h"><div>${pic(s.a[0])}<b>${esc(s.a[1])}</b></div><i></i><div>${pic(s.b[0])}<b>${esc(s.b[1])}</b></div></div>${s.rows.map(([q, a, b], k) => `<div class="du-r" style="${late(k, 0.3)}"><b>${esc(a)}</b><span>${esc(q)}</span><b>${esc(b)}</b></div>`).join('')}</div>`,

  panes: (s) => `<div class="pa">${s.items.map(([t, code, note, k = '']) => `<div class="${k}"><h3>${k ? icon(k === 'ok' ? 'check' : 'no') : ''}${esc(t)}</h3><pre tabindex="0">${esc(code)}</pre><p>${esc(note)}</p></div>`).join('')}</div>`,

  check: (s) => `<div class="ck">${s.rows.map((r, k) => box(r.t, 'ck-r', late(k, 0.25), `<i>${r.m ? esc(r.m) : icon('check')}</i><span>${esc(r.x)}</span>`)).join('')}</div>`,

  rings: (s) => `<div class="rg" style="--n:${s.layers.length}">${s.layers.map((l, k) => box(l.t, 'rg-l', `--k:${k};${late(k, 0.25)}`, `<b>${esc(l.n)}</b>`)).join('')}<div class="rg-c" style="--k:${s.layers.length}">${pic(s.core[0])}<b>${esc(s.core[1])}</b></div></div>`,

  stairs: (s) => `<div class="sr">${s.steps.map((x, k) => box(x.t, 'sr-s', `height:${46 + (54 * k) / Math.max(1, s.steps.length - 1)}%;${late(k, 0.3)}`, `<i>${k + 1}</i><b>${esc(x.n)}</b>${x.sub ? `<span>${esc(x.sub)}</span>` : ''}`)).join('')}</div>`,

  meter: (s) => `<div class="me sheet">${s.items.map((x, k) => box(x.t, 'me-r', '', `<span>${esc(x.n)}</span><b>${esc(x.val)}</b><i><u style="width:${x.p}%;${late(k, 0.3)}"></u></i>`)).join('')}</div>`,

  minis: (s) => `<div class="mi">${s.items.map((x, k) => box(x.t, 'mi-c', `background:${x.c};${late(k, 0.2)}`, `<b>${esc(x.n)}</b><i></i><span>${esc(x.x)}</span>`)).join('')}</div>`,

  axis(s) {
    const lo = s.ticks[0] - 0.3, X = (n) => ((n - lo) / (s.ticks.at(-1) + 0.3 - lo)) * 400, num = (n) => String(n).replace('.', ',');
    return `<div class="ax sheet">${s.rows.map(([t, js, res]) => `<h3>${esc(t)}</h3><svg viewBox="0 0 400 88" role="img" aria-label="${esc(js.map(([a, b]) => `${num(a)} → ${num(b)}`).join(', '))}"><path class="ax-l" d="M8 58H392"/>${s.ticks.map((n) => `<path class="ax-l" d="M${X(n)} 51V65"/><text x="${X(n)}" y="82">${n}</text>`).join('')}${js.map(([a, b]) => { const p = X(a), q = X(b), d = Math.sign(q - p); return `<path class="ax-j" d="M${p} 52Q${(p + q) / 2} 6 ${q - d * 3} 43"/><path class="ax-t" d="M${q} 50l${-d * 10} -6l${d * 9} -5z"/><circle cx="${p}" cy="58" r="5"/><text class="ax-n" x="${p}" y="82">${num(a)}</text>`; }).join('')}</svg><p>${esc(res)}</p>`).join('')}</div>`;
  },
};

/** graph: strelkalar tugunlar joylashgach chiziladi (o'lcham o'zgarsa, qaytadan) */
export function drawEdges(host, s) {
  const svg = host.querySelector('svg'), H = host.getBoundingClientRect(), els = [...host.querySelectorAll('.gr-n')];
  const at = Object.fromEntries(s.nodes.map((n, k) => { const r = els[k].getBoundingClientRect(); return [n.id, { x: r.left - H.left + r.width / 2, y: r.top - H.top + r.height / 2, w: r.width / 2 + 5, h: r.height / 2 + 5 }]; }));
  svg.setAttribute('viewBox', `0 0 ${H.width} ${H.height}`);
  svg.innerHTML = s.edges.map(([a, b, txt, k = '']) => {
    const A = at[a], B = at[b], dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L;
    const off = s.edges.some((e) => e[0] === b && e[1] === a) ? 11 : 0, ox = -uy * off, oy = ux * off;
    const cut = (n) => Math.min(ux ? n.w / Math.abs(ux) : 1e9, uy ? n.h / Math.abs(uy) : 1e9);
    const x1 = A.x + ux * cut(A) + ox, y1 = A.y + uy * cut(A) + oy, x2 = B.x - ux * cut(B) + ox, y2 = B.y - uy * cut(B) + oy;
    const h = 9, bx = x2 - ux * h, by = y2 - uy * h;
    // yozuv chiziqqa tik yo'nalishda chetga suriladi: juft strelkalarda har biri o'z tomoniga, yakkasida tepaga yoki chapga
    const s1 = off ? 1 : ux > 0.1 || (Math.abs(ux) <= 0.1 && uy < 0) ? -1 : 1, nx = -uy * s1, ny = ux * s1;
    const tx = (x1 + x2) / 2 + nx * 9, ty = (y1 + y2) / 2 + ny * 13 + 5;
    return `<g class="${k}"><path d="M${x1} ${y1}L${bx} ${by}" class="e"/><path d="M${x2} ${y2}L${bx - uy * 6} ${by + ux * 6}L${bx + uy * 6} ${by - ux * 6}Z" class="h"/>${txt ? `<text x="${tx}" y="${ty}" text-anchor="${Math.abs(nx) < 0.15 ? 'middle' : nx < 0 ? 'end' : 'start'}">${esc(txt)}</text>` : ''}</g>`;
  }).join('');
}
