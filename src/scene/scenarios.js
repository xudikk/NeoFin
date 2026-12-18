// 3D ssenariylar. Har bir ssenariy:
//   nodes: [{ id, kind, label, sub, pos:[x,z], color, balances:{nom: qiymat} }]
//   steps: [{ phase, from, to, type:'req'|'res'|'money'|'err'|'info', label, title, text, payload, bal:{nodeId:{nom:yangiQiymat}} }]
// kind ro'yxati: models.js (user, phone, bank, central, processing, server, db, scheme, swift, pos, shop, browser, queue, hsm, atm)
// Eslatma: jarayonlar ta'lim uchun SODDALASHTIRILGAN, lekin asosiy mantiq real tizimlarga mos.

const C = { blue: 0x3b82f6, green: 0x2ee6a6, gold: 0xfbbf24, violet: 0xa78bfa, red: 0xf43f5e, cyan: 0x22d3ee, orange: 0xfb923c, pink: 0xf472b6 };

// ---------------------------------------------------------------------------
// 1. Bitta bank ichida o'tkazma
// ---------------------------------------------------------------------------
const sameBank = {
  id: 'same-bank',
  title: 'Bir bank ichida o\'tkazma',
  intro: 'Ali va Vali <b>bitta bankda</b> hisob ochgan. Bu holda pul bank binosidan chiqmaydi ham: bank shunchaki o\'z daftaridagi (ledger) ikki qatorni o\'zgartiradi.',
  camera: { pos: [0, 15, 19], target: [0, 0, 0] },
  nodes: [
    { id: 'ali', kind: 'phone', label: 'Ali', sub: 'mobil ilova', pos: [-10, 3], color: C.blue },
    { id: 'bank', kind: 'bank', label: 'Bank', sub: 'Core banking tizimi', pos: [0, -2], color: C.green },
    { id: 'ledger', kind: 'db', label: 'Ledger (bosh daftar)', sub: 'hisoblar bazasi', pos: [0, 6], color: C.gold,
      balances: { 'Ali hisobi': 1000000, 'Vali hisobi': 300000 } },
    { id: 'vali', kind: 'phone', label: 'Vali', sub: 'mobil ilova', pos: [10, 3], color: C.violet },
  ],
  steps: [
    { phase: 'So\'rov', from: 'ali', to: 'bank', type: 'req', label: '200 000 so\'m → Vali', title: 'Ali o\'tkazma so\'raydi',
      text: 'Ali ilovada Valining hisob raqamini va summani kiritib, "Yuborish"ni bosadi. Ilova bankka so\'rov yuboradi.',
      payload: { method: 'POST', url: '/api/transfers', body: { from: 'ALI-001', to: 'VALI-002', amount: 200000, currency: 'UZS' } } },
    { phase: 'So\'rov', from: 'bank', type: 'info', title: 'Bank tekshiradi',
      text: 'Bank tekshiradi: Ali kim ekanligi tasdiqlanganmi (autentifikatsiya), hisobida yetarli pul bormi, kunlik limit oshmaganmi, qabul qiluvchi hisob mavjudmi.' },
    { phase: 'Yozuv', from: 'bank', to: 'ledger', type: 'req', label: 'Debet / Kredit', title: 'Ledgerga ikki tomonlama yozuv',
      text: 'Bitta <b>tranzaksiya</b> ichida ikki yozuv qilinadi: Ali hisobidan −200 000 (debet), Vali hisobiga +200 000 (kredit). Ikkalasi birga bajariladi yoki birortasi ham bajarilmaydi.',
      payload: 'BEGIN;\nUPDATE accounts SET balance = balance - 200000 WHERE id = \'ALI-001\';\nUPDATE accounts SET balance = balance + 200000 WHERE id = \'VALI-002\';\nINSERT INTO entries ... ;\nCOMMIT;',
      bal: { ledger: { 'Ali hisobi': 800000, 'Vali hisobi': 500000 } } },
    { phase: 'Javob', from: 'ledger', to: 'bank', type: 'res', label: 'COMMIT ✓', title: 'Baza tasdiqlaydi', text: 'Tranzaksiya muvaffaqiyatli saqlandi. Bankdagi jami pul o\'zgarmadi: 1 300 000 = 800 000 + 500 000.' },
    { phase: 'Javob', from: 'bank', to: 'ali', type: 'res', label: '✅ Bajarildi', title: 'Aliga javob', text: 'Ali ekranida "O\'tkazma bajarildi" chiqadi.' },
    { phase: 'Javob', from: 'bank', to: 'vali', type: 'res', label: '+200 000 so\'m', title: 'Valiga xabar (push / SMS)', text: 'Vali bildirishnoma oladi. Butun jarayon bir soniyadan kam vaqt oldi, chunki tashqi tizimlar ishtirok etmadi.' },
  ],
};

