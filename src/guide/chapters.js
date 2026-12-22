// KO'RGAZMALI QO'LLANMA — 15 ta "bekat". Har bekat bitta savolga javob beradi.
//
// Asosiy qoida: sarlavha va gap qisqa, to'liq tushuntirish esa doim ochiq "Izoh" oynasida.
//   h    — qadam sarlavhasi (bir necha so'z)
//   say  — ekranda ko'rinadigan BITTA qisqa gap (110 belgigacha, `npm run check` tekshiradi)
//   more — izohning ikkinchi xatboshisi (HTML); birinchisi, asosiysi izoh.js da
//   term — ['Atama', 'izoh']: Izoh oynasida va Lug'at sahifasida chiqadi
//   tech — dasturchilar uchun namuna (so'rov, SQL, xabar), Izoh oynasida
//
// Qadam turlari:
//   { t:'look',  at }                         — binoga yaqinlashish, tanishuv
//   { t:'think', at, checks:['...'] }         — bino ichidagi tekshiruv
//   { t:'move',  from, to, kind, tag }        — bitta yuk A dan B ga. kind: msg (xabar) | money (pul) | no (rad)
//   { t:'flow',  moves:[mv(...)] }            — bir nechta yuk ketma-ket
//   { t:'split', sum, unit, parts:[{who, n, c}] } — kim qancha oldi
//   { t:'ask',   q, opts, a, why }            — o'zini tekshirish
// d   — balans O'ZGARISHI: { bino: { 'nom': +100 } }; set — matnli holat: { bino: { 'Holat': 'OK' } }
// Jarayonlar ta'lim uchun soddalashtirilgan, foiz va summalar — misol.

import { IZOH } from './izoh.js';

const C = { blue: 0x2f6fed, violet: 0x8a5cd6, green: 0x1f9d6b, gold: 0xe0a21a, orange: 0xf0785a, red: 0xe8472e, cyan: 0x1ba3b8, pink: 0xd9578c, lime: 0x7fae2e };
const H = { blue: '#2f6fed', violet: '#8a5cd6', green: '#1f9d6b', gold: '#e0a21a', orange: '#f0785a', red: '#e8472e', cyan: '#1ba3b8', grey: '#8b9a94' };
const node = (id, kind, label, sub, at, color, bal) => ({ id, kind, label, sub, at, color, bal });
const mv = (from, to, kind, tag) => ({ from, to, kind, tag });
const look = (at, h, say, o = {}) => ({ t: 'look', at, h, say, ...o });
const think = (at, h, say, checks, o = {}) => ({ t: 'think', at, h, say, checks, ...o });
const move = (from, to, kind, tag, h, say, o = {}) => ({ t: 'move', from, to, kind, tag, h, say, ...o });
const flow = (moves, h, say, o = {}) => ({ t: 'flow', moves, h, say, ...o });
const split = (h, say, sum, parts, o = {}) => ({ t: 'split', h, say, sum, parts: parts.map(([who, n, c, why]) => ({ who, n, c, why })), ...o });
const ask = (q, opts, a, why) => ({ t: 'ask', h: "O'zingizni tekshiring", q, opts, a, why });
const M = 1000000;

const P1 = 'Pul va bank', P2 = 'Karta', P3 = "To'lovlar", P4 = 'Katta pul', P5 = 'Dasturchi uchun';

// ---------------------------------------------------------------- 1
const pul = {
  id: 'pul', part: P1, title: 'Pul qayerdan keladi?', lesson: 'm1-l1',
  intro: "Bitta so'mning Markaziy bankdan hamyoningizgacha va orqaga yo'li.",
  nodes: [
    node('cb', 'central', 'Markaziy bank', 'pulni chiqaradi', [-9, -3], C.gold, { 'Chiqarilgan naqd': 0 }),
    node('bank', 'bank', 'Bank', 'pulni tarqatadi', [-2, -3], C.blue, { 'Kassadagi naqd': 0 }),
    node('zavod', 'factory', 'Zavod', 'oylik beradi', [-6, 4], C.orange, { 'Hisobida': 50 * M }),
    node('ali', 'user', 'Ali', 'zavod ishchisi', [2, 4], C.cyan, { 'Kartada': 0, 'Hamyonda': 0 }),
    node('bozor', 'shop', "Do'kon", 'naqd oladi', [8.5, 0], C.lime, { 'Kassasida': 0 }),
  ],
  steps: [
    look('cb', 'Pul shu yerda chiqadi', "Naqd so'mni faqat Markaziy bank chiqaradi.", {
      more: "So'm oltin bilan ta'minlanmagan. Uning qiymati bor, chunki davlat uni qonuniy to'lov vositasi deb belgilagan va hamma uni qabul qiladi.",
      term: ['Markaziy bank', "Banklarning banki: naqd pul chiqaradi, asosiy stavkani belgilaydi, banklarni nazorat qiladi va ular o'rtasidagi hisob-kitobni yuritadi."] }),
    move('cb', 'bank', 'money', "100 mln so'm naqd", 'Bankka naqd pul', 'Markaziy bank naqdni odamlarga emas, banklarga beradi.', {
      d: { cb: { 'Chiqarilgan naqd': 100 * M }, bank: { 'Kassadagi naqd': 100 * M } },
      more: "Bank bu naqdni tekin olmaydi: Markaziy bankdagi o'z hisobidan to'laydi. Ya'ni bir turdagi pulini boshqasiga almashtiradi.",
      term: ['Korrespondent hisob', "Bankning Markaziy bankdagi yoki boshqa bankdagi hisobi. Banklar bir-biriga shu hisoblar orqali to'laydi."] }),
    move('zavod', 'bank', 'msg', "Aliga 5 mln o'tkazing", 'Oylik kuni', 'Zavod pul tashimaydi. Bankka xabar yuboradi.', {
      more: "Zavodning hisobi ham, Alining kartasi ham shu bankda. Shuning uchun bitta xabar yetarli.",
      term: ["To'lov topshirig'i", "Mijozning bankka buyrug'i: hisobimdan shuncha summani falon hisobga o'tkazing."] }),
    move('bank', 'ali', 'msg', 'Kartangizga +5 mln', 'Oylik kartaga tushdi', "Bank ikki yozuvni o'zgartirdi. Naqd pul joyidan qimirlamadi.", {
      d: { zavod: { 'Hisobida': -5 * M }, ali: { 'Kartada': 5 * M } },
      more: "Kartadagi pul aslida bank daftaridagi yozuv: «Aliga 5 000 000 so'm qarzdormiz». Buni <b>naqdsiz pul</b> deyiladi.",
      term: ['Naqdsiz pul', "Bank daftaridagi yozuv: bankning mijozga qarzi. Karta va ilovada ko'radigan balansingiz shu."] }),
    move('bank', 'ali', 'money', "1 mln so'm naqd", 'Ali naqd yechadi', "Kartadagi yozuv kamaydi, hamyondagi naqd ko'paydi.", {
      d: { ali: { 'Kartada': -M, 'Hamyonda': M }, bank: { 'Kassadagi naqd': -M } },
      more: "Alining jami puli o'zgarmadi: 4 mln kartada va 1 mln hamyonda. Faqat ko'rinishi boshqa bo'ldi." }),
    move('ali', 'bozor', 'money', "300 000 so'm", 'Bozorlik', "Naqd pul qo'ldan qo'lga o'tdi. Bank qatnashmadi.", {
      d: { ali: { 'Hamyonda': -300000 }, bozor: { 'Kassasida': 300000 } },
      more: "Naqd to'lov hech qayerda yozilmaydi. Shuning uchun uni kuzatish qiyin, yo'qolsa qaytarib ham bo'lmaydi." }),
    move('bozor', 'bank', 'money', "300 000 so'm", 'Kechqurun bankka', "Do'kon kunlik naqdni bankka topshiradi.", {
      d: { bozor: { 'Kassasida': -300000 }, bank: { 'Kassadagi naqd': 300000 } },
      more: "Naqd pul yana bank kassasiga tushdi, do'kon hisobida esa shuncha yozuv paydo bo'ldi.",
      term: ['Inkassatsiya', "Do'kon va bankomatlardagi naqd pulni bankka qo'riqlab tashish xizmati."] }),
    move('bank', 'cb', 'money', "30 mln so'm", 'Aylana yopildi', 'Ortiqcha naqd yana Markaziy bankka qaytadi.', {
      d: { bank: { 'Kassadagi naqd': -30 * M }, cb: { 'Chiqarilgan naqd': -30 * M } },
      more: "Naqdni saqlash va qo'riqlash qimmat. Shuning uchun bank keragidan ortig'ini qaytaradi va uning Markaziy bankdagi hisobi oshadi." }),
    look('cb', "Pulni ko'p chiqarish xavfli", "Pul ko'payib, tovar ko'paymasa, narxlar oshadi.", {
      more: "Markaziy bank buni <b>asosiy stavka</b> bilan boshqaradi. Stavka oshsa, kredit qimmatlashadi, odamlar kamroq sarflaydi va narx o'sishi sekinlashadi.",
      term: ['Inflyatsiya', "Narxlarning umumiy o'sishi. Yiliga 10% bo'lsa, 100 000 so'm bir yildan keyin bugungi 91 000 so'mchalik narsa oladi."] }),
    ask('Ali oylik olganda bankdan naqd pul chiqdimi?', ['Ha, 5 mln naqd', "Yo'q, faqat yozuvlar o'zgardi"], 1, "Oylik ikki yozuvning o'zgarishi bo'ldi. Naqd faqat Ali uni yechganda chiqdi."),
  ],
  sum: ['Naqd pulni faqat Markaziy bank chiqaradi.', 'Kartadagi pul bank daftaridagi yozuv.', "Naqd pul aylanadi: bank, odam, do'kon, yana bank."],
};

