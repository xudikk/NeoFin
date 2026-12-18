// "PULNING YO'LI" KAMPANIYASI — o'yinning boblari.
//
// Har bir bob — "beat"lar ketma-ketligi. Beat turlari:
//   (oddiy qadam)  { from, to?, type, label, title, text, payload, bal, card, who }
//                  to bor — paketni from dan olib to ga yetkazish; to yo'q — binoga borib suhbat/jarayonni ko'rish
//   { t: 'flow',  title, text, moves:[{from,to,label,type}], bal, card }  — 3D pul oqimi (kamera tepadan ko'rsatadi)
//   { t: 'split', title, text, parts:[{who, amount, color, why}] }        — "Kim qancha oldi?" diagrammasi
//   { t: 'quiz',  q, opts, a, why }                                        — savol
// card: ['Atama', 'izoh'] — o'yinchi "Bilim kitobi"ga yig'adigan karta.
// bal: { nodeId: { 'balans nomi': yangi qiymat } } — beat tugaganda qo'llanadi (delta emas!).
// Bob ssenariyga tayanishi mumkin (scenario + before/after) yoki o'z tugunlari bilan (nodes + beats).
import { SCENARIOS } from '../scene/scenarios.js';

const C = { blue: 0x3b82f6, green: 0x2ee6a6, gold: 0xfbbf24, violet: 0xa78bfa, red: 0xf43f5e, cyan: 0x22d3ee, orange: 0xfb923c, pink: 0xf472b6, lime: 0x84cc16 };
const q = (qq, opts, a, why) => ({ t: 'quiz', q: qq, opts, a, why });

// ===========================================================================
// 1-bob. Pul qayerdan paydo bo'ladi?
// ===========================================================================
const ch1 = {
  id: 'c1', part: 'I. Pul asoslari', title: 'Pul qayerdan paydo bo\'ladi?', icon: '🪙', lesson: 'm1-l1',
  brief: 'Pul qayerdan keladi? Kim uni chiqaradi va u qanday qilib sizning hamyoningizga, keyin do\'konga va yana bankka qaytadi? Bu bobda pulning <b>to\'liq aylanish yo\'lini</b> o\'z ko\'zingiz bilan ko\'rasiz.',
  fraud: 0, timeLimit: 0, quizEvery: 0,
  nodes: [
    { id: 'cb', kind: 'central', label: 'Markaziy bank', sub: 'pul chiqaradi', pos: [0, -10], color: C.gold, balances: { 'Muomaladagi naqd pul': 0 } },
    { id: 'bankA', kind: 'bank', label: 'Bank A', sub: 'tijorat banki', pos: [-10, -1], color: C.blue, balances: { 'Kassadagi naqd': 0, 'Korr. hisob (MB da)': 500000000 } },
    { id: 'bankB', kind: 'bank', label: 'Bank B', sub: 'tijorat banki', pos: [10, -1], color: C.violet, balances: { 'Kassadagi naqd': 0, 'Korr. hisob (MB da)': 400000000 } },
    { id: 'zavod', kind: 'shop', label: 'Non zavodi', sub: 'ish beruvchi', pos: [-15, 9], color: C.orange, balances: { 'Hisob raqami (Bank A)': 50000000 } },
    { id: 'ali', kind: 'user', label: 'Ali', sub: 'zavod ishchisi', pos: [-4, 10], color: C.cyan, balances: { 'Karta (Bank A)': 0, 'Hamyondagi naqd': 0 } },
    { id: 'atm', kind: 'atm', label: 'Bankomat', sub: 'Bank A ga tegishli', pos: [4, 4], color: C.blue },
    { id: 'bozor', kind: 'shop', label: 'Bozor do\'koni', sub: 'hisobi Bank B da', pos: [14, 10], color: C.lime, balances: { 'Kassa (naqd)': 0 } },
  ],
  beats: [
    { from: 'cb', who: 'Markaziy bank raisi', title: 'Pul nima?',
      text: 'Xush kelibsiz, kuryer! Qadimda odamlar bug\'doyni qo\'yga almashtirgan. Lekin qo\'y egasiga bug\'doy kerak bo\'lmasa-chi? Shunda <b>pul</b> paydo bo\'ldi — hamma qabul qiladigan ayirboshlash vositasi.<br><br>Bugungi so\'m tilla bilan ta\'minlanmagan. U qiymatga ega, chunki <b>davlat va butun jamiyat unga ishonadi</b>.',
      card: ['Fiat pul', 'Qiymati tilla bilan emas, davlat va jamiyat ishonchi bilan ta\'minlangan pul. So\'m, dollar, evro — hammasi fiat pul.'] },
    { from: 'cb', who: 'Markaziy bank raisi', title: 'Pulni kim chiqaradi?',
      text: 'Naqd so\'mni faqat <b>Markaziy bank</b> chiqaradi. Lekin biz pulni odamlarga to\'g\'ridan-to\'g\'ri bermaymiz — avval <b>tijorat banklariga</b> beramiz. Banklar buning uchun Markaziy bankdagi o\'z hisoblaridan pul to\'laydi.',
      card: ['Markaziy bank', '"Banklarning banki": pul chiqaradi, asosiy stavkani belgilaydi, banklarga litsenziya beradi va ularni nazorat qiladi, banklararo hisob-kitobni yuritadi.'] },
    { t: 'flow', title: '🚚 Naqd pul banklarga tarqaladi',
      text: 'Bank A 100 mln, Bank B 80 mln so\'m naqd pul oldi. Ular buning uchun Markaziy bankdagi <b>korrespondent hisoblari</b>dan to\'lashdi — ya\'ni bankning bir turdagi puli boshqa turdagisiga almashdi.',
      moves: [{ from: 'cb', to: 'bankA', label: '💵 100 mln naqd', type: 'money' }, { from: 'cb', to: 'bankB', label: '💵 80 mln naqd', type: 'money' }],
      bal: { cb: { 'Muomaladagi naqd pul': 180000000 }, bankA: { 'Kassadagi naqd': 100000000, 'Korr. hisob (MB da)': 400000000 }, bankB: { 'Kassadagi naqd': 80000000, 'Korr. hisob (MB da)': 320000000 } },
      card: ['Korrespondent hisob', 'Har bir tijorat bankining Markaziy bankdagi hisobi. Banklar bir-biriga va Markaziy bankka shu hisob orqali to\'laydi.'] },
    { from: 'zavod', who: 'Zavod buxgalteri', title: 'Oylik kuni!',
      text: 'Bugun ishchilarga oylik beramiz. Lekin biz qop-qop naqd pul tashimaymiz! Bankka <b>to\'lov topshirig\'i</b> yuboramiz: "Hisobimizdan Alining kartasiga 5 000 000 so\'m o\'tkazing". Shu reyestrni Bank A ga olib boring.',
      card: ['To\'lov topshirig\'i', 'Mijozning bankka yozma buyrug\'i: "hisobimdan falon summani falon hisobga o\'tkazing". Korxonalar to\'lovlarining asosiy usuli.'] },
    { from: 'zavod', to: 'bankA', type: 'req', label: 'Ish haqi reyestri: Ali — 5 000 000', title: 'Ish haqi reyestri',
      text: 'Zavodning hisobi ham, Alining kartasi ham Bank A da. Demak pul bank binosidan chiqmaydi — faqat ikki yozuv o\'zgaradi.',
      payload: { document: 'Ish haqi reyestri №12', payer: 'Non zavodi, 20208000…', rows: [{ card: '8600 49** **** 1122', name: 'Ali A.', amount: 5000000 }] },
      bal: { zavod: { 'Hisob raqami (Bank A)': 45000000 } } },
    { from: 'bankA', to: 'ali', type: 'res', label: 'SMS: +5 000 000 so\'m', title: 'Aliga oylik tushdi', bal: { ali: { 'Karta (Bank A)': 5000000 } },
      text: 'Bank A ning daftarida: zavod hisobi −5 mln, Ali kartasi +5 mln. Hammasi soniyalarda.' },
    q('Ali oylik olganda Bank A dan naqd pul chiqdimi?', ['Ha, 5 mln naqd pul kartaga "solindi"', 'Yo\'q, faqat bankning daftaridagi ikki yozuv o\'zgardi', 'Markaziy bankdan naqd keltirildi'], 1, 'Naqdsiz pul — bu bank daftaridagi yozuv. O\'tkazma — bir yozuvni kamaytirib, boshqasini oshirish.'),
    { from: 'ali', who: 'Ali', title: 'Bozorga naqd kerak',
      text: 'Bozordagi do\'kon faqat naqd oladi. Bankomatdan 1 000 000 so\'m yechib olay. Menga yordam bering — kartamni bankomatga olib boring.',
      card: ['Bankomat', 'Bankning ko\'chadagi "kassasi". Undan naqd chiqqanda bankning kassadagi naqd puli kamayadi, sizning kartangiz balansi ham kamayadi.'] },
    { from: 'ali', to: 'atm', type: 'req', label: '💳 Karta + PIN: 1 000 000', title: 'Bankomatga so\'rov' },
    { from: 'atm', to: 'ali', type: 'money', label: '💵 1 000 000 naqd', title: 'Naqd pul chiqdi',
      bal: { ali: { 'Karta (Bank A)': 4000000, 'Hamyondagi naqd': 1000000 }, bankA: { 'Kassadagi naqd': 99000000 } },
      text: 'Endi pul yana "qog\'oz" ko\'rinishiga qaytdi. Kartadagi yozuv kamaydi, Alining hamyoni to\'ldi.' },
    { from: 'ali', to: 'bozor', type: 'money', label: '💵 300 000: non, go\'sht', title: 'Bozorda xarid', bal: { ali: { 'Hamyondagi naqd': 700000 }, bozor: { 'Kassa (naqd)': 300000 } },
      text: 'Naqd pul qo\'ldan-qo\'lga o\'tdi. Hech qanday bank ishtirok etmadi — shuning uchun naqd pulni kuzatish qiyin.' },
    { t: 'flow', title: '🌙 Kechqurun: inkassatsiya',
      text: 'Do\'kon kun bo\'yi yig\'ilgan naqdni o\'z bankiga — Bank B ga topshiradi (inkassatsiya mashinasi olib ketadi). Naqd pul yana bank kassasiga va do\'kon hisobiga yozuv bo\'lib qaytdi.',
      moves: [{ from: 'bozor', to: 'bankB', label: '💵 300 000 inkassatsiya', type: 'money' }],
      bal: { bozor: { 'Kassa (naqd)': 0 }, bankB: { 'Kassadagi naqd': 80300000 } },
      card: ['Inkassatsiya', 'Do\'konlar va bankomatlardagi naqd pulni bankka xavfsiz tashish xizmati.'] },
    { t: 'flow', title: '🏛 Ortiqcha naqd Markaziy bankka qaytadi',
      text: 'Bank B ga shuncha naqd kerak emas — saqlash va qo\'riqlash qimmat. U 30 mln ni Markaziy bankka qaytaradi va korr. hisobi oshadi. <b>Pulning aylanishi yopildi:</b> Markaziy bank → bank → ish beruvchi → ishchi → do\'kon → bank → Markaziy bank.',
      moves: [{ from: 'bankB', to: 'cb', label: '💵 30 mln qaytarildi', type: 'money' }],
      bal: { bankB: { 'Kassadagi naqd': 50300000, 'Korr. hisob (MB da)': 350000000 }, cb: { 'Muomaladagi naqd pul': 150000000 } } },
    { from: 'cb', who: 'Markaziy bank raisi', title: 'Nega ko\'proq pul chiqarib, hammani boy qilmaymiz?',
      text: 'Agar pul ko\'paysa-yu, non, uy va mashinalar ko\'paymasa — hamma narsa qimmatlashadi. Bu <b>inflyatsiya</b>. Shuning uchun Markaziy bank pul miqdorini va <b>asosiy stavkani</b> ehtiyotkorlik bilan boshqaradi.',
      card: ['Inflyatsiya', 'Narxlarning umumiy o\'sishi = pulning xarid qobiliyati pasayishi. 10% inflyatsiyada 100 000 so\'m bir yildan keyin bugungi 91 000 so\'mlik narsa sotib oladi.'] },
    { from: 'cb', who: 'Markaziy bank raisi', title: 'Asosiy stavka',
      text: 'Asosiy stavka — banklar uchun "pulning narxi". Uni oshirsak, kreditlar qimmatlashadi, odamlar kamroq qarz olib, ko\'proq jamg\'aradi — inflyatsiya sekinlashadi. Pasaytirsak — aksincha, iqtisodiyot tezlashadi.',
      card: ['Asosiy stavka', 'Markaziy bank belgilaydigan foiz. Undan kredit va depozit foizlari "hisoblanadi".'] },
    q('Naqd so\'mni kim chiqaradi?', ['Har bir tijorat banki', 'Faqat Markaziy bank', 'Moliya vazirligi va banklar birga', 'Bankomatlar'], 1, 'Naqd pul emissiyasi — faqat Markaziy bankning huquqi.'),
    q('Markaziy bank juda ko\'p pul chiqarsa nima bo\'ladi?', ['Hamma boyib ketadi', 'Narxlar oshadi — inflyatsiya', 'Hech narsa', 'Banklar yopiladi'], 1, 'Tovarlar ko\'paymasdan pul ko\'paysa, har bir so\'mning qiymati tushadi.'),
    { t: 'split', title: 'Alining 5 000 000 so\'m oyligi hozir qayerda?', text: 'Bitta oylik bir kunda uch xil ko\'rinishga ega bo\'ldi:',
      parts: [{ who: 'Kartada (Bank A yozuvi)', amount: 4000000, color: '#3b82f6', why: 'Naqdsiz pul — bankning Aliga qarzi' }, { who: 'Hamyonda (naqd)', amount: 700000, color: '#2ee6a6', why: 'Markaziy bank chiqargan qog\'oz pul' }, { who: 'Bozor do\'koniga o\'tdi', amount: 300000, color: '#fb923c', why: 'Endi Bank B dagi do\'kon hisobida' }] },
  ],
};

