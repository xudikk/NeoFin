// "Pul yo'li" — pul va xabarlar qaysi yo'ldan yurishini qadam-baqadam ko'rsatuvchi 2D animatsiya.
// Uch o'lchamli dvigatelsiz (yengil), telefonda ham ishlaydi: tugunlar HTML kartochkalar,
// tanga/xabar ular orasida CSS transition bilan uchadi.
import { esc } from '../util.js';

const N = (id, icon, name) => ({ id, icon, name });

export function flowList(company = 'MiniPay') {
  const me = N('me', '🏢', company);
  return [
    {
      id: 'card2card', icon: '🔀', title: 'Kartadan kartaga o\'tkazma', lesson: 'm2-l3',
      intro: 'Ilovangizda mijoz do\'stiga 100 000 so\'m yuboradi. Bir necha soniyada nima bo\'ladi?',
      nodes: [N('user', '👤', 'Mijoz'), me, N('net', '💳', 'Humo / Uzcard'), N('bankA', '🏦', 'Mijozning banki'), N('bankB', '🏦', 'Do\'stning banki'), N('friend', '🙋', 'Do\'st')],
      steps: [
        ['user', 'me', '📨 100 000 so\'m yubor + SMS-kod', 'Mijoz summa va do\'stining karta raqamini kiritadi, so\'ng SMS-kod bilan tasdiqlaydi. Kod — "bu haqiqatan men" degan isbot.'],
        ['me', 'net', '🔑 Avtorizatsiya so\'rovi', `${company} karta raqamini saqlamaydi: uning o'rniga token yuboradi. Antifrod shu yerda to'lovni tekshiradi.`],
        ['net', 'bankA', '❓ Pul bormi?', 'Karta tizimi so\'rovni kartani chiqargan bankka yo\'naltiradi.'],
        ['bankA', 'net', '✅ Tasdiq: 100 000 bloklandi', 'Bank balansni tekshiradi va pulni bloklaydi. Diqqat: pul hali yechilmadi, faqat "band" qilindi.'],
        ['net', 'bankB', '💸 Kredit: +100 000', 'Tizim oluvchi bankka pulni do\'st kartasiga yozishni buyuradi.'],
        ['bankB', 'friend', '🔔 +100 000 so\'m', 'Do\'st bir necha soniyada SMS oladi. Aslida banklar hali bir-biriga pul o\'tkazmagan!'],
        ['me', 'user', '✅ O\'tkazildi · komissiya 1 000', `Mijozdan 1% komissiya olinadi — bu ${company}ning daromadi. Undan firibgarlik zarari va xarajatlar chiqadi.`],
        ['bankA', 'bankB', '🌙 Kechqurun: kliring', 'Kun oxirida karta tizimi barcha to\'lovlarni yig\'ib, kim kimga qancha qarzligini hisoblaydi va haqiqiy pul Markaziy bank orqali o\'tadi.'],
      ],
    },
    {
      id: 'qr', icon: '🔳', title: 'Do\'konda QR to\'lov', lesson: 'm3-l1',
      intro: 'Xaridor supermarketda 250 000 so\'mlik xaridni QR kod orqali to\'laydi.',
      nodes: [N('buyer', '👤', 'Xaridor'), N('shop', '🏪', 'Do\'kon kassasi'), me, N('net', '💳', 'Karta tizimi'), N('bankA', '🏦', 'Xaridor banki'), N('bankS', '🏦', 'Do\'kon banki')],
      steps: [
        ['shop', 'buyer', '🔳 QR: 250 000 so\'m', 'Kassa summani va do\'kon raqamini QR kodga joylaydi.'],
        ['buyer', 'me', '📷 Skanerlash + tasdiq', `Xaridor ${company} ilovasida QR ni skanerlab, to'lovni tasdiqlaydi.`],
        ['me', 'net', '🔑 Avtorizatsiya', 'So\'rov karta tizimiga ketadi (xuddi kartadan o\'tkazmadagidek).'],
        ['net', 'bankA', '❓ Pul bormi?', 'Xaridor banki balansni tekshiradi.'],
        ['bankA', 'me', '✅ Tasdiqlandi', 'Pul bloklandi. Javob qaytadi.'],
        ['me', 'shop', '🧾 To\'landi!', 'Kassada chek chiqadi. Hammasi 2-3 soniya.'],
        ['bankA', 'bankS', '🌙 Hisob-kitob: 249 000', `Ertasi kuni do'kon puli o'tkaziladi, lekin 0,4% (1 000 so'm) ushlab qolinadi — bu MDR, do'kon to'laydigan komissiya. Bir qismi ${company}ga tegadi.`],
      ],
    },
    {
      id: 'fraud', icon: '🕵️', title: 'Antifrod firibgarni to\'xtatadi', lesson: 'm5-l3',
      intro: 'Firibgar o\'g\'irlangan karta bilan tunda 5 mln so\'m o\'tkazmoqchi.',
      nodes: [N('thief', '🦹', 'Firibgar'), me, N('af', '🧠', 'Antifrod'), N('net', '💳', 'Karta tizimi'), N('owner', '👤', 'Karta egasi')],
      steps: [
        ['thief', 'me', '📨 5 000 000 → begona karta', 'Yangi telefon, soat 03:00, odatdagidan 20 barobar katta summa.'],
        ['me', 'af', '❓ Bu to\'lov xavflimi?', 'Har bir to\'lov 50 millisekund ichida skoring qilinadi: qurilma, joy, vaqt, summa, oldingi odatlar.'],
        ['af', 'me', '⛔ Xavf 94/100', 'Bir nechta belgi bir vaqtda qizil: to\'lov to\'xtatiladi va qo\'shimcha tekshiruv so\'raladi.'],
        ['me', 'thief', '❌ Rad etildi', 'Firibgar pulsiz qoldi.'],
        ['me', 'owner', '🔔 Shubhali urinish: siz emasmisiz?', 'Haqiqiy egaga xabar boriladi va karta bloklanadi.'],
        ['owner', 'net', '🧾 Antifrod bo\'lmaganda: nizo', 'Agar to\'lov o\'tib ketganda, egasi bankka shikoyat qilardi, pul unga qaytarilardi va zararni zanjirdagi oxirgi bo\'g\'in — ya\'ni siz to\'lardingiz.'],
      ],
    },
    {
      id: 'chargeback', icon: '↩️', title: 'Chargeback: pul orqaga qaytadi', lesson: 'm3-l3',
      intro: 'Xaridor onlayn do\'kondan buyurtma berdi, lekin tovar kelmadi.',
      nodes: [N('buyer', '👤', 'Xaridor'), N('bankA', '🏦', 'Xaridor banki'), N('net', '💳', 'Karta tizimi'), me, N('shop', '🏪', 'Do\'kon')],
      steps: [
        ['buyer', 'bankA', '📝 Shikoyat: tovar kelmadi', 'Xaridor o\'z bankiga ariza yozadi.'],
        ['bankA', 'net', '↩️ Chargeback so\'rovi', 'Bank to\'lovni bahsli deb belgilaydi.'],
        ['net', 'me', '↩️ Pulni qaytaring', `Karta tizimi pulni ${company} hisobidan qaytarib oladi.`],
        ['me', 'shop', '❓ Dalil bormi?', 'Do\'kon yetkazib berganini isbotlashi kerak. Isbot bo\'lmasa — pulni do\'kondan undirasiz.'],
        ['shop', 'me', '🚫 Do\'kon yopilgan', `Do'kon yo'q bo'lsa, zarar ${company}ning o'zida qoladi. Shuning uchun do'konlarni ulashdan oldin tekshirish kerak.`],
        ['bankA', 'buyer', '💸 Pul qaytdi', 'Xaridor himoyalangan: bu kartaga bo\'lgan ishonchning asosi.'],
      ],
    },
    {
      id: 'retry', icon: '♻️', title: 'Idempotency: ikki marta yechmaslik', lesson: 'm6-l2',
      intro: 'Metroda internet uzilib qoldi, ilova to\'lovni qayta yuboradi.',
      nodes: [N('app', '📱', 'Ilova'), me, N('db', '📒', 'Ledger')],
      steps: [
        ['app', 'me', '📨 To\'lov · kalit #A7', 'Ilova har bir to\'lovga noyob kalit beradi.'],
        ['me', 'db', '✍️ #A7: −50 000', 'Server pulni yechadi va kalitni eslab qoladi.'],
        ['me', 'app', '⚡ Javob yo\'qoldi', 'Internet uzildi: ilova to\'lov o\'tganini bilmaydi.'],
        ['app', 'me', '🔁 Qayta: kalit #A7', 'Ilova xuddi shu kalit bilan qayta yuboradi.'],
        ['me', 'db', '🔎 #A7 bormi?', 'Bor! Demak bu yangi to\'lov emas.'],
        ['me', 'app', '✅ Eski javob: o\'tgan', 'Pul bir marta yechildi. Kalitsiz bo\'lganda ikki marta yechilardi.'],
      ],
    },
    {
      id: 'safeguard', icon: '🏦', title: 'Mijoz puli qayerda turadi?', lesson: 'm1-l3',
      intro: 'Mijoz hamyonini 500 000 so\'mga to\'ldirdi. Bu pul kimniki?',
      nodes: [N('user', '👤', 'Mijoz'), me, N('safe', '🔒', 'Himoyalangan hisob (bank)'), N('own', '💼', `${company}ning o'z hisobi`)],
      steps: [
        ['user', 'me', '💸 Hamyonga 500 000', 'Mijoz kartasidan hamyonga pul tushiradi.'],
        ['me', 'safe', '🔒 500 000 alohida hisobga', 'Pul kompaniyaning o\'z pulidan ajratilgan bankdagi hisobda turadi. Ilovadagi raqam — shu hisobdagi mijoz ulushi.'],
        ['me', 'own', '💼 Faqat komissiya', `${company} o'z hisobiga faqat topgan komissiyasini o'tkazadi. Xodim oyligi va reklama faqat shu puldan.`],
        ['safe', 'user', '🛟 Bankrot bo\'lsa ham', `Agar ${company} yopilsa, himoyalangan hisobdagi pul mijozlarga qaytariladi. Shuning uchun regulyator buni talab qiladi.`],
      ],
    },
  ];
}