// ---------------------------------------------------------------- 2
const bank = {
  id: 'bank', part: P1, title: 'Bank qanday pul topadi?', lesson: 'm1-l2',
  intro: 'Bank pulni arzon oladi va qimmatroq beradi. Farqi uniki.',
  nodes: [
    node('ali', 'person', 'Ali', "omonat qo'yadi", [-8, 2.5], C.cyan, { 'Omonati': 0 }),
    node('bank', 'bank', 'Bank', "o'rtada turadi", [0, 0], C.blue, { 'Kassasida': 0 }),
    node('biz', 'shop', 'Bekzod nonvoyxonasi', 'kredit oladi', [8, 2.5], C.orange, { 'Kredit qarzi': 0 }),
    node('cb', 'central', 'Markaziy bank', 'zaxirani saqlaydi', [-6, -5], C.gold, { 'Bank zaxirasi': 0 }),
    node('own', 'people', 'Aksiyadorlar', 'bank egalari', [6.5, -5], C.pink, { 'Dividend': 0 }),
  ],
  steps: [
    move('ali', 'bank', 'money', "10 mln so'm", "Ali omonat qo'yadi", "Bank Aliga yiliga 18% to'lashga va'da berdi.", {
      d: { ali: { 'Omonati': 10 * M }, bank: { 'Kassasida': 10 * M } },
      more: "Bu pul bankniki emas. Bank uni qaytarishi shart, shuning uchun hisobotda omonat <b>majburiyat</b> (qarz) bo'lib turadi.",
      term: ['Omonat (depozit)', "Bankka foiz evaziga qo'yilgan pul. Bank uchun bu mijozga qarz."] }),
    move('bank', 'cb', 'money', "1 mln so'm zaxira", 'Bir qismi zaxiraga', 'Bank pulning hammasini tarqata olmaydi.', {
      d: { bank: { 'Kassasida': -M }, cb: { 'Bank zaxirasi': M } },
      more: "Misolda zaxira 10%. Haqiqiy foizni Markaziy bank belgilaydi va u o'zgarib turadi.",
      term: ['Majburiy zaxira', "Omonatlarning Markaziy bankda saqlanishi shart bo'lgan qismi."] }),
    move('biz', 'bank', 'msg', '9 mln kredit kerak', "Bekzod kredit so'raydi", 'Unga yangi pech kerak, lekin puli yetmaydi.'),
    think('bank', 'Bank tekshiradi', "Bekzod qarzni qaytara olishini aniqlaydi.", ['Daromadi yetarli', 'Oldingi qarzlarini vaqtida yopgan', 'Garovi bor'], {
      more: "Xavf qancha katta bo'lsa, foiz shuncha yuqori bo'ladi yoki bank umuman rad etadi.",
      term: ['Skoring', "Qarz oluvchining pulni qaytarish ehtimolini baholash: daromad, kredit tarixi, garov."] }),
    move('bank', 'biz', 'money', "9 mln so'm", 'Kredit berildi', "Bekzod yiliga 26% to'laydi.", {
      d: { bank: { 'Kassasida': -9 * M }, biz: { 'Kredit qarzi': 9 * M } },
      more: "Alining puli endi Bekzodning pechida ishlayapti. Ali esa «pulim bankda» deb biladi. Ikkalasi ham haq.",
      term: ['Kredit', "Bank foiz evaziga beradigan qarz. Bank uchun bu aktiv: qaytib keladigan pul."] }),
    move('biz', 'bank', 'money', "11,34 mln so'm", "Bir yil o'tdi", "Bekzod qarzni 2 340 000 so'm foizi bilan qaytardi.", {
      d: { biz: { 'Kredit qarzi': -9 * M }, bank: { 'Kassasida': 11340000 } }, more: '9 000 000 × 26% = 2 340 000. Jami 11 340 000.' }),
    flow([mv('cb', 'bank', 'money', '1 mln zaxira qaytdi'), mv('bank', 'ali', 'money', "11,8 mln so'm")], 'Ali pulini oladi', "Ali 1 800 000 so'm foiz ishlab oldi.", {
      d: { cb: { 'Bank zaxirasi': -M }, bank: { 'Kassasida': M - 11800000 }, ali: { 'Omonati': -10 * M } },
      more: "10 000 000 × 18% = 1 800 000. Bank kassasida 540 000 so'm qoldi. Undan xarajat va soliq to'lanadi." }),
    split("2 340 000 so'm foiz taqsimoti", "Eng katta qismini bank emas, Ali oldi.", 2340000, [
      ['Ali, omonat foizi', 1800000, H.cyan], ['Bank xarajatlari', 300000, H.grey, 'ish haqi, IT, ijara'], ['Soliq', 48000, H.red, 'foydaning 20 foizi'], ['Bankning sof foydasi', 192000, H.green]], {
      more: "26% va 18% orasidagi farq bankning asosiy daromadi. Bekzod qaytarmaganida ham bank Aliga to'lashi shart edi.",
      term: ['Foiz marjasi', 'Kredit foizi bilan omonat foizi orasidagi farq.'] }),
    move('bank', 'own', 'money', "96 000 so'm", 'Foyda egalariga', 'Foydaning yarmi aksiyadorlarga, yarmi bankda qoldi.', {
      d: { bank: { 'Kassasida': -300000 - 48000 - 96000 }, own: { 'Dividend': 96000 } },
      more: "Kassadan xarajat va soliq ham to'landi. Bankda qolgan 96 000 so'm kapitalga qo'shiladi.",
      term: ['Dividend', "Kompaniya foydasining egalariga to'lanadigan qismi."] }),
    ask('Bankning asosiy daromadi nima?', ['Kassadagi naqd pul', 'Kredit va omonat foizi farqi', 'Markaziy bank beradigan pul'], 1, "Bank pulni 18% ga olib, 26% ga beradi. Farqi 8%."),
  ],
  sum: ['Omonat bank uchun qarz, kredit esa aktiv.', 'Bank foiz farqidan ishlaydi.', "Kredit qaytmasa, zararni omonatchi emas, bank ko'taradi."],
};

// ---------------------------------------------------------------- 3
const sameBank = {
  id: 'same-bank', part: P1, title: "Bir bank ichida o'tkazma", lesson: 'm1-l3',
  intro: "Ali Valiga pul yubordi. Pul bankdan chiqdimi?",
  nodes: [
    node('ali', 'user', 'Ali', 'yuboradi', [-7, 2.5], C.cyan),
    node('bank', 'bank', 'Bank', 'ikkalasining banki', [0, -2.5], C.blue),
    node('led', 'ledger', 'Bosh daftar', 'hamma hisoblar shu yerda', [0, 4], C.green, { 'Ali': M, 'Vali': 300000 }),
    node('vali', 'user', 'Vali', 'oladi', [7, 2.5], C.violet),
  ],
  steps: [
    move('ali', 'bank', 'msg', 'Valiga 200 000 yuboring', "Ali so'rov yuboradi", 'Telefondan pul emas, xabar ketadi.', {
      tech: { method: 'POST', url: '/api/transfers', body: { from: 'ALI-001', to: 'VALI-002', amount: 200000, currency: 'UZS' } } }),
    think('bank', 'Bank tekshiradi', 'Hammasi joyida bo\'lsa, davom etadi.', ['Bu haqiqatan Alimi', 'Puli yetarlimi', 'Kunlik limitdan oshmadimi']),
    move('bank', 'led', 'msg', '−200 000 va +200 000', 'Daftarga ikki yozuv', 'Alidan ayrildi, Valiga qo\'shildi. Birga.', {
      d: { led: { 'Ali': -200000, 'Vali': 200000 } },
      more: "Ikki yozuv yo birga bajariladi, yo umuman bajarilmaydi. Shuning uchun pul yo'qolmaydi va o'zidan ko'paymaydi: jami 1 300 000 edi, 1 300 000 qoldi.",
      term: ['Ledger (bosh daftar)', "Bankdagi barcha hisoblar va ulardagi har bir o'zgarish yoziladigan daftar. Yozuvlar doim juft: bir hisobdan ayrilsa, boshqasiga qo'shiladi."],
      tech: "BEGIN;\nUPDATE accounts SET balance = balance - 200000 WHERE id = 'ALI-001';\nUPDATE accounts SET balance = balance + 200000 WHERE id = 'VALI-002';\nINSERT INTO entries ...;\nCOMMIT;" }),
    flow([mv('bank', 'ali', 'msg', 'Bajarildi'), mv('bank', 'vali', 'msg', '+200 000')], 'Ikkalasiga xabar', "Hammasi bir soniyada tugadi, pul bankdan chiqmadi."),
    ask("O'tkazmadan keyin bankdagi jami pul qancha o'zgardi?", ['200 000 kamaydi', "O'zgarmadi", "200 000 ko'paydi"], 1, "Bir hisobdan ayrilgani ikkinchisiga qo'shildi."),
  ],
  sum: ["Bir bank ichida pul ko'chmaydi, yozuvlar o'zgaradi.", "Har bir o'tkazma ikki yozuvdan iborat.", "Yozuvlar birga bajariladi yoki hech biri bajarilmaydi."],
};