// ===========================================================================
// 2-bob. Bank qanday pul topadi?
// ===========================================================================
const ch2 = {
  id: 'c2', part: 'I. Pul asoslari', title: 'Bank qanday pul topadi?', icon: '🏦', lesson: 'm1-l2',
  brief: 'Bank sizning pulingizni saqlab, ustiga foiz ham to\'laydi. Unda bank o\'zi qayerdan pul topadi? Bu bobda omonatchi, bank va tadbirkor o\'rtasida pulni tashib, <b>bankning foydasi qayerdan kelishini</b> ko\'rasiz.',
  fraud: 0, timeLimit: 0, quizEvery: 0,
  nodes: [
    { id: 'ali', kind: 'user', label: 'Ali', sub: 'omonatchi', pos: [-13, 6], color: C.cyan, balances: { 'Hamyon': 10000000, 'Depozit': 0 } },
    { id: 'bank', kind: 'bank', label: 'Bank A', sub: 'tijorat banki', pos: [0, -2], color: C.blue, balances: { 'Depozitlar (mijozlarga qarz)': 0, 'Kassa': 0, 'Berilgan kreditlar': 0, 'Sof foyda': 0 } },
    { id: 'cb', kind: 'central', label: 'Markaziy bank', sub: 'majburiy zaxira', pos: [0, -13], color: C.gold, balances: { 'Bank A zaxirasi': 0 } },
    { id: 'biz', kind: 'shop', label: 'Bekzod nonvoyxonasi', sub: 'qarz oluvchi', pos: [13, 6], color: C.orange, balances: { 'Hisob': 0, 'Kredit qarzi': 0 } },
    { id: 'owners', kind: 'user', label: 'Bank aksiyadorlari', sub: 'bank egalari', pos: [-12, -10], color: C.pink, balances: { 'Olingan dividend': 0 } },
  ],
  beats: [
    { from: 'bank', who: 'Bank menejeri', title: 'Bank — pul do\'koni',
      text: 'Do\'kon tovarni arzon olib, qimmat sotadi. Bank ham shunday, faqat <b>pulni</b>: omonatchilardan yillik 18% ga "sotib oladi" va tadbirkorlarga 26% ga "sotadi". Keling, ko\'rsataman. Avval Alining omonatini olib keling.',
      card: ['Depozit (omonat)', 'Mijozning bankka ma\'lum muddatga foiz evaziga qo\'ygan puli. Bank uchun bu — mijozga bo\'lgan qarz (majburiyat).'] },
    { from: 'ali', to: 'bank', type: 'money', label: '💵 Depozit: 10 000 000 (yillik 18%)', title: 'Ali omonat qo\'yadi',
      bal: { ali: { 'Hamyon': 0, 'Depozit': 10000000 }, bank: { 'Depozitlar (mijozlarga qarz)': 10000000, 'Kassa': 10000000 } } },
    q('Ali bankka 10 mln qo\'ydi. Bank uchun bu nima?', ['Bankning daromadi', 'Bankning Aliga qarzi (majburiyat)', 'Sovg\'a'], 1, 'Omonat bankning puli emas — u Aliga qaytarilishi shart. Shuning uchun balansda majburiyat bo\'lib turadi.'),
    { from: 'bank', who: 'Bank menejeri', title: 'Majburiy zaxira',
      text: 'Hamma pulni kreditga bera olmaymiz. Qonun bo\'yicha bir qismini (masalan, 10%) <b>Markaziy bankda zaxira</b> qilib qo\'yamiz — omonatchilar pulini so\'rab qolsa, to\'lay olishimiz uchun.',
      card: ['Majburiy zaxira', 'Depozitlarning Markaziy bankda saqlanishi shart bo\'lgan qismi. Bank vahimasidan (hamma birdan pul so\'rashi) himoya.'] },
    { t: 'flow', title: '🏛 Zaxira Markaziy bankka', text: '10 mln ning 10% i — 1 mln Markaziy bankka ketdi. Qolgan 9 mln ni bank kreditga bera oladi.',
      moves: [{ from: 'bank', to: 'cb', label: '1 000 000 zaxira', type: 'money' }], bal: { bank: { 'Kassa': 9000000 }, cb: { 'Bank A zaxirasi': 1000000 } } },
    { from: 'biz', who: 'Bekzod', title: 'Menga pech kerak!',
      text: 'Yangi pech olsam, ikki baravar ko\'p non yopaman. Lekin 9 mln yo\'q. Bankdan <b>kredit</b> so\'rayman — arizamni olib boring.',
      card: ['Kredit', 'Bank ma\'lum muddatga foiz evaziga beradigan qarz. Bank uchun bu — aktiv (bankka qaytishi kerak bo\'lgan pul).'] },
    { from: 'biz', to: 'bank', type: 'req', label: '📄 Kredit arizasi: 9 000 000, 1 yil', title: 'Kredit arizasi' },
    { from: 'bank', who: 'Kredit bo\'limi', title: 'Skoring: Bekzod qarzni qaytara oladimi?',
      text: 'Tekshiramiz: daromadi qancha, avval kredit olgan va vaqtida qaytarganmi (<b>kredit byurosi</b>), biznes rejasi, garovi bormi. Qaror: <b>tasdiqlandi, yillik 26%</b>.',
      card: ['Kredit skoring', 'Qarz oluvchining qarzni qaytarish ehtimolini baholash. Risk qancha yuqori bo\'lsa, foiz shuncha yuqori bo\'ladi.'] },
    { from: 'bank', to: 'biz', type: 'money', label: '💰 Kredit: 9 000 000 (26%)', title: 'Kredit berildi',
      bal: { bank: { 'Kassa': 0, 'Berilgan kreditlar': 9000000 }, biz: { 'Hisob': 9000000, 'Kredit qarzi': 9000000 } },
      text: 'Diqqat: Alining 10 mln i endi Bekzodning pechida "ishlayapti". Ali esa hali ham "pulim bankda" deb hisoblaydi. Bir xil pul ikki joyda!' },
    { t: 'flow', title: '📅 Bir yil o\'tdi...',
      text: 'Bekzod ko\'p non sotdi va qarzni foizi bilan qaytardi: 9 000 000 + 26% = <b>11 340 000</b>. Bank zaxirani qaytarib olib, Aliga depozitni foizi bilan berdi: 10 000 000 + 18% = <b>11 800 000</b>.',
      moves: [{ from: 'biz', to: 'bank', label: '11 340 000 (qarz + foiz)', type: 'money' }, { from: 'cb', to: 'bank', label: '1 000 000 zaxira qaytdi', type: 'money' }, { from: 'bank', to: 'ali', label: '11 800 000 (depozit + foiz)', type: 'money' }],
      bal: { biz: { 'Hisob': 4000000, 'Kredit qarzi': 0 }, cb: { 'Bank A zaxirasi': 0 }, bank: { 'Kassa': 540000, 'Berilgan kreditlar': 0, 'Depozitlar (mijozlarga qarz)': 0 }, ali: { 'Hamyon': 11800000, 'Depozit': 0 } } },
    { t: 'split', title: 'Bekzod to\'lagan 2 340 000 so\'m foiz kimga ketdi?', text: 'Bank kreditdan 2 340 000 foiz oldi. Mana u qanday taqsimlandi:',
      parts: [
        { who: 'Ali — depozit foizi', amount: 1800000, color: '#22d3ee', why: 'Omonatchi o\'z pulini bergani uchun' },
        { who: 'Bank xarajatlari', amount: 300000, color: '#94a3b8', why: 'Xodimlar ish haqi, IT tizimlar, ijara, xavfsizlik' },
        { who: 'Davlat — foyda solig\'i', amount: 48000, color: '#f43f5e', why: '240 000 so\'m foydadan 20%' },
        { who: 'Bankning sof foydasi', amount: 192000, color: '#2ee6a6', why: 'Bank egalariga tegishli' },
      ] },
    { from: 'bank', who: 'Bank menejeri', title: 'Foiz marjasi',
      text: '26% − 18% = 8% — bu <b>foiz marjasi</b>, bankning asosiy daromadi. Undan xarajat va soliq chiqqach, <b>sof foyda</b> qoladi. Agar Bekzod qarzni qaytarmaganida-chi? Bank 9 mln yo\'qotardi, lekin Aliga baribir 11,8 mln to\'lashi shart edi! Mana shuning uchun bank skoringga juda jiddiy qaraydi.',
      card: ['Foiz marjasi', 'Kredit foizi va depozit foizi orasidagi farq. Klassik bankning asosiy daromad manbai.'], bal: { bank: { 'Kassa': 192000, 'Sof foyda': 192000 } } },
    { t: 'flow', title: '🎁 Foyda egalarga: dividend',
      text: 'Bankning egalari — <b>aksiyadorlar</b>. Ular foydaning bir qismini (bu yerda yarmini) <b>dividend</b> sifatida oladi, qolgani bankda kapital sifatida qoladi va keyingi yil yana kredit bo\'lib ishlaydi.',
      moves: [{ from: 'bank', to: 'owners', label: '🎁 Dividend 96 000', type: 'money' }], bal: { owners: { 'Olingan dividend': 96000 }, bank: { 'Kassa': 96000, 'Sof foyda': 96000 } },
      card: ['Dividend', 'Kompaniya sof foydasining aksiyadorlarga to\'lanadigan qismi. Aksiyalar haqida 11-bobda batafsil.'] },
    { from: 'bank', who: 'Bank menejeri', title: 'Bank yana qayerdan pul topadi?',
      text: 'Foizdan tashqari: <b>komissiyalar</b> (o\'tkazma, SMS-xabar, karta xizmati), <b>valyuta ayirboshlash spredi</b> (dollarni 12 750 ga olib, 12 850 ga sotish), <b>interchange</b> (kartangiz bilan qilingan har bir xariddan do\'kon to\'laydigan ulush). Keyingi boblarda har birini ko\'rasiz.',
      card: ['Komissiya daromadi', 'Bank xizmatlari uchun olinadigan haq: o\'tkazma, karta, kassa, valyuta, ekvayring. Bank uchun foizdan keyingi ikkinchi daromad manbai.'] },
    q('Bankning asosiy daromad manbai nima?', ['Kassadagi naqd pul', 'Kredit va depozit foizlari farqi (foiz marjasi)', 'Markaziy bank beradigan pul', 'Bankomatlar'], 1, '26% − 18% = 8% marja.'),
    q('Bekzod kreditni qaytarmasa, Aliga depozitni kim qaytaradi?', ['Hech kim — Ali yo\'qotadi', 'Bank — o\'z kapitalidan', 'Bekzodning qo\'shnisi'], 1, 'Bank omonatchiga qarzdor va kredit riskini o\'zi ko\'taradi. Shuning uchun bankka kapital va zaxiralar kerak. Bundan tashqari, davlat omonatlarni kafolatlaydi.'),
  ],
};

