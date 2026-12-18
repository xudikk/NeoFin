// Dars sahifasini chizish: bloklar, testlar, 3D sahnalar, vidjetlar
import { FlowScene } from './scene/FlowScene.js';
import { WIDGETS } from './widgets/index.js';
import { esc } from './util.js';
import { store } from './state.js';

let active = []; // joriy sahifadagi 3D sahnalar (sahifa almashganda tozalanadi)

export function disposeActive() {
  active.forEach((s) => s.dispose());
  active = [];
}

const highlight = (src) => esc(src)
  // izohlar: "-- ", "# ", "// " (faqat satr boshida yoki bo'shliqdan keyin, &#39; kabi entity'larga tegmaslik uchun)
  .replace(/(^|\s)(--\s[^\n]*|#\s[^\n]*|\/\/\s[^\n]*)/gm, '$1<span class="c">$2</span>')
  .replace(/\b(SELECT|FROM|WHERE|UPDATE|SET|INSERT|INTO|VALUES|BEGIN|COMMIT|ROLLBACK|CREATE|TABLE|ALTER|ADD|CONSTRAINT|CHECK|REFERENCES|PRIMARY|KEY|NOT|NULL|DEFAULT|UNIQUE|AND|IN|ORDER|BY|FOR|async|await|def|return|if|raise|const|let|from|import|app|POST|GET)\b/g, '<span class="k">$1</span>');

/** Bitta blokni DOM elementga aylantirish. quizState — test javoblarini yig'ish uchun */
export function renderBlock(b, quizState) {
  const d = document.createElement('div');
  switch (b.type) {
    case 'html': d.innerHTML = b.html; break;
    case 'callout': {
      const icon = { info: 'ℹ️', tip: '💡', warn: '⚠️', dev: '👨‍💻' }[b.kind] || 'ℹ️';
      d.innerHTML = `<div class="callout ${b.kind}"><div class="ci">${icon}</div><div>${b.html}</div></div>`;
      break;
    }
    case 'terms':
      d.innerHTML = `<div class="terms">${b.pairs.map(([t, x]) => `<div class="term"><b>${t}</b><span>${x}</span></div>`).join('')}</div>`;
      break;
    case 'analogy':
      d.innerHTML = `<div class="analogy"><div><h4>${b.lt}</h4>${b.lh}</div><div><h4>${b.rt}</h4>${b.rh}</div></div>`;
      break;
    case 'flow':
      d.innerHTML = `<div class="flowline">${b.items.map(([i, l], k) => `${k ? '<div class="fl-arrow">➜</div>' : ''}<div class="fl-node"><b>${i}</b>${l}</div>`).join('')}</div>`;
      break;
    case 'table':
      d.innerHTML = `<table><tr>${b.head.map((h) => `<th>${h}</th>`).join('')}</tr>${b.rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
      break;
    case 'code':
      d.innerHTML = `<pre><code>${highlight(b.src)}</code></pre>`;
      break;
    case 'scene': {
      const host = document.createElement('div');
      d.append(host);
      // DOM ga qo'shilgandan keyin o'lchamni olish uchun keyingi tikda yaratamiz
      setTimeout(() => {
        try {
          const s = new FlowScene(host, b.id, { variants: b.variants, quality: store.get().settings.quality });
          active.push(s);
          if (import.meta.env.DEV) window.__scenes = active; // faqat dev rejimida, debug uchun
        } catch (e) {
          console.error(e);
          host.innerHTML = `<div class="callout warn"><div class="ci">⚠️</div><div>3D sahnani ochib bo'lmadi: ${esc(e.message)}. Sozlamalarda "Grafika sifati: past" ni sinab ko'ring.</div></div>`;
        }
      }, 0);
      break;
    }
    case 'widget': {
      const fn = WIDGETS[b.name];
      if (fn) fn(d); else d.textContent = 'Vidjet topilmadi: ' + b.name;
      break;
    }
    case 'quiz':
      renderQuiz(d, b.questions, quizState);
      break;
    default:
      d.textContent = 'Noma\'lum blok: ' + b.type;
  }
  return d;
}

function renderQuiz(root, questions, quizState) {
  questions.forEach((q) => {
    const key = q.q;
    const box = document.createElement('div');
    box.className = 'quiz';
    box.innerHTML = `<div class="quiz-q">❓ ${esc(q.q)}</div><div class="quiz-opts"></div><div class="quiz-explain" hidden></div>`;
    const opts = box.querySelector('.quiz-opts');
    const explain = box.querySelector('.quiz-explain');
    const show = (picked) => {
      opts.querySelectorAll('button').forEach((b, i) => {
        b.disabled = true;
        if (i === q.a) b.classList.add('right');
        else if (i === picked) b.classList.add('wrong');
      });
      explain.hidden = false;
      explain.innerHTML = `${picked === q.a ? '✅ <b>To\'g\'ri!</b>' : '❌ <b>Noto\'g\'ri.</b>'} ${esc(q.why || '')}`;
    };
    q.opts.forEach((o, i) => {
      const b = document.createElement('button');
      b.className = 'quiz-opt';
      b.textContent = `${String.fromCharCode(65 + i)}) ${o}`;
      b.onclick = () => {
        quizState.answers[key] = i === q.a;
        show(i);
        root.dispatchEvent(new CustomEvent('quiz-answer', { bubbles: true }));
      };
      opts.append(b);
    });
    quizState.total.add(key);
    box.dataset.key = key;
    root.append(box);
  });
}