// ---------------------------------------------------------------- 4
const kimlar = {
  id: 'karta', part: P2, title: 'Karta ortida kimlar bor?', lesson: 'm2-l2',
  intro: "To'lov paytida besh tomon ishlaydi. Ular bilan tanishing.",
  nodes: [
    node('ali', 'user', 'Ali', 'karta egasi', [-8.5, 3], C.cyan),
    node('iss', 'bank', 'Emitent', 'Alining banki', [-5, -4], C.blue),
    node('hub', 'hub', 'Protsessing', "xabarlar chorrahasi", [0.5, 2], C.green),
    node('scheme', 'globe', "To'lov tizimi", 'qoidalar va brend', [1.5, -5], C.violet),
    node('acq', 'bank', 'Ekvayer', "do'konning banki", [6.5, -2.5], C.orange),
    node('shop', 'shop', "Do'kon", 'kartani qabul qiladi', [8.5, 4], C.lime),
  ],
  steps: [
    move('iss', 'ali', 'msg', 'Yangi karta', 'Emitent karta beradi', "Kartani chiqargan bank. «Ha» yoki «yo'q» ni u aytadi.", {
      more: "Alining puli shu bankda. Shuning uchun to'lovga ruxsatni faqat u bera oladi.",
      term: ['Emitent', "Kartani chiqargan va mijoz hisobini yuritadigan bank. To'lovni tasdiqlaydi yoki rad etadi."] }),
    look('ali', "Karta raqamining ma'nosi", "Boshidagi 6–8 raqam qaysi bank kartasi ekanini aytadi.", {
      more: "Masalan, 8600 bilan boshlansa Uzcard, 9860 bilan boshlansa Humo. Oxirgi raqam esa yozishdagi xatoni topish uchun: u <b>Luhn algoritmi</b> bilan hisoblanadi. <a href='#/dars/m2-l1/luhn'>Luhn laboratoriyasida o'zingiz sinab ko'ring</a>.",
      term: ['BIN', "Karta raqamining boshidagi 6–8 raqam. Unga qarab so'rov kerakli bankka yuboriladi."] }),
    move('acq', 'shop', 'msg', 'POS-terminal', "Ekvayer do'konga xizmat qiladi", "Terminalni beradi va do'kon pulini o'tkazadi.", {
      more: "Buning uchun do'kon har bir to'lovdan kichik foiz to'laydi.",
      term: ['Ekvayer', "Do'konning banki: terminal beradi, to'lovni qabul qiladi, pulni do'kon hisobiga tushiradi."] }),
    flow([mv('acq', 'hub', 'msg', "So'rov"), mv('hub', 'iss', 'msg', "So'rov")], "Protsessing yo'l ko'rsatadi", 'Xabarni kerakli bankka yetkazadi.', {
      more: "30 ta bank bir-biriga alohida ulansa, 435 ta ulanish kerak bo'lardi. Markaz orqali esa 30 ta yetarli.",
      term: ['Protsessing markazi', "Banklar o'rtasida karta xabarlarini yetkazadigan va kim kimga qancha qarzligini hisoblaydigan markaz."] }),
    look('scheme', "To'lov tizimi qoida yozadi", 'Kartadagi logotip uniki: Uzcard, Humo, Visa.', {
      more: "Kim qancha haq oladi, nizo qanday hal qilinadi, xavfsizlik qanday bo'ladi: hammasini to'lov tizimi belgilaydi.",
      term: ["To'lov tizimi", "Karta brendi va qoidalar egasi. Uzcard, Humo, Visa va Mastercard kabi."] }),
    ask("To'lovga kim ruxsat beradi?", ["Do'kon", 'Emitent, kartani chiqargan bank', 'Protsessing'], 1, 'Balansni faqat kartani chiqargan bank biladi.'),
  ],
  sum: ['Emitent: xaridorning banki.', "Ekvayer: do'konning banki.", "Protsessing ular o'rtasida xabar yetkazadi."],
};

