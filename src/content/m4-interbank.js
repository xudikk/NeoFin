import { tiles, vs, path, parts, lab, show, stack, phone, C } from './cards.js';

export default {
  id: 'm4', title: "Banklararo va xalqaro to'lovlar",
  lessons: [
    { id: 'm4-l1', title: "Kompaniyalar qanday to'laydi?", img: 'factory', cards: [
      path('Karta emas, hisob raqam', "Soliq, oylik, tovar uchun to'lov: hammasi hisobdan hisobga.", 'money', [['factory', 'Kompaniya A'], ['bank', 'Bank 1'], ['central', 'Markaziy bank'], ['bank', 'Bank 2'], ['factory', 'Kompaniya B']], { more: "Bank 1 ning Markaziy bankdagi hisobi kamayadi, Bank 2 niki ko'payadi." }),
      parts("20 xonali hisob raqam", "Hisob turi va valyuta raqamning ichida yozilgan.", [['20208', 'Hisob turi', "Masalan, korxonaning asosiy hisobi."], ['000', 'Valyuta', "000 so'm, 840 dollar, 978 evro."], ['9', 'Nazorat raqami', 'Xatoni topish uchun.'], ['00123456001', 'Mijoz raqami', "Bank ichidagi takrorlanmas qism."]], { more: "Tuzilishi soddalashtirilgan. Yonida bankning 5 xonali kodi (MFO) ham yoziladi." }),
      vs('Ikki xil yo\'l', "Kattasi darhol va alohida, maydalari jamlanib ketadi.", ['cash', 'RTGS', ["Har to'lov alohida", 'Darhol', 'Katta summalar']], ['calendar', 'Kliring', ["To'lovlar jamlanadi", "Faqat farqi ko'chadi", 'Kichik summalar']], { more: "Uchinchi yo'l: <b>tezkor to'lov tizimlari</b>. Telefon raqami yoki QR orqali, kecha-yu kunduz, soniyalarda ishlaydi." }),
    ] },
    { id: 'm4-l2', title: 'SWIFT', img: 'dish', cards: [
      show('swift', 'Pul chegaradan o\'tmaydi', "Faqat xabar o'tadi. Pul vositachi bankdagi yozuvlarda ko'chadi."),
      path('Ikki do\'st misoli', '«Unga 100 evro ber, senga Toshkentda qaytaraman».', 'msg', [['person', 'Ali', 'Toshkent'], ['=📞', "Qo'ng'iroq", 'SWIFT xabari'], ['person', 'Hans', 'Berlin'], ['cash', '100 evro', "do'stiga berildi"]], { more: "Ali Hansda oldindan pul qoldirgan. Banklarda bu <b>nostro hisob</b> deyiladi." }),
      vs('Nostro va vostro', 'Bitta hisob, ikki tomondan qaralgan.', ['bank', "Nostro: «bizniki»", ["O'zbek bank aytadi", '«Frankfurtdagi pulimiz»']], ['central', 'Vostro: «sizniki»', ['Frankfurt banki aytadi', "«O'zbek bankning puli»"]]),
      parts("IBANning bo'laklari", 'Xalqaro hisob raqami: birinchi ikki harf davlat.', [['DE', 'Davlat', 'Germaniya.'], ['89', 'Nazorat raqami', "Xatoni topadi (mod 97 usuli)."], ['3704 0044', 'Bank', 'Qaysi bank ekani.'], ['0532 0130 00', 'Hisob', 'Mijozning hisob raqami.']]),
      stack("Komissiyani to'lash usullari", "To'lov topshirig'ida uch harf bilan yoziladi.", [['OUR', [['yuboruvchidan', 20, '20 €', C.gold, "Hammasini yuboruvchi to'laydi, oluvchiga to'liq summa yetadi."], ['Hans oladi', 100, '100 €', C.green]]], ['SHA', [["bo'lishib", 20, '20 €', C.gold, "Har kim o'z bankiga to'laydi."], ['Hans oladi', 90, '90 €', C.green]]], ['BEN', [['oluvchidan', 20, '20 €', C.gold, 'Komissiya yetib boradigan summadan ayiriladi.'], ['Hans oladi', 80, '80 €', C.green]]]], { more: 'Xabar formatlari: eski <b>MT103</b> va yangi <b>pacs.008</b> (ISO 20022).' }),
    ] },
    { id: 'm4-l3', title: 'Valyuta', img: 'globe', cards: [
      path("Chet elda so'm karta bilan to'lash", "Har bir almashtirishda ozgina farq yo'qotasiz.", 'money', [['=₺', '1 000 lira', "do'kon narxi"], ['=$', 'Dollar', "to'lov tizimi"], ['=🇺🇿', "So'm", 'kartangizdan']], { more: "To'lov kuni va yakuniy hisob kuni orasida kurs ham o'zgarishi mumkin. Shuning uchun yechilgan summa biroz farq qiladi." }),
      lab('fx', "Bankning kursdagi ulushi", "Spredni 0 dan 5% gacha suring."),
      tiles("Chet elga yuborish yo'llari", 'Tezligi va zanjiri har xil.', [['dish', 'SWIFT', "Vositachi banklar zanjiri. 1–5 kun."], ['people', "Pul o'tkazma tizimi", 'Ikki davlatdagi agentlar orqali. Daqiqalar.'], ['cards', 'Kartadan kartaga', "To'lov tizimi orqali. Daqiqalar."], ['chain', 'Stablecoin', "Blokcheyn orqali. Daqiqalar, lekin qonun va xavflarni hisobga olish kerak."]]),
      phone('Kurs 30 soniyaga muzlatiladi', "Foydalanuvchi ko'rgan kurs bilan yechilgan kurs bir xil bo'lsin.", [['Ayirboshlash', [['field', 'Berasiz', "1 280 000 so'm"], ['field', 'Olasiz', '$100'], ['row', 'Kurs', '12 800'], ['row', 'Amal qiladi', '0:24'], ['btn', 'Tasdiqlash']], 'Kurs ushlab turilibdi'], ['Ayirboshlash', [['no', 'Kurs muddati tugadi'], ['field', 'Berasiz', "1 281 500 so'm"], ['row', 'Yangi kurs', '12 815'], ['btn', 'Qayta tasdiqlash']], '30 soniyadan keyin']], { dev: true, more: "Har bir amalda kursni ham saqlang: <code>rate_id</code> va vaqti. Muddat o'tsa, yangi kurs olib, qayta tasdiqlating." }),
    ] },
  ],
};
