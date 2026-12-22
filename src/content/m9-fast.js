// 9-modulning qo'shimcha darslari: tezkor to'lovlar, UzQR, elektron hamyon. Tartibi m9-integration.js da.
// O'zbekiston qoidalari 2026-12 holatiga ko'ra: AV 3930 (telefon raqami, kun.uz 2026-08-26), AV 3817 (UzQR, kun.uz 2026-07-03), AV 3231 (elektron pul, lex.uz/acts/-4803632).
// Ulushlar (0,65%) matbuotdan. O'zgarsa, shu yerni, izoh.js va quiz.js ni yangilang.
import { tiles, vs, path, share, lab, code } from './cards.js';

export const instant = { id: 'm9-l7', title: "Tezkor to'lovlar (IPS)", img: 'clock', cards: [
  path('Hisobdan hisobga, soniyalarda', "Pul banklar orasida ham darhol ko'chadi, kun oxirini kutmaydi.", 'money', [['person', 'Ali', "telefon raqamini yozadi"], ['bank', 'Ali banki', 'pulni ayiradi'], ['central', "Tezkor to'lovlar tizimi", "darhol ko'chiradi"], ['bank', 'Vali banki', 'hisobiga yozadi']], { more: "Bunday tizim dunyoda <b>IPS</b> (Instant Payment System) deyiladi. O'zbekistonda uni Markaziy bank yuritadi: Tezkor to'lovlar tizimi. Mobil ilova orqali o'tkazma kecha-yu kunduz, dam olish kunlari ham ishlaydi." }),
  path('Telefon raqamidan hisobgacha', "Raqam pul saqlamaydi, u faqat hisobni topib beradi.", 'msg', [['phone', 'Raqam', '+998 90 …'], ['db', "Bog'lanish", 'qaysi banklarda'], ['bank', 'Bank tanlanadi', 'Ali tanlaydi'], ['person', "Ism ko'rinadi", 'Vali Valiyev'], ['yes', 'Tasdiq', "pul jo'naydi"]], { more: "Oluvchi avval o'z bankining ilovasida raqamini hisobiga <b>bog'lab qo'yadi</b>. Tasdiqlashdan oldin yuboruvchiga summa, oluvchining ismi, banki va komissiya ko'rsatiladi. Komissiyani har bir bank o'zi belgilaydi. O'zbekistonda bu xizmat 2026-yil oxirida joriy etilmoqda: bankingiz ilovasida bor-yo'qligini tekshiring." }),
  vs("Karta o'tkazmasi va IPS", "Ikkalasida ham pul tez ko'rinadi, ichkarisi esa boshqacha.", ['cards', 'Kartadan kartaga', ['Karta raqami kerak', 'Avval xabar yuradi', 'Banklar keyin hisoblashadi']], ['clock', 'Tezkor tizim', ['Telefon raqami yetadi', 'Bank hisobidan ketadi', 'Banklar darhol hisoblashadi']]),
  tiles("Doim ishlaydigan tizim talablari", "Tezlik qulay, lekin xatoni tuzatishga vaqt ham qolmaydi.", [['clock', "To'xtash vaqti yo'q", "Yangilash va kunni yopish paytida ham to'lov qabul qilinadi. «Kechasi o'chirib turamiz» degan yechim yaramaydi."], ['warning', "Javob kelmasligi", "Muddat ichida javob kelmasa, natija noma'lum. Pulni band holda qoldirib, holatini so'raysiz. Darhol qayta yubormang."], ['safe', 'Bankda pul tayyor tursin', "Banklar darhol hisoblashgani uchun dam olish kuni ham tizimdagi hisobda yetarli pul bo'lishi kerak."], ['scammer', "Qaytarish qiyin", "Pul soniyada ketadi va darhol yechib olinadi. Shuning uchun firibgarlik tekshiruvi yuborishdan oldin ishlaydi."]], { dev: true }),
  code("Raqamni hisobga bog'lash", "Bankning o'z bazasi: bitta raqamga bitta faol hisob.", `CREATE TABLE phone_links (
  id          BIGSERIAL PRIMARY KEY,
  phone       TEXT NOT NULL,
  account_id  BIGINT NOT NULL REFERENCES accounts(id),
  linked_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  unlinked_at TIMESTAMPTZ
);

CREATE UNIQUE INDEX one_active_link
    ON phone_links (phone)
 WHERE unlinked_at IS NULL;`, [[1, 4, "Raqamni bir xil ko'rinishda saqlang: +998901234567. Bo'shliq va chiziqchalar bilan yozilsa, takror topilmaydi."], [5, 6, "Bog'lanish uzilsa, qator o'chirilmaydi, unlinked_at yoziladi. Pul qachon qaysi hisobga tushganini keyin ham bilasiz."], [9, 11, "Faqat faol bog'lanishlar takrorlanmaydi, eskilari esa istalgancha bo'lishi mumkin."]], { more: "Telefon raqami egasi almashishi mumkin: operator uni boshqa odamga beradi. Shuning uchun mijoz raqamini o'zgartirsa yoki yo'qotsa, bog'lanishni uzish kerak." }),
] };