// ---------------------------------------------------------------- 5–6
const p2pNodes = (ali) => [
  node('ali', 'user', 'Ali', 'yuboradi', [-9, 3.5], C.cyan),
  node('app', 'server', "To'lov ilovasi", 'fintech kompaniya', [-3.5, 4.5], C.pink, { 'Komissiya': 0 }),
  node('hub', 'hub', 'Protsessing', 'xabar yetkazadi', [2, 1], C.green),
  node('bankA', 'bank', 'Bank A', 'Alining banki', [-5, -3.5], C.blue, { 'Ali kartasi': ali, 'Bloklangan': 0 }),
  node('bankB', 'bank', 'Bank B', 'Valining banki', [8, -2.5], C.violet, { 'Vali kartasi': 200000 }),
  node('vali', 'user', 'Vali', 'oladi', [9, 4], C.violet),
  node('cb', 'central', 'Markaziy bank', "banklar puli shu yerda", [2, -7], C.gold, { 'Bank A hisobi': 800 * M, 'Bank B hisobi': 600 * M }),
];
const otp = [
  move('ali', 'app', 'msg', '150 000, Valiga', "Ali «Yuborish»ni bosadi", "Ilovaga Valining karta raqami va summa ketdi.", {
    more: "Ilova oldin karta kimniki ekanini so'raydi va ekranga «V*** VALIYEV» deb chiqaradi. Komissiya 0,5%, ya'ni 750 so'm.",
    term: ['Token', "Karta raqami o'rniga ishlatiladigan almashtirma kod. O'g'irlansa ham, boshqa joyda ishlamaydi."],
    tech: { method: 'POST', url: '/v1/p2p/transfer', headers: { 'Idempotency-Key': '7f3c9a1e-…' }, body: { sender_token: 'tok_ali_8f21', receiver_pan: '8600****3456', amount: 150000 } } }),
  move('hub', 'ali', 'msg', 'SMS: 482913', 'SMS-kod keladi', 'Kartani haqiqatan Ali ishlatayotganini tekshirish uchun.', {
    more: "Bu kodni <b>hech kimga aytmang</b>. Uni bilgan odam sizning nomingizdan pul yubora oladi.",
    term: ['OTP (bir martalik kod)', "Bir marta ishlaydigan SMS-kod. Karta egasini tasdiqlaydi. Bank xodimi uni hech qachon so'ramaydi."] }),
];
const p2p = {
  id: 'p2p', part: P2, title: 'Kartadan kartaga', lesson: 'm2-l3',
  intro: "Ali Valiga 150 000 so'm yuboradi. Ularning banklari har xil.",
  nodes: p2pNodes(M),
  steps: [
    ...otp,
    flow([mv('app', 'hub', 'msg', 'Alidan 150 750 yeching'), mv('hub', 'bankA', 'msg', 'Alidan 150 750 yeching')], "So'rov Bank A ga boradi", "Protsessing Alining bankini karta raqamidan topdi.", {
      more: "150 000 so'm o'tkazma va 750 so'm komissiya.",
      term: ['Avtorizatsiya', "Emitent bankdan «shu to'lovni qilsa bo'ladimi?» deb so'rash."],
      tech: { MTI: '0200', 'F2 (karta)': '8600 49** **** 1122', 'F4 (summa, tiyin)': '000015075000', 'F11 (STAN)': '004521', 'F49 (valyuta)': '860' } }),
    think('bankA', 'Bank A pulni band qiladi', 'Pul hali ketmadi, faqat bloklandi.', ['Karta faol', 'Pul yetarli', "Shubhali emas"], {
      d: { bankA: { 'Ali kartasi': -150750, 'Bloklangan': 150750 } },
      term: ['Hold (bloklash)', "Summa band qilingan: uni ishlatib bo'lmaydi, lekin hali yakuniy yechilmagan."] }),
    move('bankA', 'hub', 'msg', 'Kod 00: ruxsat', "Bank A: «Ha»", '00 kodi «tasdiqlandi» degani.', { tech: { MTI: '0210', 'F38 (auth kod)': 'A7K29Q', 'F39 (javob)': '00 = Approved' } }),
    move('hub', 'bankB', 'msg', "Valiga 150 000 qo'shing", 'Vali balansi oshdi', "Bank B hali pul olmadi, lekin Valiga qo'shib qo'ydi.", {
      d: { bankB: { 'Vali kartasi': 150000 } }, more: "Bank B protsessing kafolatiga ishonadi: Bank A bu pulni albatta to'laydi." }),
    flow([mv('bankB', 'vali', 'msg', '+150 000'), mv('app', 'ali', 'msg', 'Bajarildi')], 'Ali va Vali uchun tamom', "3 soniya o'tdi. Banklar orasida pul hali ko'chmadi!", {
      more: "Shu paytgacha faqat xabarlar yurdi. Haqiqiy pul keyin, banklar hisob-kitob qilganda ko'chadi." }),
    move('hub', 'cb', 'msg', 'Kun yakuni', 'Kun oxiri: qarzlar hisoblanadi', "Protsessing kunlik o'tkazmalarni jamlab, hisobni yuboradi.", {
      more: "A dan B ga 10 mln, B dan A ga 9 mln o'tgan bo'lsa, faqat farqi, 1 mln ko'chiriladi.",
      term: ['Kliring', "Kunlik o'tkazmalarni jamlab, har bir bank boshqalarga qancha qarzligini hisoblash."] }),
    flow([mv('bankA', 'cb', 'money', '150 750'), mv('cb', 'bankB', 'money', '150 000')], "Mana endi pul ko'chdi", "Bank A dan Bank B ga, Markaziy bankdagi hisoblarda.", {
      d: { bankA: { 'Bloklangan': -150750 }, cb: { 'Bank A hisobi': -150750, 'Bank B hisobi': 150000 }, app: { 'Komissiya': 750 } },
      term: ['Hisob-kitob (settlement)', "Banklar o'rtasida haqiqiy pulning ko'chishi. Markaziy bankdagi hisoblarda bajariladi."] }),
    split("750 so'm komissiya taqsimoti", "Zanjirdagi har bir tomon o'z ulushini oldi.", 750, [
      ["To'lov ilovasi", 400, '#d9578c'], ['Protsessing', 150, H.green], ['Bank A', 120, H.blue], ['Bank B', 80, H.violet]], { more: "Ulushlar misol uchun. Haqiqiy taqsimot shartnomaga bog'liq. Oldingi qadamda komissiya soddalik uchun butunlay ilovaga yozilgan edi." }),
    ask("Ali «Bajarildi»ni ko'rganda banklar orasida pul ko'chganmidi?", ['Ha, darhol', "Yo'q, bu keyinroq bo'ladi"], 1, "Avval xabarlar yuradi, pul esa hisob-kitobda ko'chadi."),
  ],
  sum: ['Avval ruxsat: pul bloklanadi (soniyalar).', 'Keyin kliring: kim kimga qarzligi hisoblanadi.', "Oxirida hisob-kitob: haqiqiy pul ko'chadi."],
};
const declined = {
  id: 'p2p-declined', part: P2, title: "Pul yetmasa nima bo'ladi?", lesson: 'm2-l3',
  intro: "Alida 100 000 so'm bor, u 150 000 yubormoqchi.",
  nodes: p2pNodes(100000).filter((n) => n.id !== 'cb'),
  steps: [
    ...otp,
    flow([mv('app', 'hub', 'msg', 'Alidan 150 750 yeching'), mv('hub', 'bankA', 'msg', 'Alidan 150 750 yeching')], "So'rov Bank A ga boradi", "Hozircha hammasi odatdagidek."),
    think('bankA', 'Bank A hisoblaydi', "100 000 so'm 150 750 dan kam.", ['Karta faol', '!Pul yetarli emas']),
    flow([mv('bankA', 'hub', 'no', 'Kod 51'), mv('hub', 'app', 'no', 'Kod 51'), mv('app', 'ali', 'no', 'Mablag\' yetarli emas')], 'Rad javobi qaytadi', '51 kodi «mablag\' yetarli emas» degani.', {
      more: "Boshqa kodlar: <b>54</b> karta muddati tugagan, <b>55</b> PIN noto'g'ri, <b>91</b> bank javob bermayapti. Ilova kodni odam tushunadigan gapga aylantirishi kerak.",
      term: ['Javob kodi', "Bankning ikki xonali javobi: 00 ruxsat, 51 mablag' yetarli emas, 54 karta muddati tugagan."],
      tech: { MTI: '0210', 'F39 (javob)': '51 = Insufficient funds' } }),
    look(['bankB', 'vali'], "Bank B hech narsa bilmadi", "So'rov unga yetib ham bormadi. Hech kimdan pul yechilmadi.", { more: "Tartib shunday: avval yechish tasdiqlanadi, keyin tushirish boshlanadi. Birinchisi rad etilsa, ikkinchisi bo'lmaydi." }),
    ask('Rad javobini kim berdi?', ["To'lov ilovasi", 'Bank A, Alining banki', 'Bank B'], 1, 'Balansni faqat emitent biladi.'),
  ],
  sum: ['Rad javobini kartani chiqargan bank beradi.', "Rad etilsa, hech kimdan pul yechilmaydi.", 'Sababi ikki xonali kodda yoziladi.'],
};

// ---------------------------------------------------------------- 7
const pos = {
  id: 'pos', part: P3, title: "Do'konda karta bilan to'lash", lesson: 'm3-l1', cur: '$',
  intro: "Xaridor $100 to'ladi, do'kon $98 oldi. $2 qayerga ketdi?",
  nodes: [
    node('buyer', 'person', 'Xaridor', 'karta egasi', [-9, 2.5], C.cyan),
    node('pos', 'pos', 'Terminal', "do'kon kassasida", [-4, 4], C.green),
    node('shop', 'shop', "Do'kon", '', [-7, -4], C.orange, { 'Tushum': 0 }),
    node('acq', 'bank', 'Ekvayer', "do'konning banki", [-0.5, -2.5], C.green, { 'Daromadi': 0 }),
    node('scheme', 'globe', "To'lov tizimi", 'Visa, Mastercard', [4.5, 3], C.violet, { 'Daromadi': 0 }),
    node('iss', 'bank', 'Emitent', 'xaridorning banki', [8.5, -3], C.blue, { 'Xaridor puli': 500, 'Bloklangan': 0, 'Daromadi': 0 }),
  ],
  steps: [
    move('buyer', 'pos', 'msg', 'Karta, $100', 'Kartani tekkizdi', "Chip shu to'lov uchun bir martalik imzo yaratdi.", {
      more: "Imzo har safar yangi. Shuning uchun uni ushlab olib, qayta ishlatib bo'lmaydi.", term: ['Kriptogramma', "Karta chipi har bir to'lov uchun yaratadigan bir martalik raqamli imzo."] }),
    flow([mv('pos', 'acq', 'msg', '$100?'), mv('acq', 'scheme', 'msg', '$100?'), mv('scheme', 'iss', 'msg', '$100?')], "So'rov xaridor bankiga yetadi", "Terminal, do'kon banki, to'lov tizimi, xaridor banki.", {
      tech: { MTI: '0100', PAN: '4111 11** **** 1111', amount: '100.00 USD', MCC: "5411 (oziq-ovqat do'koni)" } }),
    think('iss', 'Emitent qaror qiladi', 'Bularning hammasi bir soniyadan tez.', ['Imzo haqiqiy', 'Pul yetarli', 'Shubhali emas'], { d: { iss: { 'Xaridor puli': -100, 'Bloklangan': 100 } } }),
    flow([mv('iss', 'scheme', 'msg', 'Ruxsat'), mv('scheme', 'acq', 'msg', 'Ruxsat'), mv('acq', 'pos', 'msg', 'Ruxsat')], "«Tasdiqlandi»", "Xaridor ketdi. Do'kon hali pul olmadi!"),
    move('pos', 'acq', 'msg', "Kunlik ro'yxat", "Kechqurun: ro'yxat ketadi", "Terminal kunlik to'lovlarni bankka yuboradi.", { more: "Bank ro'yxatni to'lov tizimiga uzatadi va kim kimga qancha to'lashi hisoblanadi. Bu kliring." }),
    flow([mv('iss', 'scheme', 'money', '$98.50'), mv('scheme', 'acq', 'money', '$98.40'), mv('acq', 'shop', 'money', '$98')], "Pul do'konga boradi", "Yo'lda har kim o'z haqini olib qoldi.", {
      d: { iss: { 'Bloklangan': -100, 'Daromadi': 1.5 }, scheme: { 'Daromadi': 0.1 }, acq: { 'Daromadi': 0.4 }, shop: { 'Tushum': 98 } },
      more: "Odatda pul ertasi kuni tushadi." }),
    split('$100 ning taqsimoti', "Do'kon to'lagan $2 uch tomonga ketdi.", 100, [["Do'kon", 98, H.orange], ['Emitent', 1.5, H.blue, "keshbek shu puldan"], ['Ekvayer', 0.4, H.green, 'terminal va xizmat'], ["To'lov tizimi", 0.1, H.violet]], {
      more: "Kartangizdagi <b>keshbek</b> bankning sovg'asi emas: u do'kon to'lagan puldan qaytadi.",
      term: ['Interchange', "Karta to'lovidan emitent bankka tegadigan ulush. Keshbekning asosiy manbai."] }),
    look('shop', "Do'kon uchun baribir foydali", "Naqdni sanash, tashish va qo'riqlash ham pul turadi.", { term: ['MDR', "Do'kon har bir karta to'lovidan beradigan umumiy haq. Misolda 2%."] }),
    ask('Keshbek asosan qayerdan keladi?', ['Markaziy bankdan', "Do'kon to'lagan foizdan", "Bankning sovg'asi"], 1, 'Emitent interchange oladi va bir qismini mijozga qaytaradi.'),
  ],
  sum: ["Ruxsat bir soniyada, pul esa odatda ertasi kuni keladi.", "Do'kon har bir to'lovdan kichik foiz beradi.", 'Keshbek shu foizdan qaytadi.'],
};

