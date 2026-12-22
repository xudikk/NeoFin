import { big, tiles, vs, path, lab, show } from './cards.js';

export default {
  id: 'm7', title: 'Kredit va zamonaviy fintech',
  lessons: [
    { id: 'm7-l1', title: 'Kredit va omonat hisobi', img: 'house', cards: [
      lab('loan', "Kreditda qancha ortiqcha to'laysiz?", "Muddatni o'zgartiring. Ko'k qism foizga ketadi.", { more: "Foiz har oy <b>qolgan qarzga</b> hisoblanadi. Shuning uchun boshida to'lovning katta qismi foiz bo'ladi." }),
      vs('Reklama va haqiqiy foiz', 'Banklarni haqiqiy foiz bilan solishtiring.', ['doc', 'Nominal', ['Shartnomadagi foiz', 'Reklamada shu turadi']], ['scales', 'Samarali', ["Hamma to'lovlar bilan", "Haqiqiy narxi shu"]], { more: "Samarali foiz (APR) sug'urta, komissiya va boshqa to'lovlarni ham hisobga oladi." }),
      lab('deposit', 'Omonat qanday o\'sadi?', "Yilni oshiring: foizga ham foiz qo'shiladi."),
      big('chart', '20% foiz, 9% inflyatsiya', "Haqiqiy daromad taxminan 10%: qolganini narx o'sishi yeydi.", { more: '1,20 ÷ 1,09 ≈ 1,10.' }),
    ] },
    { id: 'm7-l2', title: 'Zamonaviy xizmatlar', img: 'phone', cards: [
      path('Hamyondagi pul qayerda?', "Ilovada raqam ko'rinadi, pul esa kompaniyaning bankdagi hisobida.", null, [['phone', 'Ilovangiz', 'raqam'], ['ledger', 'Kompaniya daftari', 'yozuv'], ['bank', 'Bank', 'haqiqiy pul']]),
      tiles('Beshta mashhur xizmat', 'Bosib, qisqacha bilib oling.', [['=QR', "QR-to'lov", "Do'kon kodini skanerlaysiz, terminal kerak emas."], ['gift', 'Hozir ol, keyin to\'la', "Bo'lib to'laysiz, xizmat haqini do'kon beradi. (BNPL)"], ['phone', 'Neobank', "Filiali yo'q, hammasi ilovada."], ['box', 'Super-ilova', "To'lov, taksi, ovqat, kredit bitta ilovada."], ['key', 'BaaS', "Bank o'z litsenziyasi va tizimini boshqa kompaniyalarga API qilib beradi."]]),
      vs('Open Banking', "Hisobingizni boshqa ilova ko'rsinmi? Buni siz hal qilasiz.", ['lock', 'Oldin', ["Ma'lumot faqat bankda", "Boshqa ilova ko'ra olmaydi"]], ['key', 'Endi', ["Siz ruxsat berasiz", 'Istalgan payt bekor qilasiz']], { more: "<b>Dasturchiga:</b> asosi OAuth 2.0 va aniq ruxsatlar: <code>accounts:read</code>, <code>payments:write</code>." }),
    ] },
    { id: 'm7-l3', title: 'Blokcheyn', img: 'chain', cards: [
      vs("Daftarni kim yuritadi?", "G'oya bir xil: yozuvlar daftari. Ishonch boshqacha.", ['bank', 'Bank', ['Bitta tashkilot', 'Qonun himoya qiladi', 'Xatoni tuzatsa bo\'ladi']], ['chain', 'Blokcheyn', ['Minglab kompyuter', 'Matematika himoya qiladi', "Odatda qaytarib bo'lmaydi"]]),
      tiles('To\'rtta tushuncha', "Yangiliklarda eng ko'p uchraydigan so'zlar.", [['coins', 'Stablecoin', "Qiymati odatda dollarga bog'langan token: USDT, USDC."], ['central', 'CBDC', 'Markaziy bank chiqaradigan raqamli pul.'], ['doc', 'Smart-kontrakt', 'Shart bajarilsa, o\'zi ishlaydigan dastur.'], ['key', 'Yopiq kalit', "Yo'qotsangiz, pulni ham yo'qotasiz. Hech kim tiklab bermaydi."]]),
      big('warning', 'Qonunni tekshiring', "O'zbekistonda kripto bilan faqat litsenziyali kompaniyalar orqali ishlanadi.", { more: "Bu dars texnologiyani tushunish uchun, investitsiya maslahati emas. Qoidalar o'zgarib turadi, amaldagisini rasmiy manbadan tekshiring." }),
    ] },
    { id: 'm7-l5', title: 'Aksiyalar', img: 'exchange', cards: [
      show('aksiya', 'Aksiya qanday sotib olinadi?', 'Investordan zavodgacha va dividendgacha.'),
      vs('Kompaniyaga pul kerak', "Qarz oladimi yoki o'z ulushini sotadimi?", ['bank', 'Qarz', ['Qaytarish shart', "Foiz to'laydi", 'Zarar ko\'rsa ham']], ['exchange', 'Aksiya', ["Qaytarish yo'q", "Foydani bo'lishadi", "Foyda bo'lmasa, to'lamaydi"]]),
      vs('Oddiy va imtiyozli aksiya', "Biri ovoz beradi, ikkinchisi birinchi pul oladi.", ['people', 'Oddiy', ['Ovoz berasiz', "Dividend o'zgaradi", 'Navbatda oxirgi']], ['gift', 'Imtiyozli', ['Odatda ovozsiz', 'Dividend belgilangan', 'Navbatda birinchi']]),
      path('Kim nima qiladi?', 'Aksiya ham bank puli kabi: reyestrdagi yozuv.', 'msg', [['user', 'Investor', 'buyurtma beradi'], ['server', 'Broker', 'vositachi'], ['exchange', 'Birja', 'narx kelishiladi'], ['db', 'Depozitariy', 'egasini yozadi']], { more: "Pul va aksiya odatda savdodan 1–2 ish kuni keyin almashadi. Bozorni regulyator nazorat qiladi." }),
      tiles('Pul kimga tushadi?', 'Birinchi va keyingi savdo boshqa-boshqa.', [['factory', 'Birinchi sotuv', "Pul kompaniyaga tushadi. Bu IPO."], ['swap', 'Keyingi savdolar', 'Pul aksiyani sotgan investorga tushadi, kompaniyaga emas.'], ['chart', 'Kompaniya narxi', 'Aksiya narxi × aksiyalar soni. Kapitalizatsiya deyiladi.']]),
      big('warning', 'Kafolatlangan daromad yo\'q', "Aksiya arzonlashi mumkin. «Kafolat» va'da qilinsa, bu firibgarlik.", { more: 'Bu dars investitsiya maslahati emas.' }),
    ] },
    { id: 'm7-l4', title: 'Yakuniy imtihon', img: 'yes', exam: true, cards: [
      big('yes', '12 ta savol, butun kurs bo\'yicha', "80% to'plasangiz, «Fintech arxitektori» nishonini olasiz."),
    ] },
  ],
};