// ===========================================================================
// 3-bob. Karta: emitent, ekvayer, protsessing
// ===========================================================================
const ch3 = {
  id: 'c3', part: 'II. Kartalar va o\'tkazmalar', title: 'Karta: emitent, ekvayer, protsessing', icon: '💳', lesson: 'm2-l2',
  brief: 'Har kuni kartadan foydalanasiz, lekin uning orqasida kimlar turibdi? Bu bobda shahar bo\'ylab sayohat qilib, to\'lov tizimining har bir ishtirokchisi bilan tanishasiz: <b>emitent, ekvayer, protsessing, to\'lov tizimi</b>.',
  fraud: 0, timeLimit: 0, quizEvery: 0,
  nodes: [
    { id: 'ali', kind: 'phone', label: 'Ali', sub: 'karta egasi', pos: [-15, 5], color: C.cyan },
    { id: 'bankA', kind: 'bank', label: 'Bank A', sub: 'Alining banki', pos: [-8, -5], color: C.blue, balances: { 'Ali kartasi': 4000000 } },
    { id: 'proc', kind: 'processing', label: 'Protsessing markazi', sub: 'xabarlar chorrahasi', pos: [1, 6], color: C.green },
    { id: 'scheme', kind: 'scheme', label: 'To\'lov tizimi', sub: 'brend va qoidalar', pos: [2, -9], color: C.violet },
    { id: 'acq', kind: 'bank', label: 'Bank B', sub: 'do\'konning banki', pos: [10, -2], color: C.orange },
    { id: 'shop', kind: 'shop', label: 'Kiyim do\'koni', sub: 'merchant', pos: [16, 8], color: C.lime, balances: { 'Hisob (Bank B)': 0 } },
  ],
  beats: [
    { from: 'bankA', who: 'Bank A operatori', title: 'Kartani kim chiqaradi?',
      text: 'Alining kartasini biz chiqarganmiz, shuning uchun biz uning <b>emitent</b>imiz. Alining hisobi bizda; u to\'lov qilganda "ha" yoki "yo\'q" degan qarorni biz beramiz. Yangi kartani Aliga yetkazing.',
      card: ['Emitent (issuer)', 'Kartani chiqargan va mijoz hisobini yuritadigan bank. To\'lovni tasdiqlash yoki rad etish qarori aynan emitentda.'] },
    { from: 'bankA', to: 'ali', type: 'res', label: '💳 8600 49** **** 1122', title: 'Yangi karta',
      text: 'Karta raqamining boshidagi 6–8 raqam — <b>BIN</b>. U butun dunyoga "bu karta Bank A niki, falon to\'lov tizimida" deb aytadi.',
      card: ['BIN', 'Bank Identification Number — karta raqamining birinchi 6–8 raqami. Shu bo\'yicha to\'lov qaysi bankka yuborilishi aniqlanadi.'] },
    { from: 'shop', who: 'Do\'kon egasi', title: 'Do\'kon kartani qanday qabul qiladi?',
      text: 'Men kassamga <b>POS-terminal</b> qo\'ydim. Uni menga o\'z bankim — Bank B berdi. Har bir karta to\'lovidan bankka kichik foiz to\'layman (MDR). Lekin xaridorlar ko\'payadi — arziydi!',
      card: ['Merchant (savdo nuqtasi)', 'Kartalar orqali to\'lov qabul qiluvchi do\'kon yoki xizmat. Har bir to\'lovdan komissiya (MDR) to\'laydi.'] },
    { from: 'acq', who: 'Bank B menejeri', title: 'Biz — ekvayer',
      text: 'Biz do\'konga terminal berdik va uning nomidan to\'lovlarni qabul qilamiz. Bu — <b>ekvayring</b>. Do\'kon pulini kun oxirida uning hisobiga o\'tkazamiz va MDR ning bir qismini o\'zimizga olamiz.',
      card: ['Ekvayer (acquirer)', 'Do\'konning banki: terminal beradi, to\'lovlarni qabul qiladi, do\'kon hisobiga pulni o\'tkazadi.'] },
    { from: 'proc', who: 'Protsessing muhandisi', title: 'Biz — chorraha',
      text: 'Shahardagi 30 ta bank bir-biri bilan alohida ulansa, 435 ta kabel kerak bo\'lardi! Shuning uchun hamma bizga ulanadi. Biz xabarni BIN bo\'yicha kerakli bankka yo\'naltiramiz, kun oxirida esa kim kimga qancha qarzdorligini hisoblaymiz (kliring).',
      card: ['Protsessing markazi', 'Banklar o\'rtasida karta xabarlarini yo\'naltiruvchi va kliringni hisoblovchi markaz. O\'zbekistonda milliy tizimlar — Uzcard va Humo.'] },
    { from: 'scheme', who: 'To\'lov tizimi vakili', title: 'Biz — qoidalar va brend',
      text: 'Kartadagi logotip — bizniki. Biz qoidalarni yozamiz: kim qancha komissiya oladi, nizolar qanday hal qilinadi, xavfsizlik qanday bo\'ladi. Xalqaro tizimlar (Visa, Mastercard, UnionPay) butun dunyo banklarini bog\'laydi.',
      card: ['To\'lov tizimi (card scheme)', 'Karta brendi va tarmog\'i egasi: qoidalar, komissiya stavkalari va xalqaro aloqani belgilaydi.'] },
    q('Ali do\'konda to\'laganda "ha/yo\'q" qarorini kim beradi?', ['Do\'kon', 'Bank B (ekvayer)', 'Bank A (emitent)', 'Protsessing'], 2, 'Alining balansini faqat uning banki biladi.'),
    q('Do\'konga POS-terminalni kim beradi?', ['Emitent', 'Ekvayer — do\'konning banki', 'Markaziy bank', 'Ali'], 1, 'Ekvayer do\'kon bilan shartnoma tuzadi va terminal beradi.'),
    q('Protsessing so\'rovni qaysi bankka yuborishni nimadan biladi?', ['Karta egasining ismidan', 'BIN dan', 'Do\'kon manzilidan'], 1, 'BIN jadvali bo\'yicha marshrutlash.'),
  ],
};