// ---------------------------------------------------------------------------
// 2. Kartadan kartaga (P2P), turli banklar, milliy protsessing orqali
// ---------------------------------------------------------------------------
const p2pNodes = [
  { id: 'ali', kind: 'phone', label: 'Ali', sub: 'to\'lov ilovasi', pos: [-15, 4], color: C.blue },
  { id: 'app', kind: 'server', label: 'To\'lov ilovasi serveri', sub: 'fintech kompaniya', pos: [-8, 8], color: C.cyan, balances: { 'Komissiya daromadi': 0 } },
  { id: 'bankA', kind: 'bank', label: 'Bank A', sub: 'Alining kartasi (emitent)', pos: [-7, -3], color: C.blue,
    balances: { 'Ali kartasi': 1000000, 'Bloklangan (hold)': 0 } },
  { id: 'proc', kind: 'processing', label: 'Milliy protsessing markazi', sub: 'kartalar tarmog\'i (masalan, Uzcard / Humo)', pos: [1, 3], color: C.green },
  { id: 'bankB', kind: 'bank', label: 'Bank B', sub: 'Valining kartasi (emitent)', pos: [9, -3], color: C.violet, balances: { 'Vali kartasi': 200000 } },
  { id: 'vali', kind: 'phone', label: 'Vali', sub: 'telefon', pos: [16, 4], color: C.violet },
  { id: 'cb', kind: 'central', label: 'Markaziy bank', sub: 'banklararo hisob-kitob', pos: [1, -10], color: C.gold,
    balances: { 'Bank A korr. hisobi': 800000000, 'Bank B korr. hisobi': 600000000 } },
];
const p2pIntro = [
  { phase: '1. Ma\'lumot kiritish', from: 'ali', type: 'info', title: 'Ali ilovani ochadi',
    text: 'Ali o\'z kartasini ilovaga oldindan ulagan (ilova karta raqamini emas, <b>token</b>ni saqlaydi). Endi Valining karta raqamini va 150 000 so\'m summani kiritadi.' },
  { phase: '1. Ma\'lumot kiritish', from: 'ali', to: 'app', type: 'req', label: 'Karta raqami + summa', title: 'Ilova serverga so\'rov',
    text: 'Telefon HTTPS orqali ilova serveriga so\'rov yuboradi. Hali hech qanday pul harakatlanmaydi.',
    payload: { method: 'POST', url: '/v1/p2p/check', body: { receiver_pan: '8600 12** **** 3456', amount: 150000 } } },
  { phase: '1. Ma\'lumot kiritish', from: 'app', to: 'proc', type: 'req', label: 'Karta egasi kim?', title: 'Karta egasini aniqlash',
    text: 'Ilova protsessing markazidan so\'raydi: bu karta faolmi va kimga tegishli? Protsessing barcha banklarning kartalari ro\'yxatini biladi.',
    payload: { operation: 'card_info', pan: '8600120000003456' } },
  { phase: '1. Ma\'lumot kiritish', from: 'proc', to: 'app', type: 'res', label: 'V*** VALIYEV', title: 'Karta ma\'lumoti qaytadi',
    text: 'Javobda ism <b>yashirilgan</b> (maskalangan) holda keladi — shaxsiy ma\'lumotni himoya qilish uchun.',
    payload: { status: 'active', owner: 'V*** VALIYEV', issuer: 'Bank B', card_type: 'debit' } },
  { phase: '1. Ma\'lumot kiritish', from: 'app', to: 'ali', type: 'res', label: 'Komissiya: 750 so\'m', title: 'Alidan tasdiq so\'raladi',
    text: 'Ekranda: qabul qiluvchi V*** VALIYEV, summa 150 000, komissiya 0,5% = 750 so\'m. Jami 150 750 so\'m yechiladi.' },
  { phase: '2. Tasdiqlash (OTP)', from: 'ali', to: 'app', type: 'req', label: 'Tasdiqlayman', title: 'Ali "Tasdiqlash"ni bosadi',
    text: 'So\'rov bilan birga <b>idempotency key</b> yuboriladi: agar internet uzilib, so\'rov qayta ketsa ham pul ikki marta yechilmaydi.',
    payload: { method: 'POST', url: '/v1/p2p/transfer', headers: { 'Idempotency-Key': '7f3c9a1e-…' }, body: { sender_token: 'tok_ali_8f21', receiver_pan: '8600****3456', amount: 150000 } } },
  { phase: '2. Tasdiqlash (OTP)', from: 'proc', to: 'ali', type: 'req', label: 'SMS: 482913', title: 'Bir martalik kod (OTP)',
    text: 'Karta egasi aynan Ali ekanini tekshirish uchun karta ulangan telefon raqamiga SMS-kod yuboriladi. Bu — <b>ikki bosqichli tasdiqlash</b>.' },
  { phase: '2. Tasdiqlash (OTP)', from: 'ali', to: 'app', type: 'req', label: 'Kod: 482913', title: 'Ali kodni kiritadi', text: 'Kod to\'g\'ri bo\'lsa, haqiqiy pul operatsiyasi boshlanadi.' },
  { phase: '3. Debet (Alidan yechish)', from: 'app', to: 'proc', type: 'req', label: 'Debet 150 750', title: 'Debet so\'rovi protsessingga',
    text: 'Ilova protsessingga "Ali kartasidan 150 750 so\'m yech" degan so\'rov yuboradi. Kartalar dunyosida xabarlar odatda <b>ISO 8583</b> standartida bo\'ladi.',
    payload: { MTI: '0200', 'F2 (PAN)': '8600 49** **** 1122', 'F3 (Processing code)': '400000', 'F4 (Summa, tiyin)': '000015075000', 'F11 (STAN)': '004521', 'F41 (Terminal)': 'P2PAPP01', 'F49 (Valyuta)': '860' } },
];
const p2pAuthOk = [
  { phase: '3. Debet (Alidan yechish)', from: 'proc', to: 'bankA', type: 'req', label: 'Avtorizatsiya 0200', title: 'Protsessing Bank A ga murojaat qiladi',
    text: 'Protsessing karta raqamining boshidagi <b>BIN</b> bo\'yicha bu karta Bank A niki ekanini aniqlab, so\'rovni o\'sha bankka yo\'naltiradi.' },
  { phase: '3. Debet (Alidan yechish)', from: 'bankA', type: 'info', title: 'Bank A tekshiradi',
    text: 'Bank A: karta bloklanmaganmi? Muddati o\'tmaganmi? Balans yetarlimi? Kunlik limit? Fraud (firibgarlik) tizimi bu operatsiyani shubhali deb topmadimi?' },
  { phase: '3. Debet (Alidan yechish)', from: 'bankA', to: 'proc', type: 'res', label: '00 — Tasdiqlandi', title: 'Avtorizatsiya: pul bloklanadi',
    text: 'Bank A pulni hali hech kimga bermaydi — faqat <b>bloklaydi (hold)</b>. Ali balansidan 150 750 kamaydi, lekin pul hali bankdan chiqmadi.',
    payload: { MTI: '0210', 'F38 (Auth code)': 'A7K29Q', 'F39 (Javob kodi)': '00 = Approved' },
    bal: { bankA: { 'Ali kartasi': 849250, 'Bloklangan (hold)': 150750 } } },
  { phase: '4. Kredit (Valiga tushirish)', from: 'proc', to: 'bankB', type: 'req', label: 'Kredit 150 000', title: 'Protsessing Bank B ga: "Valiga tushir"',
    text: 'Endi ikkinchi yarmi: protsessing Valining banki — Bank B ga kredit so\'rovi yuboradi.' },
  { phase: '4. Kredit (Valiga tushirish)', from: 'bankB', to: 'proc', type: 'res', label: '00 — Kreditlandi', title: 'Bank B Vali hisobini oshiradi',
    text: 'Bank B Valining kartasiga 150 000 so\'mni darhol tushiradi. E\'tibor bering: Bank B bu pulni hali Bank A dan olmagan! U protsessing kafolatiga ishonadi.',
    bal: { bankB: { 'Vali kartasi': 350000 } } },
  { phase: '4. Kredit (Valiga tushirish)', from: 'bankB', to: 'vali', type: 'res', label: 'SMS: +150 000', title: 'Valiga SMS', text: 'Vali "Kartangizga 150 000 so\'m tushdi" degan xabar oladi. Bu yerga qadar odatda 2–5 soniya o\'tadi.' },
  { phase: '4. Kredit (Valiga tushirish)', from: 'proc', to: 'app', type: 'res', label: 'Muvaffaqiyatli', title: 'Protsessing ilovaga javob beradi',
    payload: { status: 'success', rrn: '235812004521', auth_code: 'A7K29Q' } },
  { phase: '4. Kredit (Valiga tushirish)', from: 'app', to: 'ali', type: 'res', label: '✅ O\'tkazma bajarildi', title: 'Ali chekni ko\'radi',
    text: 'Foydalanuvchilar uchun hammasi tugadi. Lekin banklar o\'rtasida pul hali <b>harakatlanmagan</b>! Bu keyin, kliring va hisob-kitobda bo\'ladi.' },
  { phase: '5. Kliring (kun oxiri)', from: 'proc', type: 'info', title: 'Protsessing kun davomidagi operatsiyalarni yig\'adi',
    text: 'Kun davomida minglab o\'tkazmalar bo\'ladi: A dan B ga, B dan A ga... Protsessing ularni <b>o\'zaro hisoblab (netting)</b>, har bir bank boshqalarga jami qancha qarzdorligini aniqlaydi. Bu — <b>kliring</b>.',
    payload: { date: '2026-12-18', positions: { 'Bank A': -150750, 'Bank B': +150000, 'Komissiya hovuzi': +750 } } },
  { phase: '5. Kliring (kun oxiri)', from: 'proc', to: 'cb', type: 'req', label: 'Kliring reyestri', title: 'Natija Markaziy bankka yuboriladi',
    text: 'Protsessing yakuniy (sof) pozitsiyalar ro\'yxatini Markaziy bankning banklararo to\'lov tizimiga yuboradi.' },
  { phase: '6. Hisob-kitob (settlement)', from: 'bankA', to: 'cb', type: 'money', label: '−150 750 so\'m', title: 'Bank A ning korr. hisobidan yechiladi',
    text: 'Har bir bankning Markaziy bankda <b>korrespondent hisobi</b> bor. Haqiqiy pul aynan shu yerda harakatlanadi: Bank A hisobi kamayadi, hold yakuniy yechimga aylanadi.',
    bal: { cb: { 'Bank A korr. hisobi': 799849250 }, bankA: { 'Bloklangan (hold)': 0 } } },
  { phase: '6. Hisob-kitob (settlement)', from: 'cb', to: 'bankB', type: 'money', label: '+150 000 so\'m', title: 'Bank B ning korr. hisobiga tushadi',
    text: 'Bank B ertalab Valiga bergan pulini endi qaytarib oldi. Banklararo qarz yopildi.',
    bal: { cb: { 'Bank B korr. hisobi': 600150000 } } },
  { phase: '6. Hisob-kitob (settlement)', from: 'cb', to: 'app', type: 'money', label: 'Komissiya 750', title: 'Komissiya taqsimlanadi',
    text: 'Komissiya ilova, protsessing va banklar o\'rtasida shartnomaga ko\'ra bo\'linadi (soddalik uchun hammasini ilovaga yozdik).',
    bal: { app: { 'Komissiya daromadi': 750 } } },
  { phase: '6. Hisob-kitob (settlement)', from: 'cb', type: 'info', title: 'Tsikl yopildi',
    text: 'Xulosa: <b>Avtorizatsiya</b> (soniyalar) → <b>Kliring</b> (kun oxiri) → <b>Hisob-kitob</b> (T+0 / T+1). Foydalanuvchi faqat birinchisini ko\'radi, banklar esa uchalasini.' },
];
const p2p = { id: 'p2p', title: 'Kartadan kartaga: muvaffaqiyatli o\'tkazma', camera: { pos: [0, 21, 25], target: [0, 0, 0] }, nodes: p2pNodes, steps: [...p2pIntro, ...p2pAuthOk],
  intro: 'Ali (Bank A kartasi) Valiga (Bank B kartasi) mobil ilova orqali <b>150 000 so\'m</b> yuboradi. Kuzating: pul qanday yo\'llardan o\'tadi va <b>qachon haqiqatan</b> harakatlanadi?' };