// ---------------------------------------------------------------- 8
const ecom = {
  id: 'ecom3ds', part: P3, title: "Internetda to'lash", lesson: 'm3-l2', cur: '$',
  intro: "Internetda kartani hech kim ko'rmaydi. Egasini qanday tekshiradi?",
  nodes: [
    node('buyer', 'laptop', 'Xaridor', 'brauzerda', [-9, 1], C.cyan),
    node('shop', 'shop', "Internet-do'kon", '', [-4, 5], C.orange, { 'Buyurtma': 'kutilmoqda' }),
    node('psp', 'server', "To'lov shlyuzi", 'karta shu yerda kiritiladi', [-2, -2.5], C.pink),
    node('net', 'globe', "To'lov tizimi", '', [4, 1.5], C.violet),
    node('iss', 'bank', 'Emitent', 'xaridorning banki', [9, -2.5], C.blue, { 'Xaridor puli': 300 }),
  ],
  steps: [
    move('buyer', 'shop', 'msg', 'Kitob, $40', 'Buyurtma', "Xaridor «To'lash»ni bosdi."),
    move('buyer', 'psp', 'msg', 'Karta raqami', "Karta do'konga berilmaydi", "Raqam to'g'ridan-to'g'ri himoyalangan shlyuzga ketadi.", {
      more: "Do'kon sayti buzilsa ham, karta raqamlari o'g'irlanmaydi: ular u yerda yo'q.",
      term: ["To'lov shlyuzi (PSP)", "Do'konlar uchun internetda to'lov qabul qiladigan kompaniya. Karta ma'lumotini do'kon o'rniga o'zi himoya qiladi."] }),
    flow([mv('psp', 'net', 'msg', 'Egasini tekshiring'), mv('net', 'iss', 'msg', 'Egasini tekshiring')], "Shlyuz bankdan so'raydi", "To'layotgan odam karta egasi ekanini tekshirish kerak.", {
      more: "Kichik va odatiy xaridda bank kodsiz ham o'tkazib yuborishi mumkin.",
      term: ['3-D Secure', "Internet to'lovida karta egasini uning banki tekshirishi: SMS-kod yoki bank ilovasida tasdiqlash."] }),
    move('iss', 'buyer', 'msg', 'Kod: 7731', 'Bank kod yuboradi', "Kod faqat karta egasining telefoniga keladi."),
    move('buyer', 'iss', 'msg', '7731', 'Kod bankka qaytadi', "Uni do'kon ham, shlyuz ham ko'rmaydi.", { more: "Kod kiritiladigan sahifa bankniki. Sayt manzili shubhali bo'lsa, kodni yozmang." }),
    flow([mv('iss', 'net', 'msg', "Egasi, ruxsat"), mv('net', 'psp', 'msg', "Egasi, ruxsat")], 'Tasdiqlandi', "Bank $40 ni band qildi va ruxsat berdi.", {
      d: { iss: { 'Xaridor puli': -40 } }, more: "Endi firibgarlik chiqsa, javobgarlik odatda do'konda emas, emitent bankda bo'ladi.",
      tech: { transStatus: 'Y', eci: '05', cavv: 'AAABCZIhcQAAAABZlyFxAAAAAAA=' } }),
    move('psp', 'shop', 'msg', "Imzolangan: to'landi", "Do'konga ishonchli xabar", "Do'kon brauzerga emas, faqat shu xabarga ishonadi.", {
      set: { shop: { 'Buyurtma': "to'landi" } }, more: "Brauzerdagi «to'landi» sahifasini soxtalashtirish oson. Serverdan kelgan imzolangan xabarni esa yo'q.",
      term: ['Webhook', "Bir server boshqasiga o'zi yuboradigan xabar. Masalan: «to'lov o'tdi»."],
      tech: { event: 'payment.succeeded', order_id: 'A-1009', amount: 4000, signature: 'sha256=5d41402a…' } }),
    ask("SMS-kodni kim ko'rishi mumkin?", ["Do'kon", 'Faqat siz va bankingiz', 'Kuryer'], 1, "Kod bank bilan sizning orangizda. Boshqa hech kimga aytilmaydi."),
  ],
  sum: ["Karta raqami do'konga emas, shlyuzga boradi.", 'Egasini uning banki kod bilan tekshiradi.', "Do'kon imzolangan xabardan keyin tovar beradi."],
};

// ---------------------------------------------------------------- 9
const atm = {
  id: 'atm', part: P3, title: 'Bankomat va PIN', lesson: 'm5-l1',
  intro: "PIN kodingizni bank xodimi ham ko'ra olmaydi. Qanday qilib?",
  nodes: [
    node('vali', 'person', 'Vali', 'karta egasi', [-9, 3], C.violet),
    node('atm', 'atm', 'Bankomat', 'boshqa bankniki', [-4, 3], C.green, { 'Ichidagi naqd': 50 * M }),
    node('acq', 'bank', 'Bank X', 'bankomat egasi', [-3.5, -4], C.green),
    node('hub', 'hub', 'Protsessing', '', [2.5, 0], C.gold),
    node('iss', 'bank', 'Valining banki', 'emitent', [8, 3], C.blue, { 'Vali kartasi': 900000 }),
    node('hsm', 'safe', 'HSM seyfi', 'PIN shu yerda tekshiriladi', [8.5, -4], C.red),
  ],
  steps: [
    move('vali', 'atm', 'msg', 'Karta va PIN', 'Vali PIN teradi', 'Klaviatura PINni shu zahoti shifrlaydi.', { more: "Shifrlash klaviaturaning o'zida bo'ladi. Bankomatning kompyuteri ham ochiq PINni ko'rmaydi." }),
    flow([mv('atm', 'acq', 'msg', 'PIN: 8F3A1C…'), mv('acq', 'hub', 'msg', 'PIN: 2D90B7…'), mv('hub', 'iss', 'msg', 'PIN: E41C55…')], "Shifrlangan PIN yo'lda", "Yo'lda uni ushlagan odam faqat tushunarsiz belgilarni ko'radi.", {
      more: "Har bir oraliqda kalit boshqa. Almashtirish ham maxsus qurilma ichida bajariladi, shuning uchun PIN hech qayerda ochilib qolmaydi.",
      tech: { MTI: '0200', 'F3': '010000 (naqd yechish)', 'F4 (tiyin)': '000030300000', 'F52 (PIN block)': '8F3A1C77E02B49D1' } }),
    move('iss', 'hsm', 'msg', "PIN to'g'rimi?", 'Seyf tekshiradi', "Bank PINni o'zi ochmaydi, seyfdan so'raydi.", {
      term: ['HSM', "Shifrlash kalitlari saqlanadigan maxsus qurilma. PINni o'z ichida tekshiradi va faqat «ha» yoki «yo'q» deydi."] }),
    move('hsm', 'iss', 'msg', 'Ha', "Javob: «Ha»", 'Seyfdan PIN emas, faqat javob chiqadi.'),
    flow([mv('iss', 'hub', 'msg', 'Ruxsat'), mv('hub', 'acq', 'msg', 'Ruxsat'), mv('acq', 'atm', 'msg', 'Pul bering')], 'Ruxsat qaytadi', "Valining balansidan 303 000 so'm yechildi.", {
      d: { iss: { 'Vali kartasi': -303000 } }, more: "300 000 naqd va 1% komissiya, chunki bankomat boshqa bankniki." }),
    move('atm', 'vali', 'money', "300 000 so'm", 'Naqd pul chiqdi', "Bank X o'z naqdini berdi, uni keyin Valining bankidan oladi.", { d: { atm: { 'Ichidagi naqd': -300000 } } }),
    split("3 000 so'm komissiya taqsimoti", 'Asosiy qismi bankomat egasiga.', 3000, [['Bank X', 2400, H.green, 'bankomat va naqd pul'], ['Protsessing', 400, H.gold], ['Valining banki', 200, H.blue]], { more: "Ulushlar misol uchun. O'z bankingiz bankomatida ko'pincha komissiya bo'lmaydi." }),
    ask("PIN kodni kim ko'ra oladi?", ['Bank xodimi', 'Bankomat egasi', 'Hech kim, faqat egasi biladi'], 2, "PIN butun yo'l shifrlangan holda yuradi."),
  ],
  sum: ['PIN klaviaturaning ichidayoq shifrlanadi.', 'Uni faqat maxsus seyf tekshiradi.', "Kimdir PIN so'rasa, u firibgar."],
};