// ===========================================================================
// Ssenariyga asoslangan boblar (oldi va keyidagi tushuntirishlar bilan)
// ===========================================================================
const ch4 = {
  id: 'c4', part: 'II. Kartalar va o\'tkazmalar', title: 'Kartadan kartaga', icon: '🔀', lesson: 'm2-l3', scenario: 'p2p',
  brief: 'Ali (Bank A) Valiga (Bank B) <b>150 000 so\'m</b> yuboradi. Butun yo\'lni o\'zingiz bosib o\'tasiz va oxirida <b>750 so\'m komissiya kimlarga bo\'linishini</b> ko\'rasiz.<br><br>⚠️ Ko\'chada <b>firibgarlar</b> bor!',
  fraud: 2, timeLimit: 45, quizEvery: 3,
  before: [
    { from: 'app', who: 'To\'lov ilovasi direktori', title: 'Nega o\'tkazma bepul emas?',
      text: 'Har bir o\'tkazmada serverlar, protsessing, banklar, SMS, xavfsizlik ishlaydi — bularning hammasi pul turadi. Shuning uchun biz <b>0,5% komissiya</b> olamiz va uni zanjirdagi ishtirokchilar bilan bo\'lishamiz. Oxirida kim qancha olganini ko\'rsataman.',
      card: ['Komissiya', 'Xizmat uchun haq. To\'lov zanjirida u ilova, protsessing va banklar o\'rtasida shartnoma bo\'yicha taqsimlanadi.'] },
  ],
  after: [
    { t: 'split', title: '750 so\'m komissiya kimga tushdi?', text: 'Ali 150 750 to\'ladi, Vali 150 000 oldi. Farq — 750 so\'m — zanjir bo\'ylab bo\'lindi (taqsimot misol uchun):',
      parts: [
        { who: 'To\'lov ilovasi', amount: 400, color: '#22d3ee', why: 'Mijozni topdi, ilova va serverlarni yuritadi' },
        { who: 'Protsessing markazi', amount: 150, color: '#2ee6a6', why: 'Xabarlarni yo\'naltirdi, kliring qildi' },
        { who: 'Bank A (emitent)', amount: 120, color: '#3b82f6', why: 'Pulni yechdi, risk va karta xizmati' },
        { who: 'Bank B', amount: 80, color: '#a78bfa', why: 'Pulni Vali kartasiga tushirdi' },
      ] },
    q('Ali "Bajarildi" ni ko\'rganda Bank A dan Bank B ga haqiqiy pul o\'tganmidi?', ['Ha, darhol', 'Yo\'q — bu kun oxirida kliring va hisob-kitobda bo\'ladi'], 1, 'Soniyalarda faqat xabarlar yuradi, pul esa Markaziy bankdagi hisob-kitobda ko\'chadi.'),
  ],
};
const ch5 = {
  id: 'c5', part: 'II. Kartalar va o\'tkazmalar', title: 'Mablag\' yetarli emas', icon: '⛔', lesson: 'm2-l3', scenario: 'p2p-declined',
  brief: 'Ali kartasida atigi 100 000 so\'m bor, lekin 150 000 yubormoqchi. To\'lov <b>qayerda</b> va <b>kim tomonidan</b> rad etilishini toping.',
  fraud: 1, timeLimit: 45, quizEvery: 3,
  after: [q('Nega Bank B ga umuman so\'rov ketmadi?', ['Bank B ishlamayotgan edi', 'Bank A (emitent) birinchi bosqichda rad etdi — pul bloklanmagan bo\'lsa, kreditlash ham bo\'lmaydi', 'Protsessing esdan chiqardi'], 1, 'Avval debet (yechish) tasdiqlanadi, faqat keyin kredit (tushirish).')],
};
const ch6 = {
  id: 'c6', part: 'III. Savdo va to\'lovlar', title: 'Do\'kondagi xarid', icon: '🏪', lesson: 'm3-l1', scenario: 'pos',
  brief: 'Xaridor do\'konda <b>$100</b> ni xalqaro karta bilan to\'laydi. Do\'kon $100 emas, $98 oladi. Qolgan $2 qayerga ketadi? Shuni aniqlaymiz.',
  fraud: 1, timeLimit: 45, quizEvery: 3,
  before: [
    { from: 'shop', who: 'Do\'kon egasi', title: 'MDR nima?',
      text: 'Har bir karta to\'lovidan bankka 2% beraman. Bu <b>MDR</b>. Avvaliga achinardim, lekin naqd pulni sanash, inkassatsiya, o\'g\'irlik xavfi ham bepul emas. Bugun bu 2% kimlarga ketishini birga ko\'ramiz.',
      card: ['MDR', 'Merchant Discount Rate — do\'kon karta to\'lovi uchun ekvayerga to\'laydigan umumiy komissiya. Ichida interchange, to\'lov tizimi haqi va ekvayer ulushi bor.'] },
  ],
  after: [
    { t: 'split', title: '$100 lik xarid qanday bo\'lindi?', text: 'Xaridor $100 to\'ladi. Kim qancha oldi:',
      parts: [
        { who: 'Do\'kon', amount: 98, color: '#fb923c', why: 'Tovar uchun' },
        { who: 'Emitent (interchange)', amount: 1.5, color: '#a78bfa', why: 'Xaridor kartasini chiqargan bank: risk, keshbek, bonuslar' },
        { who: 'Ekvayer', amount: 0.4, color: '#2ee6a6', why: 'Terminal, xizmat, do\'konga pul o\'tkazish' },
        { who: 'To\'lov tizimi', amount: 0.1, color: '#3b82f6', why: 'Tarmoq va qoidalar' },
      ] },
    { from: 'iss', who: 'Emitent bank', title: 'Keshbek qayerdan keladi?',
      text: 'Kartangizdagi 1% keshbek — bizning sovg\'amiz emas. Biz uni do\'kon to\'lagan <b>interchange</b>dan beramiz. Siz kartadan ko\'p foydalansangiz, biz ham ko\'p ishlaymiz.',
      card: ['Interchange', 'Ekvayer emitentga har bir karta to\'lovidan to\'laydigan ulush. Keshbek va bonuslarning manbai.'] },
  ],
};
const ch7 = {
  id: 'c7', part: 'III. Savdo va to\'lovlar', title: 'Internet-do\'kon va 3-D Secure', icon: '🌐', lesson: 'm3-l2', scenario: 'ecom3ds',
  brief: 'Online xarid: do\'kon karta raqamini ko\'rmaydi, emitent esa xaridordan SMS-kod so\'raydi. Shaharda <b>fishing</b> firibgarlari ko\'p!',
  fraud: 3, timeLimit: 45, quizEvery: 3,
  before: [
    { from: 'psp', who: 'To\'lov shlyuzi', title: 'Biz — PSP',
      text: 'Internet-do\'konlar bank bilan to\'g\'ridan-to\'g\'ri gaplashishi qiyin. Biz ularga oddiy API beramiz: karta formasi, tokenlash, 3-D Secure, webhooklar. Buning uchun har bir to\'lovdan kichik komissiya olamiz.',
      card: ['PSP / to\'lov agregatori', 'Do\'konlarga online to\'lov qabul qilishni API ko\'rinishida beradigan kompaniya. Karta ma\'lumotlari bilan ishlash yukini do\'kondan oladi.'] },
  ],
  after: [q('Online do\'kon buyurtmani qachon "to\'langan" deb belgilashi kerak?', ['Xaridor "To\'lash"ni bosganda', 'PSP dan imzolangan webhook kelganda', 'Success sahifasi ochilganda'], 1, 'Brauzerdan kelgan xabarni soxtalashtirish oson; serverdan serverga imzolangan xabarga ishoniladi.')],
};
const ch8 = {
  id: 'c8', part: 'III. Savdo va to\'lovlar', title: 'Bankomat va PIN seyfi', icon: '🏧', lesson: 'm5-l1', scenario: 'atm',
  brief: 'Vali <b>boshqa bankning</b> bankomatidan 300 000 so\'m yechadi. PIN qanday himoyalanadi va bankomat egasi bundan nima oladi?',
  fraud: 1, timeLimit: 45, quizEvery: 3,
  after: [
    { t: 'split', title: 'Boshqa bank bankomati komissiyasi (1% = 3 000 so\'m)', text: 'Vali 300 000 yechdi va 3 000 komissiya to\'ladi:',
      parts: [
        { who: 'Bank X (bankomat egasi)', amount: 2400, color: '#2ee6a6', why: 'Bankomat, naqd pul, inkassatsiya, xavfsizlik' },
        { who: 'Protsessing', amount: 400, color: '#3b82f6', why: 'Xabarlarni yo\'naltirdi' },
        { who: 'Valining banki', amount: 200, color: '#a78bfa', why: 'Avtorizatsiya va PIN tekshiruvi' },
      ] },
  ],
};
const ch9 = {
  id: 'c9', part: 'IV. Banklararo va xalqaro', title: 'Xalqaro o\'tkazma', icon: '🛰', lesson: 'm4-l2', scenario: 'swift', currency: '€',
  brief: 'Toshkentdan Berlinga <b>€10 000</b>. SWIFT orqali faqat <b>xabar</b> yuradi, pul esa korrespondent bank daftarida "ko\'chadi". Zanjirdagi har bir bank o\'z haqini oladi.',
  fraud: 1, timeLimit: 50, quizEvery: 3,
  after: [
    { t: 'split', title: 'Xalqaro o\'tkazma xarajati (SHA)', text: 'Yuboruvchi €10 030 to\'ladi, hamkor €9 980 oldi. Farq:',
      parts: [
        { who: 'Qabul qiluvchi (Partner GmbH)', amount: 9980, color: '#a78bfa', why: 'Asosiy summa' },
        { who: 'O\'zbek bank', amount: 30, color: '#3b82f6', why: 'O\'tkazma komissiyasi, compliance' },
        { who: 'Korrespondent bank', amount: 15, color: '#2ee6a6', why: 'Zanjirda vositachi — summadan ushlab qoladi' },
        { who: 'Berlin banki', amount: 5, color: '#fbbf24', why: 'Kiruvchi to\'lovni qayta ishlash' },
      ] },
  ],
};

