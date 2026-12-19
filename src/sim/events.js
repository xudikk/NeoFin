// Har oy bo'lishi mumkin bo'lgan hodisalar. Har birida: tanlov, oqibat, "nega shunday?" izohi,
// darslikdagi bog'liq dars (o'yindan ochiladi) va "Pul yo'li" animatsiyasi (flow).
import { fmtM } from './engine.js';

const has = (c, id) => !!c.built[id];
const pct = (c) => Math.round(c.users * 0.9);

export const EVENTS = [
  {
    id: 'first-payment', icon: '🎉', title: 'Birinchi to\'lov!', once: true, force: (c) => c.month === 2,
    text: () => 'Ilovangiz orqali birinchi mijoz do\'stiga 100 000 so\'m yubordi. Bu pul aslida qanday yo\'l bosib o\'tadi?',
    flow: 'card2card', lesson: 'm2-l3', learn: 'Kartadan kartaga o\'tkazma',
    explain: 'Pul "ilovadan" emas, banklar orasida yuradi: siz so\'rovni karta tizimiga (Humo/Uzcard) yuborasiz, mijozning banki pulni bloklaydi, keyin kechqurun hisob-kitob (kliring) bo\'ladi.',
    choices: [
      { label: '▶ Pul yo\'lini ko\'rish', do: () => ({ text: 'Siz pul yo\'lini ko\'rdingiz. Har to\'lovdan komissiya olasiz: bu sizning asosiy daromadingiz.', flow: true }) },
    ],
  },
  {
    id: 'angel', icon: '😇', title: 'Biznes-farishta taklifi', once: true, cond: (c) => c.month >= 3 && c.month <= 8, force: (c) => c.cash < 120,
    text: () => 'Tajribali tadbirkor 200 mln so\'m sarmoya taklif qilmoqda, evaziga kompaniyaning 20% ulushini so\'raydi.',
    lesson: 'm7-l5', learn: 'Ulush va baholash',
    explain: '20% ulush evaziga 200 mln degani kompaniya 1 mlrd so\'mga baholandi degani. Pul tez o\'sishga yordam beradi, lekin kelajakdagi foydaning bir qismi endi investorniki.',
    choices: [
      { label: 'Qabul qilish (+200 mln, −20% ulush)', do: (c) => { c.cash += 200; c.share *= 0.8; return { text: 'Hisobingizga 200 mln tushdi. Endi kompaniyaning 80% i sizniki.' }; } },
      { label: 'Savdolashish: 150 mln uchun 12%', do: (c, r) => { if (r < 0.55) { c.cash += 150; c.share *= 0.88; return { text: 'Investor rozi bo\'ldi: +150 mln, ulushingiz 88%.' }; } return { text: 'Investor rad etdi va ketdi. Pul olmadingiz.' }; } },
      { label: 'Rad etish', do: () => ({ text: 'Kompaniya to\'liq sizniki qoladi, lekin pulni o\'zingiz topishingiz kerak.' }) },
    ],
  },
  {
    id: 'fraud-wave', icon: '🦹', title: 'Firibgarlar hujumi', cond: (c) => c.users > 2000, weight: 1.3,
    text: (c) => `O'g'irlangan kartalar bilan yuzlab soxta hisob ochildi va pul yechilmoqda. ${has(c, 'antifraud') ? 'Antifrod tizimingiz shubhali to\'lovlarni ushlayapti.' : 'Sizda antifrod tizimi yo\'q.'}`,
    flow: 'fraud', lesson: 'm5-l3', learn: 'Antifrod',
    explain: 'Kartadan pul o\'g\'irlansa, egasi bankka shikoyat qiladi va pul qaytariladi, zararni esa oxirgi zanjir, ya\'ni siz to\'laysiz. Antifrod har bir to\'lovni soniyaning bir qismida baholab, g\'alatisini to\'xtatadi.',
    choices: [
      { label: 'Shubhali hisoblarni muzlatish', do: (c) => { c.trust -= 3; c.flags.fraudWave = 1; c.flags.fraudWaveLeft = 1; return { text: 'Hujum 1 oyda to\'xtadi. Bir qancha halol mijozlar ham bloklandi va norozi bo\'ldi (ishonch −3).' }; } },
      { label: 'Hech narsa qilmaslik', do: (c) => { c.flags.fraudWave = 1; c.flags.fraudWaveLeft = 3; c.trust -= 6; return { text: '3 oy davomida firibgarlik zarari 2 barobardan ko\'p bo\'ladi, mijozlar xavotirda (ishonch −6).' }; } },
      { label: 'Antifrod tizimini darhol qurish (−80 mln)', when: (c) => !has(c, 'antifraud'), do: (c) => { if (c.cash < 80) return { text: 'Pul yetmadi. Hujum 2 oy davom etadi.', }; c.cash -= 80; c.built.antifraud = c.month; c.flags.fraudWave = 1; c.flags.fraudWaveLeft = 1; return { text: 'Antifrod ishga tushdi: endi firibgarlik doim yarmiga kam.' }; } },
    ],
  },
  {
    id: 'sms-scam', icon: '📞', title: '"Bank xodimi" qo\'ng\'iroqlari', cond: (c) => c.users > 1500,
    text: () => 'Mijozlaringizga "xavfsizlik xizmati" nomidan qo\'ng\'iroq qilib, SMS-kodni so\'rashmoqda. 30 ga yaqin mijoz pulini yo\'qotdi.',
    lesson: 'm5-l2', learn: 'Ijtimoiy muhandislik',
    explain: 'Eng kuchli himoya ham inson kodni o\'zi aytib qo\'ysa, ishlamaydi. Shuning uchun fintechlar mijozni doim ogohlantiradi: "Kodni hech kimga, hatto bizga ham aytmang".',
    choices: [
      { label: 'Ogohlantirish kampaniyasi (−10 mln)', do: (c) => { c.cash -= 10; c.trust += 3; return { text: 'Hammaga xabar yuborildi. Mijozlar g\'amxo\'rlikni sezdi (ishonch +3).' }; } },
      { label: 'Zarar ko\'rganlarga pulni qaytarish (−25 mln)', do: (c) => { c.cash -= 25; c.trust += 7; return { text: 'Odamlar buni ijtimoiy tarmoqlarda maqtadi (ishonch +7).' }; } },
      { label: 'Bu mijozlarning o\'z aybi', do: (c) => { c.trust -= 9; return { text: `Xabar tarqaldi: "${c.name}da pul yo'qolsa, javob berishmaydi" (ishonch −9).` }; } },
    ],
  },
  {
    id: 'regulator', icon: '🏛', title: 'Markaziy bank tekshiruvi', cond: (c) => c.month >= 5 && c.users > 3000, force: (c) => !has(c, 'license') && c.users > 8000 && !c.used.regulator, gap: 6,
    text: (c) => has(c, 'license') ? 'Regulyator hujjatlaringizni tekshirmoqda: mijozlar pullari, KYC va hisobotlar.' : 'Regulyator litsenziyasiz to\'lov xizmati ko\'rsatayotganingizni aniqladi.',
    lesson: 'm5-l4', learn: 'Regulyator va litsenziya',
    explain: 'Odamlarning pulini ushlab turuvchi har qanday kompaniya litsenziyaga ega bo\'lishi va KYC/AML qoidalariga amal qilishi shart: bu pullar yo\'qolmasligi va jinoiy pul aylanmasligi uchun.',
    choices: [
      { label: 'Hujjatlarni ko\'rsatish', do: (c) => {
        if (has(c, 'license') && c.compliance >= 50) { c.compliance += 5; return { text: 'Tekshiruv muammosiz o\'tdi (regulyator +5).' }; }
        if (c.flags.warned) { c.over = { reason: 'closed', text: 'Ikkinchi ogohlantirishdan keyin ham litsenziya olinmadi: Markaziy bank faoliyatni to\'xtatdi.' }; return { text: 'Faoliyat to\'xtatildi.' }; }
        c.cash -= 60; c.flags.warned = 1; c.compliance += 10;
        return { text: 'Jarima: 60 mln. Keyingi tekshiruvgacha litsenziya va KYC bo\'lmasa, kompaniya yopiladi.' };
      } },
      { label: 'Yurist yollab, kechiktirishga urinish (−30 mln)', do: (c, r) => {
        c.cash -= 30;
        if (has(c, 'license') || r < 0.5) return { text: 'Tekshiruv keyinga surildi. Lekin muammo hal bo\'lmadi.' };
        c.cash -= 60; c.flags.warned = 1;
        return { text: 'Bo\'lmadi: 60 mln jarima va oxirgi ogohlantirish.' };
      } },
    ],
  },
  {
    id: 'server-down', icon: '🔥', title: 'Server yiqildi', cond: (c) => c.users > 4000,
    text: (c) => has(c, 'servers') ? 'Bayram kuni asosiy server yiqildi, lekin zaxira server darhol ishni o\'z zimmasiga oldi.' : 'Bayram arafasida server yiqildi: 6 soat davomida to\'lovlar o\'tmadi.',
    lesson: 'm6-l4', learn: 'Yuqori mavjudlik',
    explain: 'To\'lov tizimidan 99,9% vaqt ishlashi kutiladi: bu yiliga atigi 9 soat to\'xtash degani. Bunga ikki ma\'lumot markazi va avtomatik almashish orqali erishiladi.',
    choices: [
      { label: 'Davom etish', when: (c) => has(c, 'servers'), do: (c) => { c.trust += 2; return { text: 'Mijozlar hech narsani sezmadi (ishonch +2). Zaxira server o\'zini oqladi.' }; } },
      { label: 'Kompensatsiya: har mijozga bonus (−20 mln)', when: (c) => !has(c, 'servers'), do: (c) => { c.cash -= 20; c.trust -= 2; return { text: 'Odamlar xafa, lekin bonus vaziyatni yumshatdi (ishonch −2).' }; } },
      { label: 'Faqat uzr so\'rash', when: (c) => !has(c, 'servers'), do: (c) => { c.trust -= 8; c.users = Math.round(c.users * 0.96); return { text: 'Mijozlarning 4% i raqobatchiga o\'tdi (ishonch −8).' }; } },
    ],
  },
  {
    id: 'double-charge', icon: '♻️', title: 'Pul ikki marta yechildi', cond: (c) => c.users > 2500,
    text: (c) => has(c, 'ledger') ? 'Internet uzilib, ilova bir to\'lovni ikki marta yubordi. Idempotency kaliti tufayli ikkinchisi rad etildi.' : 'Internet uzilib, ilova to\'lovni qayta yubordi: 1 200 ta mijozdan pul ikki marta yechildi.',
    flow: 'retry', lesson: 'm6-l2', learn: 'Idempotency',
    explain: 'Har bir to\'lovga noyob kalit beriladi. Xuddi shu kalit bilan kelgan takroriy so\'rov yangi to\'lov emas, eski javobni oladi. Usiz tarmoq uzilishi pulni ikki marta yechadi.',
    choices: [
      { label: 'Davom etish', when: (c) => has(c, 'ledger'), do: (c) => { c.trust += 1; return { text: 'Hech kim zarar ko\'rmadi.' }; } },
      { label: 'Pulni qaytarish va ledgerni qurish (−40 mln)', when: (c) => !has(c, 'ledger'), do: (c) => { c.cash -= 40 + 5; c.built.ledger = c.month; c.trust -= 3; return { text: 'Pul qaytarildi, endi bu xato takrorlanmaydi (ishonch −3).' }; } },
      { label: 'Faqat pulni qaytarish (−5 mln)', when: (c) => !has(c, 'ledger'), do: (c) => { c.cash -= 5; c.trust -= 5; return { text: 'Qaytarildi, lekin xato yana takrorlanishi mumkin (ishonch −5).' }; } },
    ],
  },
  {
    id: 'competitor', icon: '⚔️', title: 'Raqobatchi komissiyani 0% qildi', cond: (c) => c.month >= 4 && c.users > 3000, gap: 8,
    text: () => 'Yirik raqobatchi investor puli hisobiga 3 oy davomida o\'tkazmalarni bepul qildi.',
    lesson: 'm7-l2', learn: 'Unit-iqtisodiyot',
    explain: 'Bepul xizmat ko\'pincha investor puli bilan "sotib olingan" o\'sishdir. Har bir mijoz qancha olib kelishi (LTV) va jalb qilish qanchaga tushishi (CAC) muhim: LTV CAC dan katta bo\'lishi kerak.',
    choices: [
      { label: 'Komissiyani 0,5% ga tushirish', do: (c) => { c.fee = 0.5; return { text: 'Mijozlar qolmoqda, lekin daromad ikki barobar kamaydi. Raqobatchi narxni qaytargach, komissiyani o\'zingiz oshirishingiz mumkin.' }; } },
      { label: 'Narxni ushlab, sifatga tayanish', do: (c) => { c.flags.competitorZero = 1; c.flags.competitorZeroLeft = 3; return { text: '3 oy davomida yangi mijozlar kamroq, ketish ko\'proq bo\'ladi. Keyin raqobatchi narxni qaytaradi.' }; } },
    ],
  },
  {
    id: 'blogger', icon: '📣', title: 'Mashhur bloger reklamasi', cond: (c) => c.month >= 3,
    text: () => 'Millionlab obunachisi bor bloger 40 mln so\'mga ilovangizni reklama qilishni taklif qilmoqda.',
    lesson: 'm7-l2', learn: 'Mijoz jalb qilish narxi (CAC)',
    explain: 'Reklama samarasini "bir mijoz qanchaga tushdi" bilan o\'lchaydi: 40 mln ÷ kelgan mijozlar soni. Agar bu summa mijoz bir yilda olib keladigan daromaddan kam bo\'lsa, reklama foydali.',
    choices: [
      { label: 'Ha, reklama qilamiz (−40 mln)', do: (c, r) => { c.cash -= 40; const n = Math.round(1500 + r * 4500); c.users += n; return { text: `${n.toLocaleString('ru-RU')} yangi mijoz keldi: bitta mijoz ${Math.round(40000000 / n).toLocaleString('ru-RU')} so'mga tushdi.` }; } },
      { label: 'Yo\'q, rahmat', do: () => ({ text: 'Pul tejaldi.' }) },
    ],
  },
  {
    id: 'chargeback', icon: '↩️', title: 'Chargeback to\'lqini', cond: (c) => c.users > 3000 && has(c, 'qr'),
    text: () => 'Onlayn do\'kon tovarlarni yubormay yopildi. 300 nafar xaridor bankidan pulini qaytarishni talab qilmoqda (chargeback).',
    flow: 'chargeback', lesson: 'm3-l3', learn: 'Chargeback',
    explain: 'Chargeback — xaridorning banki orqali pulni majburan qaytarishi. Pul zanjir bo\'ylab orqaga qaytadi; do\'kon yo\'qolsa, zararni to\'lov xizmati ko\'taradi. Shuning uchun do\'konlar ham tekshiriladi.',
    choices: [
      { label: 'Xaridorlarga o\'zimiz qaytaramiz (−30 mln)', do: (c) => { c.cash -= 30; c.trust += 4; return { text: 'Xaridorlar mamnun (ishonch +4). Endi do\'konlarni qattiqroq tekshirasiz.' }; } },
      { label: 'Har bir nizoni alohida ko\'rib chiqish', do: (c) => { if (has(c, 'support')) { c.cash -= 12; return { text: 'Qo\'llab-quvvatlash jamoangiz nizolarni tez yopdi: 12 mln zarar.' }; } c.cash -= 25; c.trust -= 5; return { text: 'Jamoa bunga tayyor emas edi: jarayon cho\'zildi, 25 mln zarar (ishonch −5).' }; } },
    ],
  },
  {
    id: 'insider', icon: '🗄', title: 'Xodim mijozlar bazasini sotmoqchi', cond: (c) => c.users > 5000, once: true,
    text: () => 'Xavfsizlik bo\'limi bir xodim mijozlar ro\'yxatini nusxalab, sotishga uringanini aniqladi.',
    lesson: 'm5-l2', learn: 'Kirish huquqini cheklash',
    explain: 'Har xodim faqat ishiga kerakli ma\'lumotni ko\'rishi kerak, karta raqamlari esa umuman saqlanmaydi (token). Qonunga ko\'ra sizib chiqish haqida xabar berish shart.',
    choices: [
      { label: 'Regulyatorga xabar berish va kirishni cheklash (−20 mln)', do: (c) => { c.cash -= 20; c.compliance += 10; c.trust -= 2; return { text: 'Halol yo\'l: regulyator +10, ishonch biroz tushdi (−2).' }; } },
      { label: 'Jimgina ishdan bo\'shatish', do: (c, r) => { if (r < 0.5) { c.trust -= 15; c.compliance -= 15; return { text: 'Baza baribir internetga chiqdi va yashirgansiz degan gap tarqaldi (ishonch −15, regulyator −15).' }; } return { text: 'Bu safar omad kulib boqdi, lekin xavf saqlanib qoldi.' }; } },
    ],
  },
  {
    id: 'safeguard', icon: '🏦', title: 'Bank hamkorlik taklifi', cond: (c) => c.users > 4000 && !c.flags.safeguard, once: true,
    text: () => 'Bank mijozlaringiz pulini alohida himoyalangan hisobda saqlashni taklif qilmoqda. Buning uchun aylanmaning 0,1% ini oladi.',
    flow: 'safeguard', lesson: 'm1-l3', learn: 'Mijoz mablag\'larini ajratish',
    explain: 'Mijozning hamyondagi puli kompaniyaniki emas. U bankdagi alohida hisobda turadi: kompaniya bankrot bo\'lsa ham, mijozlar pulini oladi. Regulyatorlar buni talab qiladi.',
    choices: [
      { label: 'Qabul qilish', do: (c) => { c.flags.safeguard = 1; c.compliance += 15; c.trust += 5; return { text: 'Mijozlar puli himoyada (regulyator +15, ishonch +5). Endi bank ruxsati bilan qoldiq pulga foiz olish ham mumkin.' }; } },
      { label: 'Rad etish', do: (c) => { c.compliance -= 5; return { text: 'Xarajat yo\'q, lekin regulyator buni yoqtirmadi (−5).' }; } },
    ],
  },
  {
    id: 'float', icon: '💰', title: 'Hamyondagi pulni ishlatish', cond: (c) => c.users > 6000 && !c.flags.float, once: true,
    text: (c) => `Mijozlar hamyonida doim ~${fmtM(pct(c) * 0.3)} so'm turadi. Moliya direktori bu pulni depozitga qo'yib, foiz olishni taklif qilmoqda.`,
    lesson: 'm7-l1', learn: 'Qoldiq pul (float)',
    explain: 'Mijoz pulini o\'z biznesingizga ishlatish taqiqlangan. Ammo pul bankdagi himoyalangan hisobda tursa, unga bank foiz to\'lashi mumkin: bu ko\'plab fintechlarning qonuniy daromadi.',
    choices: [
      { label: 'Bank orqali qonuniy foiz olish', when: (c) => c.flags.safeguard, do: (c) => { c.flags.float = 1; return { text: 'Endi har oy aylanmaning ~0,08% i foiz sifatida tushadi.' }; } },
      { label: 'Pulni o\'zimiz xavfli loyihaga qo\'yamiz', do: (c, r) => { if (r < 0.6) { c.cash -= 80; c.trust -= 12; c.compliance -= 20; return { text: 'Loyiha yonib ketdi, mijozlarga pulni o\'z hisobingizdan qaytardingiz: −80 mln, ishonch −12, regulyator −20.' }; } c.cash += 40; c.compliance -= 25; return { text: '+40 mln foyda, lekin regulyator qoidabuzarlikni yozib qo\'ydi (−25).' }; } },
      { label: 'Tegmaslik', do: () => ({ text: 'To\'g\'ri: mijoz puli mijozniki.' }) },
    ],
  },
  {
    id: 'big-merchant', icon: '🛒', title: 'Supermarketlar tarmog\'i', cond: (c) => has(c, 'qr') && c.users > 6000 && !c.flags.bigMerchant, once: true,
    text: () => 'Yirik supermarketlar tarmog\'i QR to\'lovingizni barcha kassalariga qo\'ymoqchi, lekin past komissiya so\'raydi.',
    flow: 'qr', lesson: 'm3-l1', learn: 'Ekvayring',
    explain: 'Do\'kon to\'lov qabul qilgani uchun komissiya (MDR) to\'laydi. Katta tarmoqlar kichik foiz so\'raydi, lekin ular aylanmani keskin oshiradi va yangi mijozlar olib keladi.',
    choices: [
      { label: 'Rozi bo\'lish', do: (c) => { c.flags.bigMerchant = 1; c.users += 3000; return { text: '3 000 yangi mijoz va aylanma +20%.' }; } },
      { label: 'Rad etish', do: () => ({ text: 'Marja saqlandi, imkoniyat esa raqobatchiga ketdi.' }) },
    ],
  },
  {
    id: 'vc', icon: '🏦', title: 'Venchur fond taklifi', once: true, cond: (c) => c.month >= 9 && c.users > 15000,
    text: () => 'Xalqaro venchur fond 1,5 mlrd so\'m sarmoya kiritmoqchi, evaziga 25% ulush.',
    lesson: 'm7-l5', learn: 'Venchur sarmoya',
    explain: 'Fondlar tez o\'sayotgan kompaniyalarga katta pul beradi va bir necha yildan keyin ulushini ko\'proq narxga sotishni kutadi. 25% uchun 1,5 mlrd — kompaniya 6 mlrd so\'mga baholandi degani.',
    choices: [
      { label: 'Qabul qilish (+1,5 mlrd, −25%)', do: (c) => { c.cash += 1500; c.share *= 0.75; return { text: 'Kassada katta pul: endi marketing va yangi xizmatlarga sarflash mumkin.' }; } },
      { label: 'Rad etish', do: () => ({ text: 'Ulushingiz saqlandi.' }) },
    ],
  },
];

export const eventById = (id) => EVENTS.find((e) => e.id === id);