// ---------------------------------------------------------------- 10
const scam = {
  id: 'firibgar', part: P3, title: 'Firibgarni qanday tanish mumkin?', lesson: 'm5-l3',
  intro: "Firibgar bankni emas, odamni aldaydi. Qanday bo'lishini ko'ring.",
  nodes: [
    node('vali', 'user', 'Vali', '', [-7, 2.5], C.violet),
    node('scam', 'scammer', 'Firibgar', "o'zini bankman deydi", [6.5, 3], C.red, { "O'g'irlagani": 0 }),
    node('bank', 'bank', 'Valining banki', '', [0, -3.5], C.blue, { 'Vali kartasi': 5 * M }),
  ],
  steps: [
    move('scam', 'vali', 'msg', '«Kartangiz bloklanyapti!»', "Qo'ng'iroq keldi", "U shoshiltiradi va qo'rqitadi. Birinchi belgi shu.", { more: "Boshqa iboralar: «yutuq yutdingiz», «xato pul o'tkazib yubordim», «hoziroq tasdiqlang».", term: ['Fishing', "Soxta sayt, xabar yoki qo'ng'iroq bilan odamdan karta ma'lumoti yoki kodni olish."] }),
    move('scam', 'bank', 'msg', '5 mln yuboring', "Orqada pul o'tkazmoqda", "Unda Valining karta raqami bor. Faqat kod yetishmayapti."),
    move('bank', 'vali', 'msg', 'Kod: 5512', 'Haqiqiy SMS keldi', "Kodni bank yubordi, lekin uni Vali so'ramagan edi.", { more: "Siz hech narsa qilmagan bo'lsangiz-u, kod kelsa, kimdir kartangizni ishlatmoqchi." }),
    move('vali', 'scam', 'no', 'Kodni aytdi', 'Xato shu yerda', 'Kodni aytish pulni berish bilan bir xil.'),
    move('bank', 'scam', 'money', "5 mln so'm", 'Pul ketdi', "Bank uchun hammasi to'g'ri: kod to'g'ri kiritildi.", { d: { bank: { 'Vali kartasi': -5 * M }, scam: { "O'g'irlagani": 5 * M } }, more: "Shuning uchun bunday pulni qaytarish juda qiyin." }),
    think('vali', 'Uchta oddiy qoida', "Esda tuting va yaqinlaringizga ham ayting.", ["Kod, PIN va CVVni hech kimga aytmang", "Go'shakni qo'yib, bankka o'zingiz qo'ng'iroq qiling", 'Shubha bo\'lsa, kartani ilovada bloklang'], { more: "Bank raqamini kartaning orqasidan yoki rasmiy ilovadan oling, qo'ng'iroq qilgan odamdan emas. «Oyiga 30% kafolatli daromad» ham firibgarlik: bu moliyaviy piramida." }),
    ask("Bank xodimi SMS-kodni so'radi. Nima qilasiz?", ['Aytaman, u bankdan', "Aytmayman va bankka o'zim qo'ng'iroq qilaman"], 1, "Haqiqiy bank xodimi kodni hech qachon so'ramaydi."),
  ],
  sum: ["Bank kod, PIN va CVVni hech qachon so'ramaydi.", "Shoshiltirish firibgarning asosiy quroli.", "Shubha bo'lsa: to'xtang, bankka o'zingiz qo'ng'iroq qiling."],
};

// ---------------------------------------------------------------- 11
const swift = {
  id: 'swift', part: P4, title: 'Chet elga pul yuborish', lesson: 'm4-l2', cur: '€',
  intro: "Toshkentdan Berlinga 10 000 evro. SWIFT pulni tashiydimi?",
  nodes: [
    node('snd', 'factory', 'Kompaniya', 'Toshkent', [-9, 3], C.cyan),
    node('uz', 'bank', "O'zbek bank", 'Toshkent', [-5.5, -3], C.blue, { 'Kompaniya hisobi': 25000 }),
    node('net', 'dish', 'SWIFT', 'xabarlar tarmog\'i', [0, 3.5], C.gold),
    node('corr', 'bank', 'Vositachi bank', 'Frankfurt', [2, -3.5], C.green, { "O'zbek bank puli": 2 * M, 'Berlin banki puli': 5 * M }),
    node('de', 'bank', 'Berlin banki', '', [8, -2], C.violet, { 'Hamkor hisobi': 1000 }),
    node('rcv', 'shop', 'Hamkor', 'Berlin', [8.5, 4], C.violet),
  ],
  steps: [
    move('snd', 'uz', 'msg', 'Hamkorga €10 000', 'Topshiriq', "Hamkorning hisob raqami va bank kodi ko'rsatiladi.", {
      term: ['IBAN va BIC', "IBAN: xalqaro hisob raqami. BIC (SWIFT-kod): bankning xalqaro kodi."],
      tech: { beneficiary: 'Partner GmbH', iban: 'DE89 3704 0044 0532 0130 00', bic: 'COBADEFFXXX', amount: '10000.00 EUR' } }),
    think('uz', 'Bank tekshiradi', "Ko'pincha eng ko'p vaqt shunga ketadi.", ['Pul manbai qonuniy', "Hamkor taqiqlar ro'yxatida yo'q", 'Shartnoma bor'], {
      d: { uz: { 'Kompaniya hisobi': -10030 } }, more: "Shundan keyin hisobdan 10 000 evro va 30 evro komissiya yechiladi.", term: ['AML', "Jinoiy yo'l bilan topilgan pulni aniqlash va to'xtatish qoidalari."] }),
    flow([mv('uz', 'net', 'msg', "€10 000 o'tkazing"), mv('net', 'corr', 'msg', "€10 000 o'tkazing")], 'SWIFT xabar yetkazadi', 'SWIFT pul tashimaydi. U banklar uchun pochta.', {
      term: ['SWIFT', "Dunyo banklari bir-biriga himoyalangan xabar yuboradigan tarmoq. Pulni o'zi ko'chirmaydi."],
      tech: ':20:REF2026121801\n:32A:261218EUR10000,00\n:59:/DE89370400440532013000\n PARTNER GMBH\n:71A:SHA' }),
    look('corr', "Pul shu yerda ko'chadi", 'Ikkala bankning ham bu yerda evro hisobi bor.', {
      d: { corr: { "O'zbek bank puli": -10000, 'Berlin banki puli': 9985 } }, more: "Frankfurt banki o'z daftarida ikki yozuvni o'zgartirdi va xizmati uchun 15 evro olib qoldi. Birinchi bekatdagi oylik bilan bir xil usul!",
      term: ['Nostro va vostro', "Bir bankning boshqa bankdagi hisobi. Egasi uchun nostro («bizniki»), yuritayotgan bank uchun vostro («sizniki»)."] }),
    move('corr', 'de', 'msg', '€9 985 sizga', 'Berlin bankiga xabar', 'Hisobingizga pul tushdi, egasiga bering.'),
    move('de', 'rcv', 'money', '€9 980', 'Hamkor pulini oldi', "Odatda 1–3 ish kuni ketadi.", { d: { de: { 'Hamkor hisobi': 9980 } }, more: 'Berlin banki ham 5 evro oldi.' }),
    split('€10 030 ning taqsimoti', "Yo'ldagi har bir bank haq oldi.", 10030, [['Hamkor', 9980, H.violet], ["O'zbek bank", 30, H.blue], ['Vositachi bank', 15, H.green], ['Berlin banki', 5, H.gold]], { more: "Xarajatni kim to'lashi oldindan kelishiladi: hammasini yuboruvchi (OUR), bo'lishib (SHA) yoki oluvchi (BEN)." }),
    ask('SWIFT nima qiladi?', ['Pulni samolyotda tashiydi', 'Banklar orasida xabar yetkazadi', 'Valyuta almashtiradi'], 1, "Pul esa vositachi bankdagi hisoblarda ko'chadi."),
  ],
  sum: ['SWIFT xabar yuboradi, pul emas.', "Pul vositachi bankdagi yozuvlarda ko'chadi.", "Har bir bank haq oladi, shuning uchun qimmat va sekin."],
};