const p2pDeclined = {
  id: 'p2p-declined', title: 'Kartadan kartaga: mablag\' yetarli emas', camera: p2p.camera,
  intro: 'Xuddi shu o\'tkazma, lekin Ali kartasida faqat <b>100 000 so\'m</b> bor. Rad etish qayerda va qanday sodir bo\'lishini kuzating.',
  nodes: p2pNodes.map((n) => (n.id === 'bankA' ? { ...n, balances: { 'Ali kartasi': 100000, 'Bloklangan (hold)': 0 } } : n)),
  steps: [
    ...p2pIntro.slice(5),
    { phase: '3. Debet (Alidan yechish)', from: 'proc', to: 'bankA', type: 'req', label: 'Avtorizatsiya 0200', title: 'Protsessing Bank A ga murojaat qiladi' },
    { phase: '3. Debet (Alidan yechish)', from: 'bankA', type: 'info', title: 'Bank A tekshiradi: 100 000 < 150 750', text: 'Balans yetarli emas.' },
    { phase: '3. Debet (Alidan yechish)', from: 'bankA', to: 'proc', type: 'err', label: '51 — Mablag\' yetarli emas', title: 'Rad etildi',
      text: 'Bank A <b>51</b> javob kodini qaytaradi. Hech qanday pul bloklanmaydi. Bank B ga umuman so\'rov ketmaydi.',
      payload: { MTI: '0210', 'F39 (Javob kodi)': '51 = Insufficient funds' } },
    { phase: '3. Debet (Alidan yechish)', from: 'proc', to: 'app', type: 'err', label: 'DECLINED 51', title: 'Ilovaga rad javobi' },
    { phase: '3. Debet (Alidan yechish)', from: 'app', to: 'ali', type: 'err', label: '❌ Kartada mablag\' yetarli emas', title: 'Ali xato xabarini ko\'radi',
      text: 'Backend dasturchi uchun muhim: ilova javob kodini foydalanuvchiga <b>tushunarli</b> matnga aylantirishi kerak (51 → "Mablag\' yetarli emas", 54 → "Karta muddati tugagan", 05 → "Bank rad etdi").' },
  ],
};