// ===========================================================================
// 10-bob. Bankning foydasi qayerdan keladi? (umumlashtirish)
// ===========================================================================
const ch10 = {
  id: 'c10', part: 'V. Bank va investitsiya', title: 'Bankning foydasi qayerdan?', icon: '📊', lesson: 'm1-l2', currency: 'mlrd so\'m',
  brief: 'Siz endi bankning barcha "ishchi qismlarini" ko\'rdingiz. Bu bobda hammasini bir joyga yig\'amiz: bank <b>qayerdan pul oladi</b>, <b>qayerga sarflaydi</b> va foydasi oxir-oqibat <b>kimga</b> boradi.',
  fraud: 0, timeLimit: 0, quizEvery: 0,
  nodes: [
    { id: 'bank', kind: 'bank', label: 'Bank', sub: 'yillik hisobot', pos: [0, 0], color: C.blue, balances: { 'Yillik daromad': 0 } },
    { id: 'biz', kind: 'shop', label: 'Korxonalar', sub: 'kredit oluvchilar', pos: [-13, 7], color: C.orange },
    { id: 'people', kind: 'phone', label: 'Mijozlar', sub: 'karta, o\'tkazma, SMS', pos: [-13, -7], color: C.cyan },
    { id: 'shops', kind: 'pos', label: 'Do\'konlar', sub: 'ekvayring', pos: [13, 7], color: C.lime },
    { id: 'fx', kind: 'atm', label: 'Valyuta ayirboshlash', sub: 'shoxobcha', pos: [13, -7], color: C.gold },
    { id: 'owners', kind: 'user', label: 'Aksiyadorlar', sub: 'bank egalari', pos: [0, 13], color: C.pink, balances: { 'Dividend': 0 } },
    { id: 'cb', kind: 'central', label: 'Markaziy bank', sub: 'nazorat', pos: [0, -13], color: C.gold },
  ],
  beats: [
    { from: 'bank', who: 'Bank moliya direktori', title: 'Yillik hisobot kuni',
      text: 'Bugun yil yakunini chiqaramiz. Daromadlarimizni har bir manbadan yig\'ib keling — har biri boshqa bino. Keyin xarajatlarni hisoblaymiz va aksiyadorlar nima olishini ko\'ramiz.' },
    { t: 'flow', title: '💰 Daromad oqimlari bankka',
      text: 'Har bir manbadan bankka pul oqib keladi: kreditlar foizi, xizmat komissiyalari, do\'konlardan ekvayring, valyuta spredi.',
      moves: [{ from: 'biz', to: 'bank', label: 'Foiz: 550 mlrd', type: 'money' }, { from: 'people', to: 'bank', label: 'Komissiya: 200 mlrd', type: 'money' }, { from: 'shops', to: 'bank', label: 'Karta/ekvayring: 120 mlrd', type: 'money' }, { from: 'fx', to: 'bank', label: 'Valyuta: 90 mlrd', type: 'money' }],
      bal: { bank: { 'Yillik daromad': 1000 } } },
    { t: 'split', title: 'Bankning 1 000 mlrd so\'m daromadi qayerdan keldi?', text: 'Misol tariqasida o\'rtacha universal bank:',
      parts: [
        { who: 'Kredit foizlari', amount: 550, color: '#fb923c', why: 'Korxona va aholi kreditlari' },
        { who: 'Komissiyalar', amount: 200, color: '#22d3ee', why: 'O\'tkazmalar, kassa, SMS, hisob yuritish' },
        { who: 'Kartalar va ekvayring', amount: 120, color: '#84cc16', why: 'Interchange, MDR ulushi' },
        { who: 'Valyuta operatsiyalari', amount: 90, color: '#fbbf24', why: 'Sotish va sotib olish kursi farqi' },
        { who: 'Boshqa', amount: 40, color: '#94a3b8', why: 'Investitsiyalar, qimmatli qog\'ozlar' },
      ] },
    { t: 'split', title: 'Bu 1 000 mlrd qayerga sarflandi?', text: 'Daromadning hammasi foyda emas:',
      parts: [
        { who: 'Omonatchilarga foiz', amount: 400, color: '#22d3ee', why: 'Depozitlar uchun to\'lov' },
        { who: 'Xodimlar va IT', amount: 220, color: '#94a3b8', why: 'Ish haqi, serverlar, dasturlar (siz — backend dasturchilar ham shu yerda!)' },
        { who: 'Zaxira (yomon kreditlar)', amount: 100, color: '#f43f5e', why: 'Qaytmasligi mumkin bo\'lgan kreditlar uchun' },
        { who: 'Soliq', amount: 60, color: '#ef4444', why: 'Davlat byudjetiga' },
        { who: 'Sof foyda', amount: 220, color: '#2ee6a6', why: 'Aksiyadorlarga tegishli' },
      ] },
    { from: 'cb', who: 'Markaziy bank inspektori', title: 'Nega hamma foydani tarqatib bo\'lmaydi?',
      text: 'Bank xatolarga chidamli bo\'lishi uchun yetarli <b>kapital</b>ga ega bo\'lishi shart. Shuning uchun foydaning bir qismi bankda qoladi. Kapital yetishmasa, biz dividend to\'lashni taqiqlashimiz mumkin.',
      card: ['Kapital', 'Bank egalarining o\'z puli + to\'plangan foyda. Zararlarni "yutib yuboradigan" yostiq; Markaziy bank uning minimal darajasini talab qiladi.'] },
    { t: 'flow', title: '🎁 Dividend aksiyadorlarga', text: 'Sof foydaning 40% i — 88 mlrd — dividend sifatida aksiyadorlarga to\'landi. Qolgan 132 mlrd kapitalga qo\'shildi.',
      moves: [{ from: 'bank', to: 'owners', label: '🎁 88 mlrd dividend', type: 'money' }], bal: { owners: { 'Dividend': 88 } } },
    { from: 'owners', who: 'Aksiyador', title: 'Men bankning egasiman',
      text: 'Men bankning <b>aksiyalari</b>ni birjada sotib olganman. Shuning uchun men ham uning foydasidan ulush olaman. Aksiya nima va uni qanday sotib olish mumkin — keyingi bobda.',
      card: ['Aksiyador', 'Kompaniya aksiyalari egasi — ya\'ni uning qisman egasi. Dividend olish va (oddiy aksiya bo\'lsa) ovoz berish huquqiga ega.'] },
    q('Bankning eng katta xarajati odatda nima?', ['Bankomatlar', 'Omonatchilarga to\'lanadigan foiz', 'Reklama'], 1, 'Bank depozitlarni "sotib oladi" — bu uning asosiy xom ashyosi.'),
    q('Nega bank butun foydani dividend qilib tarqatmaydi?', ['Aksiyadorlar xohlamaydi', 'Kapitalni mustahkamlash va o\'sish uchun, regulyator talabi bilan', 'Qonun dividendni taqiqlaydi'], 1, 'Kapital — bankning xavfsizlik yostig\'i va yangi kreditlar manbai.'),
  ],
};

