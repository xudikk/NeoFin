import { code, lab, show, seq, time, stack, lanes, graph, term, ruler, minis, C } from './cards.js';

export default {
  id: 'm2', title: "Karta va o'tkazmalar",
  lessons: [
    { id: 'm2-l1', title: 'Karta nimadan iborat?', img: 'card', cards: [
      graph('Karta pul emas, kalit', "Karta yo'qolsa, pul yo'qolmaydi. Bank yangi kalit beradi.", [['a', 0, 0, 'Eski karta', "yo'qoldi, bloklandi", 'no'], ['b', 0, 1, 'Yangi karta', 'yangi kalit', 'ok'], ['c', 1, 0.5, 'Bankdagi hisob', 'pul joyida', '', null, 'safe']], [['a', 'c', 'kirolmaydi', 'no'], ['b', 'c', 'ochadi']]),
      { v: 'plastic', h: 'Kartani bosib ko\'ring', say: 'Har bir belgining o\'z vazifasi bor.' },
      ruler("Karta raqamining bo'laklari", "Raqam tasodifiy emas: har bo'lagining ma'nosi bor.", [['8600 49', 'BIN', "Qaysi bank va qaysi to'lov tizimi. So'rov shunga qarab kerakli bankka boradi."], ['54 1234 567', 'Tartib raqami', 'Bank ichida aynan shu kartaning raqami.'], ['9', 'Nazorat raqami', 'Yozishdagi xatoni topish uchun. Luhn algoritmi bilan hisoblanadi.']], { more: 'Boshlanishi: 8600 Uzcard, 9860 Humo, 4 Visa, 51–55 Mastercard. Uzunligi odatda 16 ta raqam.' }),
      lab('luhn', 'Luhn algoritmini sinang', "Bitta raqamni o'zgartiring: xato darhol topiladi."),
      code('Luhn algoritmi kodda', "Uch qadam: ikkilantir, 9 ni ayir, qo'sh.", `function isValidCard(pan) {
  let sum = 0;
  const digits = pan.replace(/\\D/g, '').split('').reverse().map(Number);

  digits.forEach((d, i) => {
    if (i % 2 === 1) {
      d = d * 2;
      if (d > 9) d = d - 9;
    }
    sum += d;
  });

  return digits.length >= 13 && sum % 10 === 0;
}

isValidCard('8600 4954 1234 5679'); // true
isValidCard('8600 4954 1234 5678'); // false`, [[3, 3, "Faqat raqamlarni qoldiramiz va oxiridan boshlaymiz."], [6, 9, "Har ikkinchi raqamni ikkilantiramiz. 9 dan katta chiqsa, 9 ni ayiramiz."], [10, 13, "Hammasini qo'shamiz. Yig'indi 10 ga qoldiqsiz bo'linsa, raqam to'g'ri yozilgan."], [16, 17, "Oxirgi raqam 8 bo'lsa, yig'indi 69 chiqadi va xato topiladi. 9 bo'lsa, 70."]], { more: "Luhn firibgardan himoya qilmaydi, faqat yozuv xatosini topadi. To'g'ri raqamni istalgan odam yasay oladi." }),
      minis('Karta turlari', "Kartalar bir xil ko'rinadi, lekin manbai boshqa.", [['Debet', "O'z pulingiz", '#0b5c50', "O'zingizning pulingizdan."], ['Kredit', 'Bankning puli', '#7a2f2f', "Bankning pulidan. Imtiyozli davrdan keyin foiz qo'shiladi."], ['Virtual', "Plastik yo'q", '#4b3a8c', "Plastik yo'q, faqat raqam. Internet xaridlari uchun qulay."], ["Qo'sh brend", 'Milliy va xalqaro', '#1f4f8f', 'Bitta kartada milliy va xalqaro tizim.']]),
    ] },
    { id: 'm2-l2', title: "To'lovda kim nima qiladi?", img: 'hub', cards: [
      show('karta', 'Karta ortidagi tomonlar', "Bir to'lovda bir necha tashkilot ishlaydi."),
      graph("To'lov ishtirokchilari", 'Bosing va vazifasini bilib oling.', [['app', 0, 0, "To'lov ilovasi", '', '', "Do'kon va odamlarga qulay xizmat beradi: Payme, Click kabi.", 'server'], ['sch', 2, 0, "To'lov tizimi", '', '', 'Qoidalar va brend egasi: Visa, Mastercard.', 'globe'], ['acq', 0, 1, 'Ekvayer', '', '', "Do'konning banki. Terminal beradi va do'kon pulini o'tkazadi.", 'pos'], ['hub', 1, 1, 'Protsessing', '', '', 'Banklar orasida xabar yetkazadi. Uzcard va Humo markazlari.', 'hub'], ['iss', 2, 1, 'Emitent', '', '', "Kartani chiqargan bank. «Ha» yoki «yo'q»ni u aytadi.", 'bank'], ['cb', 1, 2, 'Markaziy bank', '', '', "Banklar orasidagi haqiqiy pulni ko'chiradi.", 'central']], [['app', 'hub'], ['acq', 'hub', "so'rov"], ['hub', 'iss', "so'rov"], ['sch', 'hub', 'qoida'], ['hub', 'cb']], { more: 'Kompaniya nomlari faqat misol uchun. Ichki tuzilishi farq qilishi mumkin.' }),
      time('Xabar va pul alohida yuradi', 'Fintechni tushunishning kaliti shu.', [[0, 'Soniyalar', "Xabar yetdi: «150 000 yeching»"], [30, 'Darhol', "Siz «Bajarildi»ni ko'rasiz"], [100, 'Kun oxiridan keyin', "Pul banklar orasida ko'chdi", 'ok']], [[0, 12, 'xabar', C.blue], [12, 100, "pul hali ko'chmagan, jamlanyapti", C.gold]], { more: "Pochtaga o'xshaydi: xat tez yetadi, posilka esa keyin yirik mashinada boradi." }),
    ] },
    { id: 'm2-l3', title: 'Kartadan kartaga', img: 'cards', cards: [
      show(['p2p', 'p2p-declined'], "150 000 so'm Alidan Valiga", "To'liq yo'lni ko'ring, keyin pul yetmagan holatni solishtiring."),
      lanes('Uchta muhim payt', 'Avval ruxsat, keyin hisob, oxirida pul.', ['Ali va Vali', 'Banklar'], 'Pul holati', [[1, 'Ruxsat berildi: bloklandi', 'band'], [0, '«Bajarildi» chiqdi', 'band'], [1, 'Kliring: kim kimga qarz', 'band'], [1, 'Hisob-kitob', "ko'chdi", 'ok']]),
      term('Bank javobi ikki raqamda', 'Kod dasturlar uchun, yonidagi gap esa foydalanuvchi uchun.', [['00', 'Ruxsat', 'ok', 'Ruxsat', '«Bajarildi»'], ['51', 'Pul yetmaydi', 'no', 'Pul yetmaydi', "«Kartada mablag' yetarli emas»"], ['54', "Muddati o'tgan", 'no', "Muddati o'tgan", '«Karta muddati tugagan»'], ['55', 'PIN xato', 'no', 'PIN xato', "«PIN kod noto'g'ri»"], ['61', 'Limit', 'no', 'Limit', '«Limitdan oshib ketdi»'], ['91', "Javob yo'q", 'no', "Javob yo'q", '«Bank vaqtincha javob bermayapti»']], { more: "Yana: 05 bank sababini aytmasdan rad etdi, 14 karta raqami noto'g'ri." }),
      seq("Javob kelmasa, natija noma'lum", "Noma'lum. Qayta yechmang, avval holatini so'rang.", [['phone', 'Ilova'], ['bank', 'Bank']], [[0, 1, "150 000 so'm yeching"], [1, 1, 'Pul yechildi'], [1, 0, "Javob yo'lda yo'qoldi", 'no'], [0, 0, "UNKNOWN: natija noma'lum"], [0, 1, "Shu to'lovning holatini ayting"], [1, 0, 'Bajarilgan', 'resp']], { dev: true, more: "91 yoki timeout eng xavfli holat: pul yechilgan ham, yechilmagan ham bo'lishi mumkin. Bazada <code>FAILED</code> emas, <code>UNKNOWN</code> deb belgilang va status so'rovi yoki reversal bilan aniqlang." }),
    ] },
    { id: 'm2-l4', title: 'Banklar qanday hisoblashadi?', img: 'calendar', cards: [
      time("Bir to'lovning uch bosqichi", "Pul faqat oxirgi bosqichda ko'chadi.", [[0, 'Soniyalar', "Avtorizatsiya: bank ruxsat berdi"], [55, 'Kun oxiri', 'Kliring: kim kimga qarz'], [100, 'Shu yoki ertasi kun', "Hisob-kitob: pul ko'chdi", 'ok']], [[0, 55, 'pul band', C.gold], [55, 100, 'banklar hisoblashadi', C.violet]], { more: 'Hisob-kitob kuni <b>T+0</b> (shu kuni) yoki <b>T+1</b> (ertasi kuni) deb yoziladi.' }),
      stack("Bloklangan pul o'zgarishi mumkin", 'Mehmonxona $200 bloklaydi, chiqishda $150 oladi.', [['Kirishda', [['bloklandi', 200, '$200', C.gold]]], ['Chiqishda', [["bo'shadi", 50, '$50', C.grey], ['yechildi', 150, '$150', C.green]]]], { more: "Bloklash (<b>hold</b>) muddati odatda 7–30 kun. Do'kon yakuniy summani yubormasa, bank uni o'zi ochadi." }),
      seq("Netting: faqat farqi ko'chadi", "A dan B ga 100, B dan A ga 70. Demak, faqat 30 ko'chadi.", [['bank', 'Bank A'], ['bank', 'Bank B']], [[0, 1, 'Qarzi: 100', 'resp'], [1, 0, 'Qarzi: 70', 'resp'], [0, 1, "Ko'chadigan pul: 100 − 70 = 30", 'money']]),
      lab('netting', "O'zingiz hisoblab ko'ring", "Olgan pulidan bergan pulini ayiring: + yoki − chiqadi."),
    ] },
  ],
};