// ---------------------------------------------------------------------------
// 3. Do'konda karta bilan to'lov (4 tomonlama model), xalqaro karta
// ---------------------------------------------------------------------------
const pos = {
  id: 'pos', title: 'Do\'konda karta bilan to\'lov (4 tomonlama model)', currency: '$',
  intro: 'Xaridor do\'konda <b>$100</b> lik xaridni xalqaro karta bilan POS-terminal orqali to\'laydi. 4 ishtirokchi: <b>xaridor + emitent</b> va <b>do\'kon + ekvayer</b>, o\'rtada to\'lov tizimi.',
  camera: { pos: [0, 21, 25], target: [0, 0, 0] },
  nodes: [
    { id: 'buyer', kind: 'user', label: 'Xaridor', sub: 'karta egasi', pos: [-16, 4], color: C.blue },
    { id: 'pos', kind: 'pos', label: 'POS-terminal', sub: 'do\'kon kassasi', pos: [-10, 6], color: C.green },
    { id: 'shop', kind: 'shop', label: 'Do\'kon', sub: 'merchant', pos: [-11, -5], color: C.orange, balances: { 'Hisob raqami': 0 } },
    { id: 'acq', kind: 'bank', label: 'Ekvayer bank', sub: 'do\'konning banki', pos: [-3, -1], color: C.green, balances: { 'Daromad': 0 } },
    { id: 'scheme', kind: 'scheme', label: 'Xalqaro to\'lov tizimi', sub: 'masalan, Visa / Mastercard', pos: [4, 6], color: C.blue, balances: { 'Daromad': 0 } },
    { id: 'iss', kind: 'bank', label: 'Emitent bank', sub: 'xaridorning banki', pos: [11, -2], color: C.violet, balances: { 'Xaridor hisobi': 500, 'Hold': 0, 'Interchange daromadi': 0 } },
  ],
  steps: [
    { phase: '1. Avtorizatsiya', from: 'buyer', to: 'pos', type: 'req', label: 'Kartani tekkizish (NFC)', title: 'Xaridor kartani terminalga tekkizadi',
      text: 'Karta chipi har bir to\'lov uchun bir martalik kriptografik imzo — <b>kriptogramma (ARQC)</b> yaratadi. Shuning uchun chipni nusxalab qayta ishlatib bo\'lmaydi.' },
    { phase: '1. Avtorizatsiya', from: 'pos', to: 'acq', type: 'req', label: 'Auth $100', title: 'Terminal ekvayerga so\'rov yuboradi',
      text: 'Terminalni do\'konga <b>ekvayer bank</b> bergan. Shuning uchun so\'rov avval o\'sha bankka boradi.',
      payload: { MTI: '0100', PAN: '4111 11** **** 1111', amount: '100.00 USD', MCC: '5411 (oziq-ovqat do\'koni)', 'EMV ARQC': '9F26: 8A1C…' } },
    { phase: '1. Avtorizatsiya', from: 'acq', to: 'scheme', type: 'req', label: 'Auth $100', title: 'Ekvayer to\'lov tizimiga uzatadi',
      text: 'Karta 4 bilan boshlanadi → bu Visa tarmog\'i. Ekvayer xabarni to\'lov tizimining tarmog\'iga yuboradi.' },
    { phase: '1. Avtorizatsiya', from: 'scheme', to: 'iss', type: 'req', label: 'Auth $100', title: 'To\'lov tizimi emitentni topadi', text: 'BIN (birinchi 6–8 raqam) bo\'yicha kartani chiqargan bank aniqlanadi.' },
    { phase: '1. Avtorizatsiya', from: 'iss', type: 'info', title: 'Emitent qaror qabul qiladi',
      text: 'Kriptogramma haqiqiymi? Pul yetarlimi? Fraud-skoring: odatdagi xarid joyimi, summami, vaqtimi? Hammasi ~100 millisekundda.' },
    { phase: '1. Avtorizatsiya', from: 'iss', to: 'scheme', type: 'res', label: '00 Approved', title: 'Tasdiq: $100 bloklandi',
      payload: { MTI: '0110', 'Javob kodi': '00', 'Auth code': '831204' }, bal: { iss: { 'Xaridor hisobi': 400, 'Hold': 100 } } },
    { phase: '1. Avtorizatsiya', from: 'scheme', to: 'acq', type: 'res', label: '00 Approved', title: 'Javob ortga qaytadi' },
    { phase: '1. Avtorizatsiya', from: 'acq', to: 'pos', type: 'res', label: 'APPROVED', title: 'Terminal "Tasdiqlandi" deydi' },
    { phase: '1. Avtorizatsiya', from: 'pos', to: 'buyer', type: 'res', label: '🧾 Chek', title: 'Xaridor chekni oladi',
      text: 'Xaridor tovarni olib ketdi. Lekin do\'kon hali <b>bir tiyin ham</b> olmadi!' },
    { phase: '2. Kliring', from: 'pos', to: 'acq', type: 'req', label: 'Batch: kun yopilishi', title: 'Kun oxirida terminal "smenani yopadi"',
      text: 'Terminal kun davomidagi barcha tasdiqlangan to\'lovlarni bitta paket (batch) qilib ekvayerga yuboradi.' },
    { phase: '2. Kliring', from: 'acq', to: 'scheme', type: 'req', label: 'Kliring fayli', title: 'Ekvayer kliring faylini yuboradi', text: 'Minglab do\'konlar operatsiyalari bitta faylga jamlanadi.' },
    { phase: '2. Kliring', from: 'scheme', to: 'iss', type: 'req', label: 'Kliring: $100', title: 'Emitent yakuniy summani oladi',
      text: 'Hold endi yakuniy yechimga aylanadi. To\'lov tizimi kim kimga qancha to\'lashini hisoblaydi, <b>komissiyalarni</b> ham.', bal: { iss: { 'Hold': 0 } } },
    { phase: '3. Hisob-kitob', from: 'iss', to: 'scheme', type: 'money', label: '$98.50', title: 'Emitent pul yuboradi va interchange ushlab qoladi',
      text: '<b>Interchange</b> — ekvayer emitentga to\'laydigan haq (bu yerda 1,5% = $1.50). Emitent shuning hisobidan keshbek va bonuslar beradi.',
      bal: { iss: { 'Interchange daromadi': 1.5 } } },
    { phase: '3. Hisob-kitob', from: 'scheme', to: 'acq', type: 'money', label: '$98.40', title: 'To\'lov tizimi o\'z haqini oladi', text: 'Scheme fee: $0.10.', bal: { scheme: { 'Daromad': 0.1 } } },
    { phase: '3. Hisob-kitob', from: 'acq', to: 'shop', type: 'money', label: '$98.00', title: 'Do\'kon pulini oladi (T+1)',
      text: 'Ekvayer o\'z ulushini ($0.40) olib, qolganini do\'kon hisobiga o\'tkazadi. Do\'kon jami 2% to\'ladi — bu <b>MDR (Merchant Discount Rate)</b>.',
      bal: { acq: { 'Daromad': 0.4 }, shop: { 'Hisob raqami': 98 } } },
  ],
};

