import { lab, show, seq, book, bars, graph, phone, term, fix, nets, duel, check, meter, C } from './cards.js';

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
      seq('Hamyondagi pulning joyi', "Ilovada raqam ko'rinadi, pul esa kompaniyaning bankdagi hisobida.", [['phone', 'Ilovangiz'], ['ledger', 'Kompaniya daftari'], ['bank', 'Bank']], [[0, 1, 'Balansim qancha'], [1, 0, "50 000 (faqat yozuv)", 'resp'], [2, 2, 'Haqiqiy pul shu yerda'], [1, 2, 'Daftar bilan solishtirish']]),
      fix('Beshta mashhur xizmat', 'Bosib, qisqacha bilib oling.', ['Muammo', 'Xizmat'], [['pos', "Do'konda terminal yo'q", "QR-to'lov", "Do'kon kodini skanerlaysiz, terminal kerak emas."], ['gift', 'Hozir pul yetmaydi', "Bo'lib to'lash (BNPL)", "Bo'lib to'laysiz, xizmat haqini do'kon beradi. (BNPL)"], ['phone', "Filialga borishga vaqt yo'q", 'Neobank', "Filiali yo'q, hammasi ilovada."], ['box', "Har ishga alohida ilova", 'Super-ilova', "To'lov, taksi, ovqat, kredit bitta ilovada."], ['key', "Bank xizmati kerak, litsenziya yo'q", 'BaaS', "Bank o'z litsenziyasi va tizimini boshqa kompaniyalarga API qilib beradi."]]),
      phone('Open Banking', "Hisobingizni boshqa ilova ko'rishini siz hal qilasiz.", [["Ruxsat so'rovi", [['note', "«Hisoblarim» ilovasi so'rayapti:"], ['on', "Qoldiqni ko'rish"], ['on', "Tarixni ko'rish"], ['off', "Pul o'tkazish"], ['row', 'Muddati', '90 kun'], ['btn', 'Ruxsat berish']], "Nima ko'rinishini tanlaysiz"], ['Ruxsatlarim', [['row', '«Hisoblarim»', 'faol'], ['row', 'Qolgani', '74 kun'], ['note', "Ilova parolingizni bilmaydi."], ['btn', 'Bekor qilish']], "Istalgan payt to'xtatasiz"]], { more: '<b>Dasturchiga:</b> asosi OAuth 2.0 va aniq ruxsatlar: <code>accounts:read</code>, <code>payments:write</code>.' }),
    ] },
    { id: 'm7-l3', title: 'Blokcheyn', img: 'chain', cards: [
      nets('Bank va blokcheyn daftari', "G'oya bir xil: yozuvlar daftari. Ishonch boshqacha.", [['Bank', 'star', ['Bitta daftar, bitta tashkilot', 'Qonun himoya qiladi', "Xatoni tuzatsa bo'ladi"]], ['Blokcheyn', 'mesh', ['Daftar minglab kompyuterda', 'Matematika himoya qiladi', "Odatda qaytarib bo'lmaydi"]]]),
      term("To'rtta tushuncha", "Yangiliklarda eng ko'p uchraydigan so'zlar.", [['USDT, USDC', "Stablecoin: dollarga bog'langan", '', 'Stablecoin', "Qiymati odatda dollarga bog'langan token: USDT, USDC."], ['CBDC', 'Markaziy bankning raqamli puli', '', 'CBDC', 'Markaziy bank chiqaradigan raqamli pul.'], ['if (shart) pay()', "Smart-kontrakt: o'zi ishlaydi", '', 'Smart-kontrakt', "Shart bajarilsa, o'zi ishlaydigan dastur."], ['private key', "Yopiq kalit: yo'qotmang", 'no', 'Yopiq kalit', "Yo'qotsangiz, pulni ham yo'qotasiz. Hech kim tiklab bermaydi."]]),
      check('Qonunni tekshiring', "O'zbekistonda kripto bilan faqat litsenziyali kompaniyalar orqali ishlanadi.", [["Kompaniyaning litsenziyasi bor"], ["Qoida rasmiy manbadan o'qildi"], ["Yopiq kalit faqat o'zingizda"], ["Yo'qotsangiz qiynalmaydigan summa"]], { more: "Bu dars texnologiyani tushunish uchun, investitsiya maslahati emas. Qoidalar o'zgarib turadi, amaldagisini rasmiy manbadan tekshiring." }),
    ] },
    { id: 'm7-l5', title: 'Aksiyalar', img: 'exchange', cards: [
      show('aksiya', "Aksiya sotib olish yo'li", 'Investordan zavodgacha va dividendgacha.'),
      duel('Kompaniyaga pul kerak', "Ikki yo'li bor: qarz olish yoki o'z ulushini sotish.", ['bank', 'Qarz'], ['exchange', 'Aksiya'], [['Qaytarish', 'shart', "yo'q"], ["Nima to'laydi", 'foiz', 'foydadan ulush'], ["Foyda bo'lmasa", "baribir to'laydi", "to'lamaydi"]]),
      book('Oddiy va imtiyozli aksiya', 'Biri ovoz beradi, ikkinchisi birinchi pul oladi.', ['Huquq', 'Oddiy', 'Imtiyozli'], [[['Yig\'ilishda ovoz', 'bor', "odatda yo'q"]], [['Dividend', "o'zgaradi", 'belgilangan']], [["To'lovda navbat", 'oxirgi', 'birinchi']]]),
      seq('Bozor ishtirokchilari', 'Aksiya ham bank puli kabi: reyestrdagi yozuv.', [['user', 'Investor'], ['server', 'Broker'], ['exchange', 'Birja'], ['db', 'Depozitariy']], [[0, 1, 'Buyurtma'], [1, 2, 'Buyurtma'], [2, 2, 'Narx kelishildi'], [2, 3, 'Savdo natijasi'], [3, 3, 'Yangi egasini yozadi'], [1, 0, 'Aksiya sizniki', 'resp']], { more: 'Pul va aksiya odatda savdodan 1–2 ish kuni keyin almashadi. Bozorni regulyator nazorat qiladi.' }),
      graph('Pul kimga tushishi', 'Birinchi va keyingi savdo boshqa-boshqa.', [['k', 0, 0, 'Kompaniya', 'birinchi sotuv, IPO', '', 'Pul kompaniyaga tushadi. Bu IPO.', 'factory'], ['a', 1, 0, '1-investor', 'keyin sotadi', '', 'Pul aksiyani sotgan investorga tushadi, kompaniyaga emas.', 'person'], ['b', 2, 0, '2-investor', 'undan oladi', '', null, 'user'], ['c', 1, 1, 'Kapitalizatsiya', 'narx × aksiyalar soni', 'wait', 'Aksiya narxi × aksiyalar soni. Kapitalizatsiya deyiladi.']], [['a', 'k', 'pul'], ['b', 'a', 'pul']]),
      phone("Kafolatlangan daromad yo'q", "Aksiya arzonlashi mumkin. «Kafolat» va'da qilinsa, bu firibgarlik.", [['Reklama', [['them', 'Oyiga 30% daromad! 100% kafolat!'], ['them', "Do'stingizni olib keling, bonus oling."], ['no', 'Piramida belgisi']], 'Firibgarlik'], ['Halol broker', [['row', 'Aksiya narxi', "o'zgaradi"], ['row', 'Dividend', "bo'lmasligi mumkin"], ['note', "Pulning bir qismini yo'qotishingiz mumkin."], ['ok', 'Xavf ochiq aytilgan']], 'Haqiqiy investitsiya']], { more: 'Bu dars investitsiya maslahati emas.' }),
    ] },
    { id: 'm7-l4', title: 'Yakuniy imtihon', img: 'yes', exam: true, cards: [
      meter("12 ta savol, butun kurs bo'yicha", "80% to'plasangiz, «Fintech arxitektori» nishonini olasiz.", [['Nishon uchun kerak', 80, "80%: 12 tadan 10 ta to'g'ri javob"]]),
    ] },
  ],
};