// ===========================================================================
// 11-bob. Aksiyalar: oddiy va imtiyozli
// ===========================================================================
const ch11 = {
  id: 'c11', part: 'V. Bank va investitsiya', title: 'Aksiyalar: oddiy va imtiyozli', icon: '📈', lesson: 'm7-l5',
  brief: '"Toshkent Non" kompaniyasi kengaymoqchi va buning uchun <b>aksiya chiqaradi</b>. Siz investor bo\'lib broker orqali aksiya sotib olasiz, birja va depozitariy qanday ishlashini ko\'rasiz, yil oxirida esa <b>dividend</b> olasiz.<br><br><span class="muted">Bu ta\'limiy o\'yin, investitsiya maslahati emas.</span>',
  fraud: 1, timeLimit: 0, quizEvery: 0,
  nodes: [
    { id: 'inv', kind: 'phone', label: 'Siz — investor', sub: 'broker ilovasi', pos: [-15, 4], color: C.cyan, balances: { 'Pul': 10000000, 'Aksiyalar': 0, 'Dividend': 0 } },
    { id: 'broker', kind: 'server', label: 'Broker', sub: 'investitsiya kompaniyasi', pos: [-6, -6], color: C.blue, balances: { 'Investor hisobi': 0 } },
    { id: 'exch', kind: 'exchange', label: 'Fond birjasi', sub: 'aksiya savdosi', pos: [3, 5], color: C.green },
    { id: 'dep', kind: 'db', label: 'Depozitariy', sub: 'egalik reyestri', pos: [4, -10], color: C.gold, balances: { 'Sizning aksiyalaringiz': 0 } },
    { id: 'co', kind: 'shop', label: '"Toshkent Non" AJ', sub: 'emitent kompaniya', pos: [14, 0], color: C.orange, balances: { 'Kompaniya hisobi': 0 } },
  ],
  beats: [
    { from: 'co', who: '"Toshkent Non" direktori', title: 'Bizga 1 mlrd so\'m kerak',
      text: 'Ikkinchi zavod qurmoqchimiz. Pulni ikki yo\'l bilan topish mumkin: <b>bankdan kredit</b> olish (har oy foiz to\'lash kerak) yoki <b>aksiya chiqarish</b> — kompaniyaning bir qismini investorlarga sotish. Biz aksiyani tanladik: 10 000 ta aksiya, har biri 100 000 so\'mdan.',
      card: ['Aksiya', 'Kompaniyaning bir ulushiga egalik huquqini beruvchi qimmatli qog\'oz. Aksiyador kompaniyaning qisman egasi bo\'ladi.'] },
    { from: 'exch', who: 'Birja vakili', title: 'Fond birjasi',
      text: 'Birja — aksiyalar bozori. Kompaniya aksiyalarini birinchi marta ommaga sotishi — <b>IPO</b>. Keyin investorlar ularni bir-biriga shu yerda sotadi. Narxni talab va taklif belgilaydi: xohlovchi ko\'p bo\'lsa — narx oshadi.',
      card: ['Fond birjasi va IPO', 'Birja — qimmatli qog\'ozlar savdosi tashkil qilinadigan joy. IPO — kompaniya aksiyalarining birinchi ommaviy sotuvi.'] },
    { from: 'broker', who: 'Broker', title: 'Birjaga faqat broker orqali',
      text: 'Oddiy odam birjada to\'g\'ridan-to\'g\'ri savdo qila olmaydi — buning uchun litsenziyali <b>broker</b> kerak. Hisob ochasiz, pul o\'tkazasiz, biz sizning buyurtmangizni birjaga yuboramiz. Har bir savdodan kichik komissiya olamiz.',
      card: ['Broker', 'Investor nomidan birjada qimmatli qog\'ozlarni sotib oluvchi va sotuvchi litsenziyali vositachi.'] },
    { from: 'inv', to: 'broker', type: 'money', label: '💵 10 000 000 → broker hisobi', title: 'Broker hisobini to\'ldirish',
      bal: { inv: { 'Pul': 0 }, broker: { 'Investor hisobi': 10000000 } } },
    { from: 'inv', to: 'broker', type: 'req', label: '📝 Buyurtma: 100 ta "Toshkent Non", 100 000 dan', title: 'Sotib olish buyurtmasi',
      payload: { side: 'BUY', ticker: 'TNON', quantity: 100, price: 100000, type: 'LIMIT' } },
    { from: 'broker', to: 'exch', type: 'req', label: 'BUY TNON ×100 @ 100 000', title: 'Buyurtma birjaga',
      text: 'Birjada <b>buyurtmalar kitobi</b> bor: kim qanchaga sotmoqchi, kim qanchaga olmoqchi. Narxlar mos kelsa — savdo bo\'ladi.',
      card: ['Buyurtmalar kitobi (order book)', 'Birjadagi barcha sotib olish va sotish buyurtmalari ro\'yxati. Narxlar mos kelganda savdo amalga oshadi.'] },
    { from: 'exch', type: 'info', title: 'Savdo bo\'ldi!', text: 'Sizning 100 000 lik buyurtmangiz kompaniyaning IPO dagi taklifi bilan mos keldi. 100 ta aksiya × 100 000 = 10 000 000 so\'m.' },
    { from: 'exch', to: 'dep', type: 'req', label: '📜 Egalik: 100 aksiya → investor', title: 'Depozitariyga yozuv',
      text: 'Bugun aksiya qog\'oz emas — u <b>depozitariy</b> reyestridagi yozuv. Xuddi bank puli kabi!',
      bal: { dep: { 'Sizning aksiyalaringiz': 100 }, inv: { 'Aksiyalar': 100 } },
      card: ['Depozitariy', 'Qimmatli qog\'ozlarga egalik huquqini hisobga oluvchi tashkilot. Aksiyalar uning reyestridagi elektron yozuv.'] },
    { t: 'flow', title: '💸 Pul kompaniyaga ketadi', text: 'Broker sizning pulingizni birja hisob-kitobi orqali kompaniyaga o\'tkazdi. Endi "Toshkent Non" bu pulga zavod quradi, siz esa uning qisman egasiz.',
      moves: [{ from: 'broker', to: 'exch', label: '10 000 000', type: 'money' }, { from: 'exch', to: 'co', label: '10 000 000 → zavod qurilishiga', type: 'money' }],
      bal: { broker: { 'Investor hisobi': 0 }, co: { 'Kompaniya hisobi': 10000000 } } },
    { from: 'co', who: '"Toshkent Non" direktori', title: 'Oddiy va imtiyozli aksiya',
      text: 'Biz ikki xil aksiya chiqardik:<br>• <b>Oddiy aksiya</b> (siz sotib olgan) — aksiyadorlar yig\'ilishida <b>ovoz berish</b> huquqi bor, dividend kompaniya foydasiga qarab o\'zgaradi (ko\'p ham, nol ham bo\'lishi mumkin).<br>• <b>Imtiyozli aksiya</b> — odatda ovoz yo\'q, lekin dividend <b>oldindan belgilangan</b> va <b>birinchi navbatda</b> to\'lanadi. Kompaniya tugatilsa, imtiyozli aksiyadorlar oddiylardan oldin pul oladi.',
      card: ['Oddiy va imtiyozli aksiya', 'Oddiy: ovoz + o\'zgaruvchan dividend + yuqori risk/daromad. Imtiyozli: odatda ovozsiz, belgilangan dividend, to\'lovda birinchi navbat.'] },
    { from: 'co', type: 'info', title: '📅 Bir yil o\'tdi', text: 'Yangi zavod ishga tushdi. Kompaniya yil oxirida <b>1 mlrd so\'m sof foyda</b> qildi. Direktorlar kengashi dividend taqsimotini taklif qiladi.' },
    { t: 'split', unit: 'mln so\'m', title: '"Toshkent Non"ning 1 mlrd so\'m foydasi qanday taqsimlandi?', text: 'Avval imtiyozli aksiyadorlar, keyin oddiy aksiyadorlar:',
      parts: [
        { who: 'Kompaniyada qoldi (rivojlanish)', amount: 500, color: '#fb923c', why: 'Yangi uskunalar, kengayish — aksiya narxi o\'sishi uchun' },
        { who: 'Imtiyozli aksiyalar dividendi', amount: 150, color: '#a78bfa', why: 'Belgilangan, birinchi navbatda to\'lanadi' },
        { who: 'Oddiy aksiyalar dividendi', amount: 350, color: '#2ee6a6', why: 'Qolgan qismi — 10 000 aksiyaga 35 000 so\'mdan' },
      ] },
    q('Kompaniya yil yakunida zarar ko\'rdi. Kim birinchi bo\'lib dividend olmay qoladi?', ['Imtiyozli aksiyadorlar', 'Oddiy aksiyadorlar', 'Hech kim — dividend kafolatlangan'], 1, 'Oddiy aksiya dividendi foydaga bog\'liq va eng oxirgi navbatda; imtiyozlilar birinchi.'),
    { t: 'flow', title: '🎁 Dividend investorga', text: 'Sizning 100 ta oddiy aksiyangiz × 35 000 = <b>3 500 000 so\'m</b> dividend. Pul depozitariy reyestri bo\'yicha broker orqali hisobingizga tushdi (soliq ushlab qolinadi, soddalik uchun ko\'rsatmadik).',
      moves: [{ from: 'co', to: 'broker', label: 'Dividend 3 500 000', type: 'money' }, { from: 'broker', to: 'inv', label: '🎁 3 500 000', type: 'money' }],
      bal: { co: { 'Kompaniya hisobi': 6500000 }, inv: { 'Dividend': 3500000 } } },
    { from: 'inv', who: 'Ichki ovoz', title: 'Risk haqida unutmang',
      text: 'Aksiya narxi tushishi ham mumkin! Agar non zavodi yomon ishlasa, aksiya 100 000 emas, 60 000 bo\'lib qolishi va dividend umuman bo\'lmasligi mumkin. Shuning uchun investorlar pulni bitta kompaniyaga emas, bir nechtasiga bo\'ladi — <b>diversifikatsiya</b>.',
      card: ['Risk va diversifikatsiya', 'Daromad qancha yuqori bo\'lsa, risk ham shuncha yuqori. Pulni turli aktivlarga bo\'lish bitta kompaniya muvaffaqiyatsizligidan himoya qiladi.'] },
    q('Aksiya sotib olganingizda siz nimaga ega bo\'lasiz?', ['Kompaniyaga bergan qarzga', 'Kompaniyaning bir ulushiga (qisman egalik)', 'Kafolatlangan foizga'], 1, 'Qarz — bu obligatsiya yoki kredit. Aksiya — egalik.'),
    q('Oddiy aksiyaning imtiyozlidan asosiy farqi?', ['Ovoz berish huquqi bor, dividendi o\'zgaruvchan', 'Dividendi belgilangan', 'Hech qanday huquq bermaydi'], 0, 'Oddiy aksiya — boshqaruvda ishtirok va yuqoriroq risk/daromad.'),
  ],
};