// ---------------------------------------------------------------------------
// 4. Internetda to'lov + 3-D Secure
// ---------------------------------------------------------------------------
const ecom = {
  id: 'ecom3ds', title: 'Online to\'lov va 3-D Secure', currency: '$',
  intro: 'Xaridor internet-do\'kondan $40 lik buyurtma qiladi. Internetda karta fizik ko\'rinmaydi ("card-not-present"), shuning uchun qo\'shimcha himoya — <b>3-D Secure</b> ishlaydi.',
  camera: { pos: [0, 22, 26], target: [0, 0, 0] },
  nodes: [
    { id: 'buyer', kind: 'browser', label: 'Xaridor brauzeri', pos: [-15, 3], color: C.blue },
    { id: 'phone', kind: 'phone', label: 'Xaridor telefoni', sub: 'SMS / bank ilovasi', pos: [-15, -7], color: C.blue },
    { id: 'shop', kind: 'server', label: 'Internet-do\'kon', sub: 'backend', pos: [-8, 9], color: C.orange },
    { id: 'psp', kind: 'server', label: 'To\'lov shlyuzi (PSP)', sub: 'karta formasi, tokenlash', pos: [-3, 1], color: C.cyan },
    { id: 'acq', kind: 'bank', label: 'Ekvayer', pos: [4, 8], color: C.green },
    { id: 'ds', kind: 'scheme', label: 'To\'lov tizimi', sub: 'Directory Server (3DS)', pos: [8, -1], color: C.blue },
    { id: 'acs', kind: 'bank', label: 'Emitent', sub: 'ACS — 3DS server', pos: [14, 7], color: C.violet, balances: { 'Xaridor hisobi': 300 } },
  ],
  steps: [
    { phase: '1. Checkout', from: 'buyer', to: 'shop', type: 'req', label: 'Buyurtma: $40', title: 'Xaridor "To\'lash"ni bosadi', payload: { method: 'POST', url: '/orders', body: { items: ['kitob'], total: 40 } } },
    { phase: '1. Checkout', from: 'shop', to: 'psp', type: 'req', label: 'To\'lov sessiyasi', title: 'Do\'kon PSP da to\'lov yaratadi',
      text: 'Do\'kon karta raqamini <b>o\'zi olmaydi</b>. U PSP dan to\'lov sessiyasi so\'raydi va xaridorni PSP formasiga yo\'naltiradi. Shunda do\'kon PCI DSS ning og\'ir talablaridan qutuladi.',
      payload: { method: 'POST', url: 'https://psp.example/v1/payments', body: { amount: 4000, currency: 'USD', order_id: 'A-1009', return_url: 'https://shop.example/done' } } },
    { phase: '1. Checkout', from: 'buyer', to: 'psp', type: 'req', label: 'Karta: 4111…, CVV', title: 'Karta ma\'lumoti to\'g\'ridan-to\'g\'ri PSP ga',
      text: 'Xaridor karta raqami, muddati va CVV ni PSP sahifasida kiritadi. PSP raqamni <b>token</b>ga almashtiradi; CVV hech qayerda saqlanmaydi.' },
    { phase: '2. 3-D Secure', from: 'psp', to: 'ds', type: 'req', label: 'AReq (3DS)', title: '3DS autentifikatsiya so\'rovi',
      text: 'PSP to\'lov tizimining Directory Server iga murojaat qiladi: "bu karta egasini tekshiring". Brauzer haqida ma\'lumot (qurilma, IP, til) ham yuboriladi.' },
    { phase: '2. 3-D Secure', from: 'ds', to: 'acs', type: 'req', label: 'AReq', title: 'Emitentning ACS serveriga', text: 'Emitent risk tahlil qiladi. Kichik va odatiy xarid bo\'lsa — "frictionless" (kodsiz) o\'tkazishi mumkin. Bu safar kod so\'raydi.' },
    { phase: '2. 3-D Secure', from: 'acs', to: 'phone', type: 'req', label: 'SMS kod: 7731', title: 'Challenge: xaridorga kod', text: 'Emitent xaridor telefoniga kod yuboradi yoki bank ilovasida "Tasdiqlang" so\'raydi.' },
    { phase: '2. 3-D Secure', from: 'buyer', to: 'acs', type: 'req', label: 'Kod: 7731', title: 'Xaridor kodni emitent sahifasida kiritadi', text: 'Kod do\'konga ham, PSP ga ham emas — to\'g\'ridan-to\'g\'ri emitentga ketadi.' },
    { phase: '2. 3-D Secure', from: 'acs', to: 'psp', type: 'res', label: 'CAVV ✓', title: 'Autentifikatsiya natijasi',
      text: 'Emitent "bu haqiqiy karta egasi" degan kriptografik isbot — <b>CAVV</b> qaytaradi. Endi firibgarlik bo\'lsa javobgarlik emitentga o\'tadi ("liability shift").',
      payload: { transStatus: 'Y', eci: '05', cavv: 'AAABCZIhcQAAAABZlyFxAAAAAAA=' } },
    { phase: '3. Avtorizatsiya', from: 'psp', to: 'acq', type: 'req', label: 'Auth $40 + CAVV', title: 'Endi oddiy avtorizatsiya' },
    { phase: '3. Avtorizatsiya', from: 'acq', to: 'ds', type: 'req', label: 'Auth $40', title: 'To\'lov tizimi orqali' },
    { phase: '3. Avtorizatsiya', from: 'ds', to: 'acs', type: 'req', label: 'Auth $40', title: 'Emitentga' },
    { phase: '3. Avtorizatsiya', from: 'acs', to: 'ds', type: 'res', label: '00 Approved', title: 'Emitent tasdiqlaydi', bal: { acs: { 'Xaridor hisobi': 260 } } },
    { phase: '3. Avtorizatsiya', from: 'ds', to: 'acq', type: 'res', label: '00', title: 'Javob qaytadi' },
    { phase: '3. Avtorizatsiya', from: 'acq', to: 'psp', type: 'res', label: '00', title: 'PSP ga' },
    { phase: '4. Natija', from: 'psp', to: 'shop', type: 'res', label: 'Webhook: paid', title: 'PSP do\'konga webhook yuboradi',
      text: 'Do\'kon backendi brauzerdan kelgan "to\'landi" degan xabarga <b>ishonmaydi</b> (uni soxtalashtirish oson). Faqat PSP ning imzolangan webhook iga ishonadi.',
      payload: { event: 'payment.succeeded', order_id: 'A-1009', amount: 4000, signature: 'sha256=5d41402a…' } },
    { phase: '4. Natija', from: 'shop', to: 'buyer', type: 'res', label: '✅ Buyurtma qabul qilindi', title: 'Buyurtma tasdiqlandi', text: 'Kliring va hisob-kitob keyin xuddi POS dagidek bo\'ladi.' },
  ],
};