export const uzqr = { id: 'm9-l8', title: 'UzQR: yagona kod', img: 'phone', cards: [
  vs('Bitta kod, hamma ilovalar', "Ilgari har bir ilovaning o'z kodi bor edi va ular bir-birini tushunmasdi.", ['no', 'Alohida kodlar', ['Peshtaxtada 5–6 ta kod', "Har biriga o'z ilovasi", 'Alohida shartnomalar']], ['yes', 'UzQR', ['Bitta kod', 'Istalgan bank ilovasi', 'Bitta tarif']], { more: "2026-yil 1-iyuldan yuridik shaxs bo'lgan savdo va xizmat nuqtalari yagona kod orqali to'lov qabul qilishi shart. Boshqa kodlar, karta va naqd pul bekor bo'lmaydi. Qoida o'zgarishi mumkin, amaldagisini Markaziy bankdan tekshiring." }),
  path("QR-to'lovning yo'li", "Kod pul emas, faqat manzil: kimga va qancha to'lash kerakligi.", 'msg', [['pos', 'Kassa', "kodni ko'rsatadi"], ['phone', 'Xaridor ilovasi', "o'qiydi, tasdiqlaydi"], ['hub', 'Yagona tizim', "banklarni bog'laydi"], ['bank', "Do'kon banki", 'pulni oladi'], ['yes', 'Kassa', '«to\'landi»']], { dev: true, more: "Kassa «to'landi» xabarini <b>o'z bankidan</b> oladi. Xaridor ko'rsatgan telefon ekraniga ishonib bo'lmaydi: uni surat yoki soxta ilova bilan yasash oson." }),
  vs('Statik va dinamik kod', "Biri devorda yillab turadi, ikkinchisi bitta xarid uchun yasaladi.", ['doc', 'Statik', ['Bosib chiqarilgan', 'Summani xaridor yozadi', 'Kichik savdo uchun']], ['pos', 'Dinamik', ['Kassa ekranida', 'Summa kodning ichida', "Chek raqamiga bog'langan"]], { dev: true, more: "Dasturchiga dinamik kod qulay: har to'lov qaysi buyurtmaga tegishli ekani darhol ma'lum. Statik kodda esa bir xil summali ikki to'lovni ajratish qiyin." }),
  lab('qr', "QR ichidagi yozuvni yasang", "Do'kon nomi va summani yozing, keyin kodni buzib ko'ring.", { dev: true }),
  share("0,65% ning taqsimoti", "Haqni do'kon to'laydi, xaridordan olinmaydi.", '%', [['Tizim operatori', 0.2, '#2f6fed'], ['Xaridor ilovasi', 0.15, '#1f9d6b'], ['Karta tizimi va emitent', 0.15, '#8a5cd6'], ["Do'kon banki", 0.1, '#d98a1f'], ["To'lovchi banki", 0.05, '#c2476b']], { more: "Taqsimot 2026-yil matbuotda e'lon qilingan ma'lumotga ko'ra. 100 000 so'mlik xariddan 650 so'm ushlanadi. Kodda foizlarni o'zgarmas son qilib yozmang: tarif jadvali va kuchga kirish sanasi bo'lsin." }),
  tiles("QR bilan bog'liq tuzoqlar", "Kodni istalgan odam yasay oladi, shuning uchun tekshiruv kerak.", [['scammer', 'Almashtirilgan yorliq', "Firibgar do'kon kodi ustiga o'zinikini yopishtiradi. Himoya: to'lashdan oldin ilova do'kon nomini ko'rsatadi, xaridor uni tekshiradi."], ['swap', "Ikki marta to'lash", "Dinamik kodni ikki kishi o'qib yuborishi mumkin. Server bitta buyurtmaga faqat bitta to'lovni qabul qilsin."], ['clock', 'Eskirgan kod', "Kodga amal muddatini bering. Narx o'zgargan bo'lsa, yangisi yasalsin."], ['doc', 'Fiskal chek', "QR orqali to'langani chek chiqdi degani emas. Chekni kassa yoki to'lov tizimi chiqarishini oldindan aniqlang."]], { dev: true }),
] };

