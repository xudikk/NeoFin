import { big, tiles, vs, path, lab, show } from './cards.js';

export default {
  id: 'm1', title: 'Pul va bank',
  lessons: [
    { id: 'm1-l1', title: 'Pul nima?', img: 'coins', cards: [
      path("Puldan oldin qanday bo'lgan?", "Sizga qo'y kerak, qo'y egasiga esa etik. Almashish qiyin edi.", null, [['=🌾', "Sizda bug'doy"], ['=🐑', "Unda qo'y"], ['=👢', 'Unga etik kerak']], { more: "Shuning uchun <b>pul</b> paydo bo'ldi: hamma qabul qiladigan, istalgan narsaga almashadigan vosita." }),
      big('cash', 'Pul bu kelishuv', "Qog'ozning o'zi arzon. Uning qiymati bor, chunki hamma uni qabul qiladi.", { more: "So'm oltin bilan ta'minlanmagan. Uni Markaziy bank chiqaradi va qiymatini himoya qiladi. Bunday pul <b>fiat pul</b> deyiladi." }),
      tiles('Pul uchta ish qiladi', 'Har birini bosib ko\'ring.', [['shop', "To'laydi", 'Non, kiyim, xizmat sotib olasiz.'], ['scales', "O'lchaydi", "«Bu telefon 3 million turadi» deya olasiz: hamma narsaning narxi bir xil birlikda."], ['safe', 'Saqlaydi', 'Bugun ishlab topasiz, ertaga sarflaysiz.']]),
      vs('Naqd va kartadagi pul', "Kartadagi pul seyfda yotmaydi. U bank daftaridagi yozuv.", ['cash', 'Naqd pul', ["Qo'lingizda turadi", 'Markaziy bank chiqargan', "Yo'qolsa, qaytmaydi"]], ['ledger', 'Kartadagi pul', ['Bank daftaridagi yozuv', 'Bankning sizga qarzi', "Karta yo'qolsa, pul joyida"]], { more: "Mahalla do'konidagi nasiya daftarini eslang: «Ali aka 50 000 haqdor». Bank ham shunday daftar yuritadi, faqat millionlab odam uchun." }),
    ] },
    { id: 'm1-l2', title: 'Bank qanday pul topadi?', img: 'bank', cards: [
      path("Bank pulni arzon olib, qimmat beradi", "18% ga oladi, 26% ga beradi. Farqi bankniki.", 'money', [['people', 'Omonatchilar', '18% oladi'], ['bank', 'Bank', '8% farq'], ['house', 'Qarz oluvchilar', "26% to'laydi"]]),
      tiles("To'rtta daromad manbai", 'Eng kattasi birinchisi.', [['scales', 'Foiz farqi', "Kredit foizi bilan omonat foizi orasidagi farq. Asosiy daromad."], ['swap', 'Komissiya', "O'tkazma, karta xizmati, kassa."], ['globe', 'Valyuta', 'Dollarni arzonroq olib, qimmatroq sotadi. Bu farq spred deyiladi.'], ['pos', "Karta to'lovlari", "Har bir xariddan do'kon to'laydigan ulush: interchange."]]),
      lab('fx', "Valyutadan qancha ishlaydi?", "Spredni suring va yo'qotishingizni kuzating."),
      lab('multiplier', 'Bank yangi pul yaratadi', "«Keyingi bank»ni bosing: 1 million qanday ko'payadi?", { more: "Bank kredit berganda boshqa mijozning pulini olmaydi. Qarz oluvchi hisobiga <b>yangi yozuv</b> qiladi. Uni majburiy zaxira va kapital talabi cheklaydi." }),
      big('warning', "Hamma birdan pulini so'rasa-chi?", "Hech bir bank birdaniga to'lay olmaydi: pul kreditlarda ishlayapti.", { more: "Bu <b>bank vahimasi</b> deyiladi. Shuning uchun davlat omonatlarni kafolatlaydi, Markaziy bank esa banklarni nazorat qiladi." }),
      tiles('Markaziy bank: banklarning banki', "U odamlar bilan emas, banklar bilan ishlaydi.", [['cash', 'Pul chiqaradi', "Naqd so'mni faqat u chiqaradi."], ['chart', 'Asosiy stavka', 'Banklar uchun pulning narxi. Oshsa, kreditlar qimmatlashadi va narxlar sekinroq o\'sadi.'], ['doc', 'Litsenziya beradi', "Kim bank bo'la olishini hal qiladi va tekshiradi."], ['swap', "Banklar pulini ko'chiradi", "Har bir bankning u yerda korrespondent hisobi bor. Banklar bir-biriga shu orqali to'laydi."]]),
    ] },
    { id: 'm1-l3', title: 'Bankning daftari', img: 'ledger', cards: [
      show('same-bank', "Bir bank ichida o'tkazma", "Pul bankdan chiqmaydi: daftarda ikki yozuv o'zgaradi."),
      vs('Har bir amal ikki marta yoziladi', "Bir joydan ayrilsa, boshqa joyga qo'shiladi. 500 yillik qoida.", ['no', 'Ali: −200 000', ['Hisobi kamaydi', 'Bank tilida: debet']], ['yes', 'Vali: +200 000', ["Hisobi ko'paydi", 'Bank tilida: kredit']], { more: "Bu qoida <b>ikki tomonlama yozuv</b> (double-entry) deyiladi, uni 1494-yilda Luka Pacholi tasvirlagan. Mijoz hisobi bank uchun qarz, shuning uchun u kamaysa debet, ko'paysa kredit bo'ladi." }),
      tiles('Daftarning uch qismi', 'Aktivlar = Majburiyatlar + Kapital. Doim teng.', [['house', 'Aktivlar', "Bankka tegishli narsalar: kassadagi naqd, bergan kreditlari, Markaziy bankdagi puli."], ['people', 'Majburiyatlar', "Bankning boshqalarga qarzi: mijozlar hisoblari va omonatlar."], ['safe', 'Kapital', "Egalarining puli va to'plangan foyda."]]),
      lab('ledger', 'Daftarni buzib ko\'ring', "Amallarni bosing, oxirida «Xatoli kod»ni sinang."),
      big('doc', "Xato o'chirilmaydi", "Yozuvni o'chirmaydi va tuzatmaydi. Teskari yozuv qo'shiladi.", { more: "Teskari yozuv <b>storno</b> deyiladi. Shunda tarix saqlanadi va pul qayerdan kelganini doim topish mumkin." }),
    ] },
  ],
};