// ---------------------------------------------------------------------------
// 5. Xalqaro o'tkazma: SWIFT, nostro/vostro
// ---------------------------------------------------------------------------
const swift = {
  id: 'swift', title: 'Xalqaro o\'tkazma: SWIFT va korrespondent banklar', currency: '€',
  intro: 'Toshkentdagi kompaniya Berlindagi hamkoriga <b>€10 000</b> yuboradi. Asosiy sir: <b>SWIFT pulni tashimaydi</b>, u faqat xabar yuboradi. Pul korrespondent banklardagi hisoblar orqali "ko\'chadi".',
  camera: { pos: [0, 22, 26], target: [0, 0, 0] },
  nodes: [
    { id: 'client', kind: 'user', label: 'Yuboruvchi', sub: 'Toshkent', pos: [-16, 4], color: C.blue },
    { id: 'uzb', kind: 'bank', label: 'O\'zbek bank', sub: 'Toshkent', pos: [-9, -3], color: C.blue, balances: { 'Mijoz hisobi': 25000 } },
    { id: 'net', kind: 'swift', label: 'SWIFT tarmog\'i', sub: 'xabar almashinuvi', pos: [0, 7], color: C.gold },
    { id: 'corr', kind: 'bank', label: 'Korrespondent bank', sub: 'Frankfurt', pos: [3, -6], color: C.green,
      balances: { 'O\'zbek bank (nostro)': 2000000, 'Berlin bank hisobi': 5000000 } },
    { id: 'ber', kind: 'bank', label: 'Qabul qiluvchi bank', sub: 'Berlin', pos: [11, 0], color: C.violet, balances: { 'Hamkor hisobi': 1000 } },
    { id: 'partner', kind: 'user', label: 'Qabul qiluvchi', sub: 'Berlin', pos: [17, 6], color: C.violet },
  ],
  steps: [
    { phase: '1. Buyurtma', from: 'client', to: 'uzb', type: 'req', label: '€10 000, IBAN + BIC', title: 'To\'lov topshirig\'i',
      text: 'Yuboruvchi qabul qiluvchining <b>IBAN</b> (xalqaro hisob raqami) va bankining <b>BIC/SWIFT kodi</b>ni ko\'rsatadi.',
      payload: { beneficiary: 'Partner GmbH', iban: 'DE89 3704 0044 0532 0130 00', bic: 'COBADEFFXXX', amount: '10000.00 EUR', purpose: 'Invoice 2026/117' } },
    { phase: '1. Buyurtma', from: 'uzb', type: 'info', title: 'Compliance: AML va sanksiyalar',
      text: 'Bank tekshiradi: pul manbai qonuniymi (<b>AML</b>), qabul qiluvchi sanksiya ro\'yxatlarida yo\'qmi, shartnoma va invoys bormi. Xalqaro o\'tkazmalarning eng uzoq qismi ko\'pincha shu.' },
    { phase: '1. Buyurtma', from: 'uzb', type: 'info', title: 'Mijoz hisobidan yechiladi', text: 'O\'zbek bank mijoz hisobini kamaytiradi (+ komissiya, soddalik uchun ko\'rsatmadik).', bal: { uzb: { 'Mijoz hisobi': 15000 } } },
    { phase: '2. Xabar', from: 'uzb', to: 'net', type: 'req', label: 'MT103 / pacs.008', title: 'SWIFT xabari yuboriladi',
      text: 'O\'zbek bank SWIFT orqali <b>xabar</b> yuboradi: "Frankfurtdagi hisobimdan €10 000 ni Berlindagi bankka, Partner GmbH foydasiga o\'tkazing". Hozir ISO 20022 (pacs.008) formatiga o\'tilmoqda.',
      payload: ':20:REF2026121801\n:32A:261218EUR10000,00\n:50K:/UZ12345678\n OOO TASHKENT TRADE\n:57A:COBADEFFXXX\n:59:/DE89370400440532013000\n PARTNER GMBH\n:70:INVOICE 2026/117\n:71A:SHA' },
    { phase: '2. Xabar', from: 'net', to: 'corr', type: 'req', label: 'MT103', title: 'Xabar korrespondent bankka yetadi',
      text: 'O\'zbek bankning Frankfurtdagi bankda evro hisobi bor. O\'zbek bank uchun bu hisob — <b>nostro</b> ("bizning sizdagi hisobimiz"), Frankfurt banki uchun esa — <b>vostro</b> ("sizning bizdagi hisobingiz").' },
    { phase: '3. Pul harakati', from: 'corr', type: 'info', title: 'Korrespondent bank o\'z daftarida o\'zgartiradi',
      text: 'Frankfurt banki: O\'zbek bank hisobini −€10 000, Berlin bank hisobini +€10 000. Pul hech qayerga "uchmadi" — faqat bitta bankning daftaridagi ikki qator o\'zgardi!',
      bal: { corr: { 'O\'zbek bank (nostro)': 1990000, 'Berlin bank hisobi': 5010000 } } },
    { phase: '3. Pul harakati', from: 'corr', to: 'net', type: 'req', label: 'MT103 → Berlin', title: 'Berlin bankiga xabar' },
    { phase: '3. Pul harakati', from: 'net', to: 'ber', type: 'req', label: 'MT103', title: 'Berlin banki xabarni oladi' },
    { phase: '3. Pul harakati', from: 'ber', to: 'partner', type: 'money', label: '+€10 000', title: 'Qabul qiluvchi hisobiga tushadi', bal: { ber: { 'Hamkor hisobi': 11000 } } },
    { phase: '4. Kuzatish', from: 'ber', to: 'net', type: 'res', label: 'gpi: ACCC (yakunlandi)', title: 'SWIFT gpi kuzatuvi',
      text: 'SWIFT gpi orqali yuboruvchi bank to\'lov qaysi bosqichda ekanini real vaqtda kuzatadi. Zanjirda 2–4 ta bank bo\'lishi mumkin va har biri komissiya olishi mumkin (OUR / SHA / BEN).' },
    { phase: '4. Kuzatish', from: 'net', to: 'uzb', type: 'res', label: 'Tasdiq', title: 'Yuboruvchi bank tasdiq oladi' },
  ],
};

