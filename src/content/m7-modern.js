import { big, tiles, vs, path, lab, show, book, bars, phone, nets, C } from './cards.js';

export default {
  id: 'm7', title: 'Kredit va zamonaviy fintech',
  lessons: [
    { id: 'm7-l1', title: 'Kredit va omonat hisobi', img: 'house', cards: [
      lab('loan', "Kreditdagi ortiqcha to'lov", "Muddatni o'zgartiring. Ko'k qism foizga ketadi.", { more: "Foiz har oy <b>qolgan qarzga</b> hisoblanadi. Shuning uchun boshida to'lovning katta qismi foiz bo'ladi." }),
      bars('Reklama va haqiqiy foiz', 'Banklarni haqiqiy foiz bilan solishtiring.', [['Reklamadagi (nominal) foiz', 20, '20%', C.gold], ["Sug'urta, rasmiylashtirish, xizmat haqi", 6, '+6%', C.grey], ['Haqiqiy (samarali) foiz, misol', 26, '26%', C.green]], { more: "Samarali foiz (APR) sug'urta, komissiya va boshqa to'lovlarni ham hisobga oladi." }),
      lab('deposit', "Omonatning o'sishi", "Yilni oshiring: foizga ham foiz qo'shiladi."),
      bars('20% foiz, 9% inflyatsiya', "Haqiqiy daromad taxminan 10%: qolganini narx o'sishi yeydi.", [['Omonat foizi', 20, '20%', C.blue], ["Narxlar o'sishi", 9, '9%', C.grey], ['Haqiqiy daromad', 10, '≈ 10%', C.green]], { more: '1,20 ÷ 1,09 ≈ 1,10.' }),
    ] },
    { id: 'm7-l2', title: 'Zamonaviy xizmatlar', img: 'phone', cards: [
      path("Hamyondagi pulning joyi", "Ilovada raqam ko'rinadi, pul esa kompaniyaning bankdagi hisobida.", null, [['phone', 'Ilovangiz', 'raqam'], ['ledger', 'Kompaniya daftari', 'yozuv'], ['bank', 'Bank', 'haqiqiy pul']]),
      tiles('Beshta mashhur xizmat', 'Bosib, qisqacha bilib oling.', [['=QR', "QR-to'lov", "Do'kon kodini skanerlaysiz, terminal kerak emas."], ['gift', 'Hozir ol, keyin to\'la', "Bo'lib to'laysiz, xizmat haqini do'kon beradi. (BNPL)"], ['phone', 'Neobank', "Filiali yo'q, hammasi ilovada."], ['box', 'Super-ilova', "To'lov, taksi, ovqat, kredit bitta ilovada."], ['key', 'BaaS', "Bank o'z litsenziyasi va tizimini boshqa kompaniyalarga API qilib beradi."]]),
      phone('Open Banking', "Hisobingizni boshqa ilova ko'rishini siz hal qilasiz.", [["Ruxsat so'rovi", [['note', "«Hisoblarim» ilovasi so'rayapti:"], ['on', "Qoldiqni ko'rish"], ['on', "Tarixni ko'rish"], ['off', "Pul o'tkazish"], ['row', 'Muddati', '90 kun'], ['btn', 'Ruxsat berish']], "Nima ko'rinishini tanlaysiz"], ['Ruxsatlarim', [['row', '«Hisoblarim»', 'faol'], ['row', 'Qolgani', '74 kun'], ['note', "Ilova parolingizni bilmaydi."], ['btn', 'Bekor qilish']], "Istalgan payt to'xtatasiz"]], { more: '<b>Dasturchiga:</b> asosi OAuth 2.0 va aniq ruxsatlar: <code>accounts:read</code>, <code>payments:write</code>.' }),
    ] },
    { id: 'm7-l3', title: 'Blokcheyn', img: 'chain', cards: [
      nets('Bank va blokcheyn daftari', "G'oya bir xil: yozuvlar daftari. Ishonch boshqacha.", [['Bank', 'star', ['Bitta daftar, bitta tashkilot', 'Qonun himoya qiladi', "Xatoni tuzatsa bo'ladi"]], ['Blokcheyn', 'mesh', ['Daftar minglab kompyuterda', 'Matematika himoya qiladi', "Odatda qaytarib bo'lmaydi"]]]),
      tiles('To\'rtta tushuncha', "Yangiliklarda eng ko'p uchraydigan so'zlar.", [['coins', 'Stablecoin', "Qiymati odatda dollarga bog'langan token: USDT, USDC."], ['central', 'CBDC', 'Markaziy bank chiqaradigan raqamli pul.'], ['doc', 'Smart-kontrakt', 'Shart bajarilsa, o\'zi ishlaydigan dastur.'], ['key', 'Yopiq kalit', "Yo'qotsangiz, pulni ham yo'qotasiz. Hech kim tiklab bermaydi."]]),
      big('warning', 'Qonunni tekshiring', "O'zbekistonda kripto bilan faqat litsenziyali kompaniyalar orqali ishlanadi.", { more: "Bu dars texnologiyani tushunish uchun, investitsiya maslahati emas. Qoidalar o'zgarib turadi, amaldagisini rasmiy manbadan tekshiring." }),
    ] },
    { id: 'm7-l5', title: 'Aksiyalar', img: 'exchange', cards: [
      show('aksiya', "Aksiya sotib olish yo'li", 'Investordan zavodgacha va dividendgacha.'),
      vs('Kompaniyaga pul kerak', "Ikki yo'li bor: qarz olish yoki o'z ulushini sotish.", ['bank', 'Qarz', ['Qaytarish shart', "Foiz to'laydi", 'Zarar ko\'rsa ham']], ['exchange', 'Aksiya', ["Qaytarish yo'q", "Foydani bo'lishadi", "Foyda bo'lmasa, to'lamaydi"]]),
      book('Oddiy va imtiyozli aksiya', 'Biri ovoz beradi, ikkinchisi birinchi pul oladi.', ['Huquq', 'Oddiy', 'Imtiyozli'], [[['Yig\'ilishda ovoz', 'bor', "odatda yo'q"]], [['Dividend', "o'zgaradi", 'belgilangan']], [["To'lovda navbat", 'oxirgi', 'birinchi']]]),
      path("Bozor ishtirokchilari", 'Aksiya ham bank puli kabi: reyestrdagi yozuv.', 'msg', [['user', 'Investor', 'buyurtma beradi'], ['server', 'Broker', 'vositachi'], ['exchange', 'Birja', 'narx kelishiladi'], ['db', 'Depozitariy', 'egasini yozadi']], { more: "Pul va aksiya odatda savdodan 1–2 ish kuni keyin almashadi. Bozorni regulyator nazorat qiladi." }),
      tiles("Pul kimga tushishi", 'Birinchi va keyingi savdo boshqa-boshqa.', [['factory', 'Birinchi sotuv', "Pul kompaniyaga tushadi. Bu IPO."], ['swap', 'Keyingi savdolar', 'Pul aksiyani sotgan investorga tushadi, kompaniyaga emas.'], ['chart', 'Kompaniya narxi', 'Aksiya narxi × aksiyalar soni. Kapitalizatsiya deyiladi.']]),
      big('warning', 'Kafolatlangan daromad yo\'q', "Aksiya arzonlashi mumkin. «Kafolat» va'da qilinsa, bu firibgarlik.", { more: 'Bu dars investitsiya maslahati emas.' }),
    ] },
    { id: 'm7-l4', title: 'Yakuniy imtihon', img: 'yes', exam: true, cards: [
      big('yes', '12 ta savol, butun kurs bo\'yicha', "80% to'plasangiz, «Fintech arxitektori» nishonini olasiz."),
    ] },
  ],
};