// ===========================================================================
// 12–13. Dasturchi yo'li
// ===========================================================================
const ch12 = {
  id: 'c12', part: 'VI. Dasturchi yo\'li', title: 'Backend ichida', icon: '⚙️', lesson: 'm6-l4', scenario: 'backend',
  brief: 'Endi siz servislar orasida yurasiz: API Gateway, Transfer servisi, Redis, PostgreSQL, Kafka. Bitta <code>POST /v1/transfers</code> qanday qayta ishlanishini qadamma-qadam bajaring.',
  fraud: 0, timeLimit: 40, quizEvery: 3,
};
const ch13 = {
  id: 'c13', part: 'VI. Dasturchi yo\'li', title: 'Takroriy so\'rov', icon: '🔁', lesson: 'm6-l2', scenario: 'backend-retry',
  brief: 'Javob yo\'lda yo\'qoldi va ilova so\'rovni qayta yubordi. <b>Idempotency-Key</b> pulni ikki marta yechilishdan qanday saqlaydi?',
  fraud: 0, timeLimit: 40, quizEvery: 3,
};

export const MISSIONS = [ch1, ch2, ch3, ch4, ch5, ch6, ch7, ch8, ch9, ch10, ch11, ch12, ch13];
export const missionById = (id) => MISSIONS.find((m) => m.id === id);

