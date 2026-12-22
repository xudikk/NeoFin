import { big, tiles, vs, path, parts, lab, show } from './cards.js';

export default {
  id: 'm4', title: "Banklararo va xalqaro to'lovlar",
  lessons: [
    { id: 'm4-l1', title: "Kompaniyalar qanday to'laydi?", img: 'factory', cards: [
      path('Karta emas, hisob raqam', "Soliq, oylik, tovar uchun to'lov: hammasi hisobdan hisobga.", 'money', [['factory', 'Kompaniya A'], ['bank', 'Bank 1'], ['central', 'Markaziy bank'], ['bank', 'Bank 2'], ['factory', 'Kompaniya B']], { more: "Bank 1 ning Markaziy bankdagi hisobi kamayadi, Bank 2 niki ko'payadi." }),
      parts('20 xonali raqamda nima bor?', "Hisob turi va valyuta raqamning ichida yozilgan.", [['20208', 'Hisob turi', "Masalan, korxonaning asosiy hisobi."], ['000', 'Valyuta', "000 so'm, 840 dollar, 978 evro."], ['9', 'Nazorat raqami', 'Xatoni topish uchun.'], ['00123456001', 'Mijoz raqami', "Bank ichidagi takrorlanmas qism."]], { more: "Tuzilishi soddalashtirilgan. Yonida bankning 5 xonali kodi (MFO) ham yoziladi." }),
      vs('Ikki xil yo\'l', "Kattasi darhol va alohida, maydalari jamlanib ketadi.", ['cash', 'RTGS', ["Har to'lov alohida", 'Darhol', 'Katta summalar']], ['calendar', 'Kliring', ["To'lovlar jamlanadi", "Faqat farqi ko'chadi", 'Kichik summalar']], { more: "Uchinchi yo'l: <b>tezkor to'lov tizimlari</b>. Telefon raqami yoki QR orqali, kecha-yu kunduz, soniyalarda ishlaydi." }),
    ] },
    { id: 'm4-l2', title: 'SWIFT', img: 'dish', cards: [
      show('swift', 'Pul chegaradan o\'tmaydi', "Faqat xabar o'tadi. Pul vositachi bankdagi yozuvlarda ko'chadi."),
      path('Ikki do\'st misoli', '«Unga 100 evro ber, senga Toshkentda qaytaraman».', 'msg', [['person', 'Ali', 'Toshkent'], ['=📞', "Qo'ng'iroq", 'SWIFT xabari'], ['person', 'Hans', 'Berlin'], ['cash', '100 evro', "do'stiga berildi"]], { more: "Ali Hansda oldindan pul qoldirgan. Banklarda bu <b>nostro hisob</b> deyiladi." }),
      vs('Nostro va vostro', 'Bitta hisob, ikki tomondan qaralgan.', ['bank', "Nostro: «bizniki»", ["O'zbek bank aytadi", '«Frankfurtdagi pulimiz»']], ['central', 'Vostro: «sizniki»', ['Frankfurt banki aytadi', "«O'zbek bankning puli»"]]),
      parts('IBAN qanday o\'qiladi?', 'Xalqaro hisob raqami: birinchi ikki harf davlat.', [['DE', 'Davlat', 'Germaniya.'], ['89', 'Nazorat raqami', "Xatoni topadi (mod 97 usuli)."], ['3704 0044', 'Bank', 'Qaysi bank ekani.'], ['0532 0130 00', 'Hisob', 'Mijozning hisob raqami.']]),
      tiles("Komissiyani kim to'laydi?", "To'lov topshirig'ida uch harf bilan yoziladi.", [['=OUR', 'Yuboruvchi', "Hammasini yuboruvchi to'laydi, oluvchiga to'liq summa yetadi."], ['=SHA', "Bo'lishib", "Har kim o'z bankiga to'laydi."], ['=BEN', 'Oluvchi', "Komissiya yetib boradigan summadan ayiriladi."]], { more: "Xabar formatlari: eski <b>MT103</b> va yangi <b>pacs.008</b> (ISO 20022)." }),
    ] },
    { id: 'm4-l3', title: 'Valyuta', img: 'globe', cards: [
      path("Chet elda so'm karta bilan to'lash", "Har bir almashtirishda ozgina farq yo'qotasiz.", 'money', [['=₺', '1 000 lira', "do'kon narxi"], ['=$', 'Dollar', "to'lov tizimi"], ['=🇺🇿', "So'm", 'kartangizdan']], { more: "To'lov kuni va yakuniy hisob kuni orasida kurs ham o'zgarishi mumkin. Shuning uchun yechilgan summa biroz farq qiladi." }),
      lab('fx', 'Bank kursda qancha oladi?', "Spredni 0 dan 5% gacha suring."),
      tiles("Chet elga yuborish yo'llari", 'Tezligi va zanjiri har xil.', [['dish', 'SWIFT', "Vositachi banklar zanjiri. 1–5 kun."], ['people', "Pul o'tkazma tizimi", 'Ikki davlatdagi agentlar orqali. Daqiqalar.'], ['cards', 'Kartadan kartaga', "To'lov tizimi orqali. Daqiqalar."], ['chain', 'Stablecoin', "Blokcheyn orqali. Daqiqalar, lekin qonun va xavflarni hisobga olish kerak."]]),
      big('clock', 'Kurs 30 soniyaga muzlatiladi', "Foydalanuvchi ko'rgan kurs bilan yechilgan kurs bir xil bo'lsin.", { dev: true, more: "Har bir amalda kursni ham saqlang: <code>rate_id</code> va vaqti. Muddat o'tsa, yangi kurs olib, qayta tasdiqlating." }),
    ] },
  ],
};
