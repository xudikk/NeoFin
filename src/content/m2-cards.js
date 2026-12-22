import { big, tiles, vs, path, parts, code, lab, show, seq, time, stack, term, C } from './cards.js';

export default {
  id: 'm2', title: "Karta va o'tkazmalar",
  lessons: [
    { id: 'm2-l1', title: 'Karta nimadan iborat?', img: 'card', cards: [
      big('key', 'Karta pul emas, kalit', "Karta yo'qolsa, pul yo'qolmaydi. Bank yangi kalit beradi."),
      { v: 'plastic', h: 'Kartani bosib ko\'ring', say: 'Har bir belgining o\'z vazifasi bor.' },
      parts("Karta raqamining bo'laklari", "Raqam tasodifiy emas: har bo'lagining ma'nosi bor.", [['8600 49', 'BIN', "Qaysi bank va qaysi to'lov tizimi. So'rov shunga qarab kerakli bankka boradi."], ['54 1234 567', 'Tartib raqami', 'Bank ichida aynan shu kartaning raqami.'], ['9', 'Nazorat raqami', "Yozishdagi xatoni topish uchun. Luhn algoritmi bilan hisoblanadi."]], { more: "Boshlanishi: 8600 Uzcard, 9860 Humo, 4 Visa, 51–55 Mastercard. Uzunligi odatda 16 ta raqam." }),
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
      tiles("Karta turlari", 'Kartalar bir xil ko\'rinadi, lekin manbai boshqa.', [['coins', 'Debet', "O'zingizning pulingizdan."], ['bank', 'Kredit', "Bankning pulidan. Imtiyozli davrdan keyin foiz qo'shiladi."], ['phone', 'Virtual', "Plastik yo'q, faqat raqam. Internet xaridlari uchun qulay."], ['cards', 'Qo\'sh brend', 'Bitta kartada milliy va xalqaro tizim.']]),
    ] },
    { id: 'm2-l2', title: "To'lovda kim nima qiladi?", img: 'hub', cards: [
      show('karta', 'Karta ortidagi tomonlar', "Bir to'lovda bir necha tashkilot ishlaydi."),
      tiles("To'lov ishtirokchilari", 'Bosing va vazifasini bilib oling.', [['bank', 'Emitent', "Kartani chiqargan bank. «Ha» yoki «yo'q»ni u aytadi."], ['pos', 'Ekvayer', "Do'konning banki. Terminal beradi va do'kon pulini o'tkazadi."], ['hub', 'Protsessing', 'Banklar orasida xabar yetkazadi. Uzcard va Humo markazlari.'], ['globe', "To'lov tizimi", 'Qoidalar va brend egasi: Visa, Mastercard.'], ['server', "To'lov ilovasi", "Do'kon va odamlarga qulay xizmat beradi: Payme, Click kabi."], ['central', 'Markaziy bank', "Banklar orasidagi haqiqiy pulni ko'chiradi."]], { more: "Kompaniya nomlari faqat misol uchun. Ichki tuzilishi farq qilishi mumkin." }),
      vs('Xabar va pul alohida yuradi', 'Fintechni tushunishning kaliti shu.', ['letter', 'Xabar', ['Soniyalarda yetadi', '«150 000 yeching»', 'Siz faqat shuni ko\'rasiz']], ['cash', 'Pul', ["Keyinroq ko'chadi", 'Banklar orasida', 'Kun oxirida jamlanib']], { more: "Pochtaga o'xshaydi: xat tez yetadi, posilka esa keyin yirik mashinada boradi." }),
    ] },
    { id: 'm2-l3', title: 'Kartadan kartaga', img: 'cards', cards: [
      show(['p2p', 'p2p-declined'], "150 000 so'm Alidan Valiga", "To'liq yo'lni ko'ring, keyin pul yetmagan holatni solishtiring."),
      path('Uchta muhim payt', "Avval ruxsat, keyin hisob, oxirida pul.", null, [['yes', 'Ruxsat', 'pul bloklanadi'], ['calendar', 'Kliring', 'kim kimga qarz'], ['central', 'Hisob-kitob', "pul ko'chadi"]]),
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