/** Bobni o'yin uchun tayyorlash: { nodes, beats, links, currency } */
export function buildMission(m) {
  let nodes, beats, currency = m.currency;
  if (m.scenario) {
    const sc = SCENARIOS[m.scenario];
    nodes = sc.nodes; currency = currency || sc.currency;
    beats = [...(m.before || []), ...sc.steps, ...(m.after || [])];
  } else { nodes = m.nodes; beats = m.beats; }
  const links = [];
  beats.forEach((b) => {
    if (b.t === 'flow') b.moves.forEach((mv) => links.push([mv.from, mv.to]));
    else if (!b.t && b.to && b.to !== b.from) links.push([b.from, b.to]);
  });
  return { nodes, beats, steps: beats, links, currency };
}

/** Barcha bilim kartalari (Bilim kitobi sahifasi uchun) */
export function allCards() {
  const out = [];
  for (const m of MISSIONS) for (const b of buildMission(m).beats) if (b.card) out.push({ term: b.card[0], def: b.card[1], mission: m.id });
  return out;
}

export const PHISHING = [
  { say: 'Assalomu alaykum! Men bank xavfsizlik xizmatidanman. Kartangiz bloklanyapti — SMS-kodni ayting, tekshiramiz.', ok: 'Rad etaman: bank hech qachon kod so\'ramaydi', bad: 'Kodni aytaman', why: 'Hech bir bank xodimi SMS-kod yoki PIN so\'ramaydi. Kodni bilgan odam pulingizni o\'z kartasiga o\'tkazadi.' },
  { say: 'Paketni menga bering, men tezroq yetkazaman. Men ham protsessingdanman!', ok: 'Yo\'q, xabar faqat rasmiy kanal orqali boradi', bad: 'Mayli, oling', why: 'Xabarlar faqat himoyalangan (TLS, mTLS) kanallar orqali, tasdiqlangan tomonlarga yuboriladi. "Man-in-the-middle" hujumida begona xabarni ushlab, o\'zgartiradi.' },
  { say: 'Tabriklaymiz! Siz 5 000 000 so\'m yutdingiz. Yutuqni olish uchun karta raqami, muddati va CVV ni yozing.', ok: 'Bu fishing — yozmayman', bad: 'Yozaman', why: 'Karta raqami + muddat + CVV bilan internetda to\'lov qilish mumkin. "Yutuq", "kompensatsiya", "bloklandi" — fishingning klassik iboralari.' },
  { say: 'Men xatolik bilan kartangizga pul o\'tkazib yubordim, iltimos, mana bu havola orqali qaytarib bering…', ok: 'Bankimga murojaat qilaman, havolaga kirmayman', bad: 'Havolaga kirib qaytaraman', why: 'Bu "xato o\'tkazma" firibgarligi. Shubhali holatda faqat o\'z bankingizning rasmiy ilovasi yoki raqami orqali tekshiring.' },
  { say: 'Oyiga 30% daromad kafolatlangan investitsiya! Bugun pul tashlasangiz, ertaga ikki baravar qilib beramiz.', ok: 'Kafolatlangan yuqori daromad — bu piramida belgisi, rad etaman', bad: 'Pul tashlayman', why: 'Hech bir halol investitsiya yuqori daromadni kafolatlamaydi. Bu moliyaviy piramida: avvalgi "investorlar"ga yangi kelganlar puli to\'lanadi.' },
];