// ---------------------------------------------------------------- 12
const foyda = {
  id: 'foyda', part: P4, title: 'Bankning bir yili', lesson: 'm1-l2', cur: "mlrd so'm",
  intro: "Katta bank bir yilda qancha oladi, qancha sarflaydi?",
  nodes: [
    node('biz', 'factory', 'Kredit oluvchilar', '', [-8, 3.5], C.orange),
    node('ppl', 'people', 'Mijozlar', '', [-8, -3.5], C.cyan),
    node('bank', 'bank', 'Bank', '', [0, 0], C.blue, { 'Kassasida': 0 }),
    node('shops', 'shop', "Do'konlar", '', [8, 3.5], C.lime),
    node('own', 'people', 'Aksiyadorlar', 'bank egalari', [8, -3.5], C.pink, { 'Dividend': 0 }),
  ],
  steps: [
    move('biz', 'bank', 'money', '550 mlrd', 'Kredit foizlari', 'Daromadning yarmidan ko\'pi shu yerdan.', { d: { bank: { 'Kassasida': 550 } } }),
    move('ppl', 'bank', 'money', '290 mlrd', 'Komissiya va valyuta', "O'tkazma, SMS, hisob yuritish, dollar almashtirish.", { d: { bank: { 'Kassasida': 290 } }, more: "200 mlrd komissiya va 90 mlrd valyuta farqi. Bank dollarni arzonroq olib, qimmatroq sotadi.", term: ['Spred', 'Sotib olish va sotish narxi orasidagi farq. Valyuta ayirboshlashda bankning daromadi.'] }),
    move('shops', 'bank', 'money', '120 mlrd', "Karta to'lovlari", "Do'konlar har bir to'lovdan foiz beradi.", { d: { bank: { 'Kassasida': 120 } } }),
    split('Bir yillik daromad', "Yana 40 mlrd boshqa manbalardan. Jami 1 000 mlrd.", 1000, [['Kredit foizlari', 550, H.orange], ['Komissiyalar', 200, H.cyan], ['Kartalar', 120, '#7fae2e'], ['Valyuta', 90, H.gold], ['Boshqa', 40, H.grey]], { d: { bank: { 'Kassasida': 40 } } }),
    split('Bir yillik xarajat', "Foyda atigi 220 mlrd. Eng katta xarajat omonat foizi.", 1000, [['Omonatchilarga foiz', 400, H.cyan], ['Xodimlar va IT', 220, H.grey], ['Qaytmaydigan kreditlar', 100, H.red], ['Soliq', 60, H.orange], ['Sof foyda', 220, H.green]], {
      d: { bank: { 'Kassasida': -780 } }, more: "Ba'zi kreditlar qaytmaydi. Bank buning uchun oldindan pul ajratib qo'yadi." }),
    move('bank', 'own', 'money', '88 mlrd', 'Egalariga dividend', "Foydaning 40 foizi. Qolgani bankda qoldi.", { d: { bank: { 'Kassasida': -88 }, own: { 'Dividend': 88 } } }),
    look('bank', 'Qolgani himoya uchun', "Qolgan 132 mlrd qiyin kunlar uchun yostiq.", { more: "Markaziy bank har bir bankdan yetarli kapital talab qiladi. Kapital kam bo'lsa, dividend to'lashni cheklashi mumkin.", term: ['Kapital', "Bank egalarining o'z puli va to'plangan foyda. Zararni birinchi bo'lib shu qoplaydi."] }),
    ask('Bankning eng katta xarajati nima edi?', ['Bankomatlar', 'Omonatchilarga foiz', 'Soliq'], 1, "Omonat bankning «xom ashyosi», u uchun haq to'laydi."),
  ],
  sum: ['Asosiy daromad kredit foizidan.', 'Eng katta xarajat omonat foizi.', 'Foydaning bir qismi himoya uchun bankda qoladi.'],
};

// ---------------------------------------------------------------- 13
const aksiya = {
  id: 'aksiya', part: P4, title: 'Aksiya nima?', lesson: 'm7-l5',
  intro: "Non zavodining kichik bir qismini sotib olamiz. Bu investitsiya maslahati emas.",
  nodes: [
    node('inv', 'user', 'Investor', 'siz', [-8.5, 2.5], C.cyan, { 'Puli': 10 * M, 'Aksiyasi': '0 dona' }),
    node('brk', 'server', 'Broker', 'vositachi', [-3.5, -3], C.pink, { 'Investor puli': 0 }),
    node('exc', 'exchange', 'Birja', 'aksiyalar bozori', [2, 2.5], C.green),
    node('dep', 'db', 'Depozitariy', 'kim egaligini yozadi', [3, -5], C.gold, { 'Investorda': '0 dona' }),
    node('co', 'factory', 'Non zavodi', 'aksiya chiqaradi', [9, -1], C.orange, { 'Yig\'gan puli': 0 }),
  ],
  steps: [
    look('co', 'Zavodga pul kerak', "Qarz olmaydi, o'zining bir ulushini sotadi.", { more: "Kredit olsa, har oy foiz to'lashi kerak. Aksiya sotsa, foiz yo'q, lekin foydani yangi egalari bilan bo'lishadi.", term: ['Aksiya', "Kompaniyaning kichik ulushi. Uni olgan odam kompaniyaning qisman egasi bo'ladi."] }),
    move('inv', 'brk', 'money', "10 mln so'm", 'Brokerga pul', "Birjada to'g'ridan-to'g'ri emas, broker orqali olinadi.", { d: { inv: { 'Puli': -10 * M }, brk: { 'Investor puli': 10 * M } }, term: ['Broker', "Litsenziyali vositachi: buyurtmangizni birjaga yuboradi va komissiya oladi."] }),
    move('brk', 'exc', 'msg', '100 dona, 100 000 dan', 'Buyurtma birjaga', "Oluvchi va sotuvchi narxi mos kelsa, savdo bo'ladi.", { more: "Oluvchi ko'p bo'lsa narx oshadi, sotuvchi ko'p bo'lsa tushadi.", term: ['IPO', "Kompaniya aksiyalarining birinchi marta hammaga sotilishi."], tech: { side: 'BUY', ticker: 'TNON', quantity: 100, price: 100000, type: 'LIMIT' } }),
    flow([mv('brk', 'exc', 'money', '10 mln'), mv('exc', 'co', 'money', '10 mln')], 'Pul zavodga boradi', 'Zavod bu pulga yangi sex quradi.', { d: { brk: { 'Investor puli': -10 * M }, co: { 'Yig\'gan puli': 10 * M } }, more: "Keyinchalik aksiyani boshqa investorga sotsangiz, pul zavodga emas, sizga tushadi." }),
    move('exc', 'dep', 'msg', '100 dona investorga', 'Egalik yozildi', "Aksiya qog'oz emas, reyestrdagi yozuv.", { set: { dep: { 'Investorda': '100 dona' }, inv: { 'Aksiyasi': '100 dona' } }, term: ['Depozitariy', "Qaysi aksiya kimniki ekanini yozib boradigan tashkilot."] }),
    split("Bir yildan keyin: 1 mlrd so'm foyda", 'Avval imtiyozli, keyin oddiy aksiyalar egalari oladi.', 1000, [['Zavodda qoldi', 500, H.orange, 'rivojlanish uchun'], ['Imtiyozli aksiyalar', 150, H.violet, 'oldindan belgilangan'], ['Oddiy aksiyalar', 350, H.green, 'har biriga 35 000']], {
      unit: "mln so'm", more: "Hisob 10 000 ta oddiy aksiya uchun. Haqiqatda dividend kamroq bo'lishi yoki umuman bo'lmasligi mumkin.",
      term: ['Oddiy va imtiyozli aksiya', "Oddiy: ovoz huquqi bor, dividendi o'zgaradi. Imtiyozli: odatda ovozsiz, dividendi belgilangan va birinchi to'lanadi."] }),
    flow([mv('co', 'brk', 'money', "3,5 mln so'm"), mv('brk', 'inv', 'money', "3,5 mln so'm")], 'Dividend keldi', "100 dona × 35 000 so'm.", { d: { inv: { 'Puli': 3500000 }, co: { 'Yig\'gan puli': -3500000 } }, more: "Dividenddan soliq ham ushlanadi, soddalik uchun ko'rsatmadik." }),
    look('inv', 'Xavfi ham bor', "Zavod yomon ishlasa, aksiya arzonlaydi, dividend bo'lmaydi.", { term: ['Diversifikatsiya', "Pulni bitta kompaniyaga emas, bir nechtasiga bo'lib qo'yish. Bittasi yutqazsa, hammasi yo'qolmaydi."] }),
    ask("Aksiya olgan odam kim bo'ladi?", ['Kompaniyaga qarz bergan odam', 'Kompaniyaning qisman egasi', 'Kompaniya xodimi'], 1, "Qarz bu obligatsiya yoki kredit. Aksiya esa egalik."),
  ],
  sum: ["Aksiya kompaniyaning ulushi.", 'Uni broker orqali birjadan olinadi.', "Daromad kafolatlanmagan: narxi tushishi ham mumkin."],
};