// Animatsiyani host ichiga chizadi. dispose() funksiyasini qaytaradi.
export function mountFlow(host, flow, { autoplay = true } = {}) {
  let i = -1, playing = autoplay, timer = null, alive = true;
  host.innerHTML = `
    <div class="flow">
      <div class="flow-intro">${esc(flow.intro)}</div>
      <div class="flow-stage">
        <div class="flow-nodes">${flow.nodes.map((n) => `<div class="flow-node" data-id="${n.id}"><span>${n.icon}</span><b>${esc(n.name)}</b></div>`).join('')}</div>
        <div class="flow-token" hidden></div>
      </div>
      <div class="flow-cap"><div class="flow-step muted small"></div><div class="flow-text"></div></div>
      <div class="flow-ctrl">
        <button class="small" data-a="prev" aria-label="Oldingi">◀</button>
        <button class="small" data-a="play"></button>
        <button class="small" data-a="next" aria-label="Keyingi">▶</button>
        <span class="flow-dots">${flow.steps.map(() => '<i></i>').join('')}</span>
      </div>
    </div>`;
  const stage = host.querySelector('.flow-stage');
  const token = host.querySelector('.flow-token');
  const nodeEl = (id) => host.querySelector(`.flow-node[data-id="${id}"]`);
  const center = (el) => {
    const r = el.getBoundingClientRect(), s = stage.getBoundingClientRect();
    return { x: r.left - s.left + r.width / 2, y: r.top - s.top + 2 }; // tugun tepasi: nomi yopilib qolmasin
  };
  const playBtn = host.querySelector('[data-a="play"]');
  const setPlayLabel = () => { playBtn.textContent = playing ? '⏸ Pauza' : (i >= flow.steps.length - 1 ? '↺ Qaytadan' : '⏵ Ijro'); };

  function show(k) {
    if (!alive) return;
    i = Math.max(0, Math.min(flow.steps.length - 1, k));
    const [from, to, msg, text] = flow.steps[i];
    host.querySelectorAll('.flow-node').forEach((n) => n.classList.remove('from', 'to'));
    const a = nodeEl(from), b = nodeEl(to);
    a.classList.add('from'); b.classList.add('to');
    const p = center(a), q = center(b);
    token.hidden = false;
    token.textContent = msg;
    // tanga sahna chetidan chiqib ketmasin (telefonda tor ekran)
    const half = Math.min(token.offsetWidth, stage.clientWidth) / 2;
    const fit = (x) => Math.max(half, Math.min(stage.clientWidth - half, x));
    p.x = fit(p.x); q.x = fit(q.x);
    token.style.transition = 'none';
    token.style.transform = `translate(${p.x}px, ${p.y}px) translate(-50%, -70%) scale(.85)`;
    token.getBoundingClientRect(); // reflow: animatsiya boshidan boshlansin
    token.style.transition = '';
    token.style.transform = `translate(${q.x}px, ${q.y}px) translate(-50%, -70%) scale(1)`;
    host.querySelector('.flow-step').textContent = `${i + 1}-qadam / ${flow.steps.length}`;
    host.querySelector('.flow-text').textContent = text;
    host.querySelectorAll('.flow-dots i').forEach((d, j) => d.classList.toggle('on', j <= i));
    setPlayLabel();
  }
  function tick() {
    clearTimeout(timer);
    if (!playing || !alive) return;
    timer = setTimeout(() => {
      if (i >= flow.steps.length - 1) { playing = false; setPlayLabel(); return; }
      show(i + 1); tick();
    }, 3400);
  }
  host.querySelector('[data-a="prev"]').onclick = () => { playing = false; show(i - 1); tick(); };
  host.querySelector('[data-a="next"]').onclick = () => { playing = false; show(i + 1); tick(); };
  playBtn.onclick = () => {
    if (playing) { playing = false; setPlayLabel(); clearTimeout(timer); return; }
    playing = true;
    if (i >= flow.steps.length - 1) show(0);
    tick();
  };
  const onResize = () => { if (i >= 0) show(i); };
  window.addEventListener('resize', onResize);
  requestAnimationFrame(() => { show(0); tick(); });
  return () => { alive = false; clearTimeout(timer); window.removeEventListener('resize', onResize); };
}