// ---------------------------------------------------------------------------
// 6. Fintech backend ichkarisi: idempotency, tranzaksiya, navbat
// ---------------------------------------------------------------------------
const backendNodes = [
  { id: 'mob', kind: 'phone', label: 'Mobil ilova', sub: 'mijoz', pos: [-16, 3], color: C.blue },
  { id: 'gw', kind: 'server', label: 'API Gateway', sub: 'JWT, rate-limit', pos: [-9, 3], color: C.cyan },
  { id: 'svc', kind: 'server', label: 'Transfer servisi', sub: 'biznes mantiq', pos: [-1, 3], color: C.green },
  { id: 'redis', kind: 'db', label: 'Redis', sub: 'idempotency kalitlari', pos: [-4, -6], color: C.red, balances: { 'Kalitlar': 0 } },
  { id: 'pg', kind: 'db', label: 'PostgreSQL', sub: 'ledger + transfers', pos: [4, -7], color: C.gold, balances: { 'Status': '—' } },
  { id: 'proc', kind: 'processing', label: 'Protsessing', sub: 'tashqi tizim', pos: [8, 8], color: C.violet },
  { id: 'mq', kind: 'queue', label: 'Navbat (Kafka)', sub: 'hodisalar', pos: [10, -1], color: C.orange },
  { id: 'notif', kind: 'server', label: 'Notification servisi', sub: 'push / SMS', pos: [17, 3], color: C.pink },
];
const backend = {
  id: 'backend', title: 'Fintech backend ichida: bitta o\'tkazmaning hayoti',
  intro: 'Endi kod darajasiga tushamiz. Backend dasturchi sifatida siz yozadigan servislar bitta <code>POST /v1/transfers</code> ni qanday qayta ishlaydi?',
  camera: { pos: [0, 21, 25], target: [0, 0, 0] },
  nodes: backendNodes,
  steps: [
    { phase: 'Kirish', from: 'mob', to: 'gw', type: 'req', label: 'POST /v1/transfers', title: 'So\'rov keladi',
      payload: { method: 'POST', url: '/v1/transfers', headers: { Authorization: 'Bearer eyJhbGciOi…', 'Idempotency-Key': 'c1a7-…-9e2' }, body: { from_card_token: 'tok_8f21', to_pan: '8600****3456', amount: 150000 } } },
    { phase: 'Kirish', from: 'gw', type: 'info', title: 'Gateway: autentifikatsiya va limit',
      text: 'JWT tokenni tekshiradi (foydalanuvchi kim?), rate-limit (daqiqasiga ko\'pi bilan N so\'rov), so\'rov hajmi. Yomon so\'rovlar shu yerda to\'xtaydi.' },
    { phase: 'Kirish', from: 'gw', to: 'svc', type: 'req', label: 'user_id=42', title: 'Transfer servisiga uzatiladi' },
    { phase: 'Idempotency', from: 'svc', to: 'redis', type: 'req', label: 'SET NX key', title: 'Bu so\'rov avval kelganmi?',
      text: '<code>SET idem:c1a7… "processing" NX EX 86400</code> — kalit yo\'q bo\'lsa yoziladi. Agar kalit bor bo\'lsa — bu takroriy so\'rov, eski natijani qaytaramiz.',
      bal: { redis: { 'Kalitlar': 1 } } },
    { phase: 'Idempotency', from: 'redis', to: 'svc', type: 'res', label: 'OK (yangi)', title: 'Yangi so\'rov — davom etamiz' },
    { phase: 'Hold', from: 'svc', to: 'pg', type: 'req', label: 'INSERT … PENDING', title: 'Transfer yozuvi: PENDING',
      text: 'Tashqi tizimga murojaatdan <b>oldin</b> bazada yozuv yaratamiz. Agar servis shu yerda qulasa ham, keyin "osilib qolgan" transferni topib, holatini aniqlash mumkin.',
      payload: 'INSERT INTO transfers (id, user_id, amount, status, idem_key)\nVALUES (\'tr_901\', 42, 150000, \'PENDING\', \'c1a7…\');',
      bal: { pg: { 'Status': 'PENDING' } } },
    { phase: 'Tashqi chaqiruv', from: 'svc', to: 'proc', type: 'req', label: 'Debet + Kredit', title: 'Protsessingga murojaat (timeout bilan!)',
      text: 'Tashqi chaqiruvga har doim <b>timeout</b> qo\'ying (masalan, 30 s). Javob kelmasa — natija NOMA\'LUM, "muvaffaqiyatsiz" emas! Uni keyin status-so\'rov bilan aniqlash kerak.' },
    { phase: 'Tashqi chaqiruv', from: 'proc', to: 'svc', type: 'res', label: '00 / RRN', title: 'Protsessing: muvaffaqiyatli' },
    { phase: 'Yakunlash', from: 'svc', to: 'pg', type: 'req', label: 'UPDATE … SUCCESS', title: 'Bitta DB tranzaksiyada: status + ledger + outbox',
      text: 'Status, ledger yozuvlari va "outbox" hodisasi <b>bitta</b> tranzaksiyada yoziladi. Shunda "pul o\'tdi, lekin xabar yo\'qoldi" holati bo\'lmaydi (Transactional Outbox pattern).',
      payload: 'BEGIN;\nUPDATE transfers SET status=\'SUCCESS\', rrn=\'2358…\' WHERE id=\'tr_901\';\nINSERT INTO ledger_entries (account, debit, credit) VALUES\n  (\'user:42\', 150750, 0), (\'clearing:proc\', 0, 150000), (\'revenue:fee\', 0, 750);\nINSERT INTO outbox (topic, payload) VALUES (\'transfer.completed\', \'{…}\');\nCOMMIT;',
      bal: { pg: { 'Status': 'SUCCESS' } } },
    { phase: 'Yakunlash', from: 'svc', to: 'redis', type: 'req', label: 'SET key = javob', title: 'Javobni idempotency kalitiga saqlash', text: 'Endi shu kalit bilan takroriy so\'rov kelsa, xuddi shu javob qaytariladi.' },
    { phase: 'Yakunlash', from: 'svc', to: 'mob', type: 'res', label: '201 Created', title: 'Mijozga javob', payload: { status: 201, body: { id: 'tr_901', status: 'SUCCESS', amount: 150000, fee: 750 } } },
    { phase: 'Asinxron', from: 'pg', to: 'mq', type: 'req', label: 'transfer.completed', title: 'Outbox → Kafka', text: 'Alohida jarayon (relay) outbox jadvalini o\'qib, hodisalarni navbatga chiqaradi.' },
    { phase: 'Asinxron', from: 'mq', to: 'notif', type: 'req', label: 'hodisa', title: 'Notification servisi hodisani oladi', text: 'Boshqa servislar ham (analitika, keshbek, antifrod) shu hodisaga obuna bo\'lishi mumkin — Transfer servisi ular haqida bilmaydi ham.' },
    { phase: 'Asinxron', from: 'notif', to: 'mob', type: 'res', label: 'Push: −150 750', title: 'Push-bildirishnoma' },
  ],
};
const backendRetry = {
  id: 'backend-retry', title: 'Takroriy so\'rov: idempotency qutqaradi', camera: backend.camera, nodes: backendNodes,
  intro: 'Mijoz "Yuborish"ni bosdi, javob yo\'lda yo\'qoldi (metroga tushdi). Ilova so\'rovni <b>xuddi shu Idempotency-Key</b> bilan qayta yuboradi. Pul ikki marta yechiladimi?',
  steps: [
    { phase: 'Birinchi urinish', from: 'mob', to: 'gw', type: 'req', label: 'POST (key=c1a7)', title: '1-urinish' },
    { phase: 'Birinchi urinish', from: 'gw', to: 'svc', type: 'req', label: 'POST', title: 'Servisga yetdi', bal: { redis: { 'Kalitlar': 1 }, pg: { 'Status': 'SUCCESS' } } },
    { phase: 'Birinchi urinish', from: 'svc', to: 'gw', type: 'res', label: '201', title: 'Server ishni bajardi va javob berdi' },
    { phase: 'Birinchi urinish', from: 'gw', to: 'mob', type: 'err', label: '✖ timeout (tarmoq)', title: 'Javob mijozga yetmadi', text: 'Pul o\'tdi, lekin mijoz buni bilmaydi.' },
    { phase: 'Qayta urinish', from: 'mob', to: 'gw', type: 'req', label: 'POST (key=c1a7) qayta', title: '2-urinish, o\'sha kalit bilan' },
    { phase: 'Qayta urinish', from: 'gw', to: 'svc', type: 'req', label: 'POST', title: 'Servisga yetdi' },
    { phase: 'Qayta urinish', from: 'svc', to: 'redis', type: 'req', label: 'GET key', title: 'Kalit tekshiriladi' },
    { phase: 'Qayta urinish', from: 'redis', to: 'svc', type: 'res', label: 'Bor: 201 tr_901', title: 'Kalit topildi!', text: 'Servis protsessingga <b>qayta murojaat qilmaydi</b>, saqlangan javobni qaytaradi.' },
    { phase: 'Qayta urinish', from: 'svc', to: 'mob', type: 'res', label: '201 (o\'sha javob)', title: 'Mijoz to\'g\'ri natijani oladi',
      text: 'Pul bir marta yechildi. Idempotency bo\'lmaganida mijoz 2 marta to\'lagan bo\'lardi — bu fintechdagi eng ko\'p uchraydigan xatolardan biri.' },
  ],
};