// ---------------------------------------------------------------- 14–15
const backNodes = [
  node('mob', 'user', 'Mobil ilova', 'mijoz', [-10, 2], C.cyan),
  node('gw', 'server', 'API Gateway', 'eshik qorovuli', [-5.2, 3.5], C.pink),
  node('svc', 'server', "O'tkazma servisi", 'asosiy mantiq', [0, 0.5], C.green),
  node('redis', 'safe', 'Redis', "so'rov kalitlari", [-4.5, -4], C.red, { 'Kalit': "yo'q" }),
  node('pg', 'db', 'PostgreSQL', "asosiy baza", [1, -5.5], C.blue, { 'Holat': "yo'q" }),
  node('hub', 'hub', 'Protsessing', 'tashqi tizim', [6, 4], C.gold),
  node('mq', 'queue', 'Kafka', 'hodisalar navbati', [6, -4], C.orange),
  node('ntf', 'server', 'Xabarnoma servisi', 'push va SMS', [10.5, -0.5], C.violet),
];
const backend = {
  id: 'backend', part: P5, title: "To'lov server ichida", lesson: 'm6-l4',
  intro: "Bitta «Yuborish» tugmasi ortida serverlar nima qiladi?",
  nodes: backNodes,
  steps: [
    move('mob', 'gw', 'msg', 'POST /v1/transfers', "So'rov keldi", "Har bir so'rovning o'z kaliti bor.", { tech: { method: 'POST', url: '/v1/transfers', headers: { Authorization: 'Bearer eyJhbGciOi…', 'Idempotency-Key': 'c1a7-…-9e2' }, body: { from_card_token: 'tok_8f21', to_pan: '8600****3456', amount: 150000 } } }),
    think('gw', 'Eshikda tekshiruv', "Yomon so'rov ichkariga kirmaydi.", ['Foydalanuvchi tanildi (JWT)', "So'rovlar soni limitda", "Ma'lumot to'g'ri formatda"], { term: ['API Gateway', "Barcha so'rovlar kiradigan yagona eshik: kimligini va limitni tekshiradi, keyin kerakli servisga uzatadi."] }),
    flow([mv('gw', 'svc', 'msg', 'user_id=42'), mv('svc', 'redis', 'msg', 'Kalit yangimi?')], 'Kalit tekshiriladi', "Servis kalitni tekshiradi va yozib qo'yadi.", { set: { redis: { 'Kalit': 'c1a7, jarayonda' } }, term: ['Idempotency-Key', "So'rovning takrorlanmas kaliti. Bir xil kalitli so'rov qayta kelsa, amal ikkinchi marta bajarilmaydi."], tech: 'SET idem:c1a7 "processing" NX EX 86400' }),
    move('svc', 'pg', 'msg', 'PENDING', "Oldin yozib qo'yamiz", "Server shu yerda o'chsa ham, iz qoladi.", { set: { pg: { 'Holat': 'PENDING' } }, tech: "INSERT INTO transfers (id, user_id, amount, status, idem_key)\nVALUES ('tr_901', 42, 150000, 'PENDING', 'c1a7…');" }),
    flow([mv('svc', 'hub', 'msg', "Pulni o'tkazing"), mv('hub', 'svc', 'msg', 'Kod 00')], 'Tashqi tizimga chiqish', "Javob kelmasa, natija «yo'q» emas, «noma'lum».", { more: "Kutish vaqtini doim cheklang (timeout). Vaqt tugasa, qayta yechmang: avval protsessingdan holatni so'rang." }),
    move('svc', 'pg', 'msg', 'SUCCESS', 'Hammasi bitta yozuvda', "Holat, daftar va hodisa birga saqlanadi.", { set: { pg: { 'Holat': 'SUCCESS' }, redis: { 'Kalit': 'c1a7, javob saqlandi' } }, term: ['Outbox', "Hodisani asosiy yozuv bilan bitta tranzaksiyada bazaga saqlash. Keyin alohida jarayon uni navbatga chiqaradi va xabar yo'qolmaydi."],
      tech: "BEGIN;\nUPDATE transfers SET status = 'SUCCESS' WHERE id = 'tr_901';\nINSERT INTO ledger_entries (account, debit, credit) VALUES\n  ('user:42', 150750, 0),\n  ('clearing:proc', 0, 150000),\n  ('revenue:fee', 0, 750);\nINSERT INTO outbox (topic, payload) VALUES ('transfer.completed', '{…}');\nCOMMIT;" }),
    flow([mv('svc', 'gw', 'msg', '201 Created'), mv('gw', 'mob', 'msg', '201 Created')], 'Mijozga javob', 'Ilova «Bajarildi» deb chiqaradi.', { tech: { status: 201, body: { id: 'tr_901', status: 'SUCCESS', amount: 150000, fee: 750 } } }),
    flow([mv('pg', 'mq', 'msg', 'transfer.completed'), mv('mq', 'ntf', 'msg', 'transfer.completed'), mv('ntf', 'mob', 'msg', 'Push: −150 750')], 'Qolgani navbat orqali', "SMS kechiksa ham, to'lov to'xtamaydi.", { more: "Keshbek va statistika servislari ham shu hodisani o'qishi mumkin. O'tkazma servisi ular haqida bilmaydi.", term: ['Kafka', "Hodisalar navbati: bir servis yozadi, boshqalar o'z vaqtida o'qiydi."] }),
    ask("Protsessing javob bermadi. Bu nimani anglatadi?", ["Pul o'tmadi", "Noma'lum, holatni so'rash kerak", "Pul o'tdi"], 1, "Javob yo'lda yo'qolgan bo'lishi mumkin. Shuning uchun avval holat aniqlanadi."),
  ],
  sum: ["Tashqi chaqiruvdan oldin bazaga yozing.", "Holat, daftar va hodisa bitta tranzaksiyada.", "Sekin ishlarni navbatga bering."],
};
const retry = {
  id: 'backend-retry', part: P5, title: 'Internet uzilib qolsa', lesson: 'm6-l2',
  intro: "Javob yo'lda yo'qoldi, ilova qayta yubordi. Pul ikki marta yechiladimi?",
  nodes: [...backNodes.slice(0, 3), { ...backNodes[3], at: [-3, -4] }, node('pg', 'db', 'Baza', '', [4, -3.5], C.blue, { 'Mijoz puli': M })],
  steps: [
    flow([mv('mob', 'gw', 'msg', 'Kalit c1a7'), mv('gw', 'svc', 'msg', 'Kalit c1a7')], 'Birinchi urinish', "So'rov o'z kaliti bilan keldi."),
    flow([mv('svc', 'pg', 'msg', '−150 750'), mv('svc', 'redis', 'msg', 'Javobni saqlang')], 'Server ishni bajardi', 'Pul yechildi va javob kalit ostida saqlandi.', { d: { pg: { 'Mijoz puli': -150750 } }, set: { redis: { 'Kalit': 'c1a7, bajarildi' } } }),
    flow([mv('svc', 'gw', 'msg', 'Bajarildi'), mv('gw', 'mob', 'no', 'Aloqa uzildi')], "Javob yetib bormadi", "Pul o'tdi, lekin mijoz buni bilmaydi."),
    flow([mv('mob', 'gw', 'msg', 'Kalit c1a7, yana'), mv('gw', 'svc', 'msg', 'Kalit c1a7, yana')], 'Ilova qayta yuboradi', "Muhimi: kalit o'sha-o'sha."),
    flow([mv('svc', 'redis', 'msg', 'c1a7 bormi?'), mv('redis', 'svc', 'msg', 'Ha, bajarilgan')], 'Kalit topildi', "Server pulni ikkinchi marta yechmaydi."),
    flow([mv('svc', 'gw', 'msg', "O'sha javob"), mv('gw', 'mob', 'msg', "O'sha javob")], "O'sha javob qaytdi", 'Pul bir marta yechildi, mijoz natijani bildi.', { more: "Kalit bo'lmaganida server buni yangi to'lov deb o'ylardi va 150 750 so'm yana yechilardi.", term: ['Idempotentlik', "Amalni necha marta takrorlamang, natija bir marta bajarilgandek bo'lishi."] }),
    ask("Kalitsiz qayta yuborilsa nima bo'lardi?", ['Pul ikki marta yechilardi', "Hech narsa bo'lmasdi"], 0, "Server ikkinchi so'rovni yangi to'lov deb qabul qilardi."),
  ],
  sum: ["Javob kelmasligi to'lov o'tmadi degani emas.", "Qayta urinishda kalit o'zgarmaydi.", 'Server bir kalit uchun bir marta pul yechadi.'],
};

export const CHAPTERS = [pul, bank, sameBank, kimlar, p2p, declined, pos, ecom, atm, scam, swift, foyda, aksiya, backend, retry];
// to'liq tushuntirish: izoh.js dagi matn + qadamning o'z `more` xatboshisi
CHAPTERS.forEach((c) => c.steps.forEach((s) => { if (s.t !== 'ask') s.izoh = [IZOH[c.id]?.[s.h], s.more].filter(Boolean); }));
export const PARTS = [P1, P2, P3, P4, P5];
export const chapterById = (id) => CHAPTERS.find((c) => c.id === id);

/** upto-qadam tugagandagi balanslar (−1 — boshlang'ich holat) */
export function balancesAt(ch, upto) {
  const b = Object.fromEntries(ch.nodes.map((n) => [n.id, { ...(n.bal || {}) }]));
  for (let i = 0; i <= upto; i++) {
    const s = ch.steps[i];
    for (const [id, o] of Object.entries(s.d || {})) for (const [k, v] of Object.entries(o)) b[id][k] = Math.round((b[id][k] + v) * 100) / 100;
    for (const [id, o] of Object.entries(s.set || {})) Object.assign(b[id], o);
  }
  return b;
}

/** Lug'at: barcha atamalar, birinchi uchragan bekati bilan */
export function glossary() {
  const m = new Map();
  for (const c of CHAPTERS) for (const s of c.steps) if (s.term && !m.has(s.term[0])) m.set(s.term[0], { term: s.term[0], def: s.term[1], ch: c, step: c.steps.indexOf(s) });
  return [...m.values()].sort((a, b) => a.term.localeCompare(b.term, 'uz'));
}