export const wallet = { id: 'm9-l9', title: 'Elektron hamyon', img: 'coins', cards: [
  vs('Ikki xil «hamyon» bor', "Bir so'z bilan ikki boshqa narsa ataladi.", ['coins', 'Elektron pul hamyoni', ["O'z balansi bor", "Avval to'ldirasiz", 'Emitent sizga qarzdor']], ['cards', 'Kartalar hamyoni', ["Balansi yo'q", 'Karta tokenini saqlaydi', "Pul kartadan yechiladi"]], { more: "Apple Pay ikkinchisiga misol. Bu darsda birinchisi haqida gapiramiz: uni yasash uchun daftar, qoidalar va nazorat kerak." }),
  path("Hamyonni to'ldirish", "Haqiqiy pul bankka tushadi, hamyonda esa shuncha yozuv paydo bo'ladi.", 'money', [['card', 'Ali kartasi', '−100 000'], ['bank', 'Bankdagi hisob', '+100 000'], ['ledger', 'Hamyon daftari', 'Ali: +100 000']], { dev: true, more: "Avval pul haqiqatan tushganini tasdiqlang, keyin hamyonga yozing. Teskarisi bo'lsa, karta rad etilganda ham mijoz bor bo'lmagan pulni sarflab yuboradi." }),
  tiles("To'rtta asosiy amal", "Bankdagi haqiqiy pul qachon qimirlashiga e'tibor bering.", [['cash', "To'ldirish", "Bankdagi pul oshadi, mijoz hamyoni oshadi."], ['people', 'Hamyondan hamyonga', "Bankdagi pul joyida turadi. Faqat daftarda bir mijoz kamayib, ikkinchisi ko'payadi. Shuning uchun u juda tez."], ['shop', 'Xarid', "Mijoz hamyoni kamayadi, do'konga qarz yoziladi. Do'konga pul keyin, jamlab o'tkaziladi."], ['swap', 'Yechib olish', "Mijoz hamyoni kamayadi va bankdagi pul uning hisobiga ketadi."]], { dev: true }),
  code("To'ldirish daftarda", "Bitta amal, uchta yozuv: yig'indisi doim 0.", `BEGIN;

INSERT INTO journal (kind, reference)
VALUES ('TOPUP', :payment_id)
RETURNING id;

INSERT INTO entries (journal_id, account_id, amount) VALUES
  (:journal_id, :bank_money,   -10000000),
  (:journal_id, :ali_wallet,    +9950000),
  (:journal_id, :fee_income,      +50000);

COMMIT;`, [[3, 5, "reference takrorlanmaydi: bitta to'lov xabari ikki marta kelsa, ikkinchisi xato beradi va hamyon ikki marta to'lmaydi."], [8, 8, "Bankdagi pulimiz 100 000 so'mga oshdi. Bu daftarda aktiv minus bilan, mijozlarga qarz plus bilan yoziladi."], [9, 10, "Aliga 99 500 so'm, komissiyaga 500 so'm. Hammasi tiyinda."], [12, 12, "Yo uchala yozuv ham saqlanadi, yo hech biri."]]),
  path('Har kungi eng muhim tekshiruv', "Hamyonlardagi jami pul bankdagi haqiqiy puldan oshmasligi kerak.", null, [['ledger', 'Hamyonlar jami', "9 900 000"], ['scales', 'Solishtirish', 'har kuni'], ['bank', 'Bankdagi pul', '10 000 000']], { dev: true, more: "Bankdagisi kam chiqsa, mijozlar pulini to'liq qaytarib bo'lmaydi. Mijozlar puli kompaniyaning o'z pulidan <b>alohida hisobda</b> tursin: undan oylik yoki ijara to'lab bo'lmaydi." }),
  tiles('Hamyon qoidalari', "Elektron pulni istagan kompaniya chiqara olmaydi.", [['doc', 'Ruxsat', "Elektron pul chiqarish Markaziy bank qoidalari bilan tartibga solinadi. Loyihadan oldin huquqshunos bilan gaplashing."], ['passport', 'Kimligini aniqlash', "Mijoz tanilmaguncha imkoniyatlar cheklanadi yoki hamyon umuman ochilmaydi. Tekshiruv serverda bo'lsin."], ['scales', 'Limitlar', "Bitta amal va hamyondagi qoldiq uchun chegara bor. Ular ko'pincha BHM ga bog'lanadi, shuning uchun sozlamada saqlang."], ['swap', 'Pulni qaytarish', "Mijoz hamyonni yopsa, qoldig'ini qaytarib berish kerak. Bu yo'lni birinchi kundan yozing."]], { dev: true }),
] };