// ---------------------------------------------------------------------------
// 7. Bankomat, PIN va HSM
// ---------------------------------------------------------------------------
const atm = {
  id: 'atm', title: 'Bankomatdan naqd pul: PIN va HSM',
  intro: 'Vali boshqa bankning bankomatidan 300 000 so\'m yechadi. Diqqat: <b>PIN kod hech qachon ochiq holda</b> tarmoq bo\'ylab yurmaydi va hech kim (bank xodimi ham) uni ko\'rmaydi.',
  camera: { pos: [0, 20, 24], target: [0, 0, 0] },
  nodes: [
    { id: 'vali', kind: 'user', label: 'Vali', pos: [-15, 3], color: C.violet },
    { id: 'atm', kind: 'atm', label: 'Bankomat', sub: 'Bank X (ekvayer)', pos: [-9, 5], color: C.green, balances: { 'Kassetadagi naqd': 50000000 } },
    { id: 'acq', kind: 'bank', label: 'Bank X', sub: 'bankomat egasi', pos: [-3, -3], color: C.green },
    { id: 'hsmA', kind: 'hsm', label: 'HSM (Bank X)', sub: 'kalitlar seyfi', pos: [-4, -11], color: C.red },
    { id: 'proc', kind: 'processing', label: 'Protsessing', pos: [4, 5], color: C.blue },
    { id: 'iss', kind: 'bank', label: 'Valining banki', sub: 'emitent', pos: [11, -3], color: C.violet, balances: { 'Vali kartasi': 900000 } },
    { id: 'hsmI', kind: 'hsm', label: 'HSM (emitent)', sub: 'PIN tekshiradi', pos: [12, -11], color: C.red },
  ],
  steps: [
    { phase: 'PIN', from: 'vali', to: 'atm', type: 'req', label: 'Karta + PIN ****', title: 'Vali PIN kiritadi',
      text: 'Bankomat klaviaturasi (EPP) PIN ni darhol <b>shifrlaydi</b> — klaviatura ichida o\'z kaliti bor. Dasturiy ta\'minot ham ochiq PIN ni ko\'rmaydi.' },
    { phase: 'PIN', from: 'atm', to: 'acq', type: 'req', label: 'PIN block (shifrlangan)', title: 'Shifrlangan PIN-blok Bank X ga',
      payload: { MTI: '0200', 'F3': '010000 (naqd yechish)', 'F4': '30000000', 'F52 (PIN block)': '8F3A1C77E02B49D1', 'F35 (Track2)': '9860…=2812…' } },
    { phase: 'PIN', from: 'acq', to: 'hsmA', type: 'req', label: 'PIN tarjima', title: 'HSM kalitni almashtiradi',
      text: '<b>HSM</b> (Hardware Security Module) — kalitlarni saqlovchi maxsus temir qurilma. U PIN ni bankomat kaliti bilan ochadi va <i>o\'zining ichida</i> protsessing kaliti bilan qayta shifrlaydi. Ochiq PIN HSM dan tashqariga chiqmaydi.' },
    { phase: 'PIN', from: 'hsmA', to: 'acq', type: 'res', label: 'Yangi PIN block', title: 'Qayta shifrlangan blok' },
    { phase: 'Avtorizatsiya', from: 'acq', to: 'proc', type: 'req', label: '0200 naqd 300 000', title: 'Protsessingga' },
    { phase: 'Avtorizatsiya', from: 'proc', to: 'iss', type: 'req', label: '0200', title: 'Emitentga (protsessing ham o\'z HSM ida kalitni tarjima qiladi)' },
    { phase: 'Avtorizatsiya', from: 'iss', to: 'hsmI', type: 'req', label: 'PIN tekshir', title: 'Emitent HSM: PIN to\'g\'rimi?',
      text: 'Bank bazasida PIN ning o\'zi emas, undan hisoblangan qiymat (PIN offset / PVV) saqlanadi. HSM tekshirib faqat "ha / yo\'q" deydi.' },
    { phase: 'Avtorizatsiya', from: 'hsmI', to: 'iss', type: 'res', label: 'PIN OK', title: 'PIN to\'g\'ri' },
    { phase: 'Avtorizatsiya', from: 'iss', to: 'proc', type: 'res', label: '00 Approved', title: 'Emitent tasdiqlaydi', bal: { iss: { 'Vali kartasi': 600000 } } },
    { phase: 'Avtorizatsiya', from: 'proc', to: 'acq', type: 'res', label: '00', title: 'Javob Bank X ga' },
    { phase: 'Avtorizatsiya', from: 'acq', to: 'atm', type: 'res', label: 'Pul ber', title: 'Bankomatga buyruq' },
    { phase: 'Avtorizatsiya', from: 'atm', to: 'vali', type: 'money', label: '💵 300 000', title: 'Naqd pul chiqadi', bal: { atm: { 'Kassetadagi naqd': 49700000 } },
      text: 'Bank X o\'z naqd pulini berdi. U bu pulni keyin kliring va hisob-kitobda emitentdan oladi (+ bankomat komissiyasi).' },
  ],
};

export const SCENARIOS = Object.fromEntries([sameBank, p2p, p2pDeclined, pos, ecom, swift, backend, backendRetry, atm].map((s) => [s.id, s]));
