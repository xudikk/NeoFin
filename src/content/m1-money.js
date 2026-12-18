import { p, callout, terms, analogy, flow, scene, widget, quiz, table } from './blocks.js';

export default {
  id: 'm1', icon: '💰', title: 'Pul va bank asoslari',
  desc: 'Pul aslida nima, bank qanday ishlaydi va pul topadi, bankning "bosh daftari" — ledger.',
  lessons: [
    {
      id: 'm1-l1', title: 'Pul nima? Naqd va naqdsiz pul', icon: '🪙', minutes: 10,
      steps: [
        {
          title: 'Pul — bu kelishuv',
          blocks: [
            p(`<h2>Pul nima?</h2>
              <p>Qadimda odamlar ayirboshlash qilgan: bir qop bug'doyga bitta qo'y. Muammo shundaki, sizga qo'y kerak, qo'y egasiga esa bug'doy emas, etik kerak. Shunda <b>pul</b> paydo bo'ldi — hamma qabul qiladigan "universal ayirboshlash vositasi".</p>
              <p>Pulning 3 vazifasi bor:</p>
              <ul>
                <li><b>Ayirboshlash vositasi</b> — non sotib olish uchun.</li>
                <li><b>Qiymat o'lchovi</b> — "bu telefon 3 million turadi" deyish uchun.</li>
                <li><b>Jamg'arish vositasi</b> — bugun ishlab, ertaga sarflash uchun.</li>
              </ul>`),
            callout('info', `<p>Bugungi qog'oz pul tilla bilan ta'minlanmagan. U qiymatga ega, chunki <b>davlat va hamma unga ishonadi</b>. So'mni Markaziy bank chiqaradi va uning qiymatini himoya qiladi. Bunday pul <b>fiat pul</b> deyiladi.</p>`),
          ],
        },
        {
          title: 'Naqdsiz pul — bu shunchaki yozuv',
          blocks: [
            p(`<h2>Kartangizdagi pul qayerda turadi?</h2>
              <p>Ko'pchilik o'ylaydi: kartadagi 1 million so'm bankning seyfida, ustiga ismim yozilgan holda turibdi. <b>Yo'q!</b> Kartadagi pul — bu bank kompyuteridagi <b>yozuv</b>: "Bank Aliga 1 000 000 so'm qarzdor".</p>
              <p>Ya'ni naqdsiz pul — bu bankning sizga bo'lgan <b>majburiyati (qarzi)</b>. Siz bankka pul qo'yganingizda, aslida unga qarz berasiz, bank esa istalgan vaqtda qaytarishga va'da beradi.</p>`),
            analogy('📒 Do\'kondagi nasiya daftari', '<p>Mahalla do\'konchisi daftarga yozadi: "Ali aka — 50 000 haqdor". Ali aka pul olib yurmaydi, daftardagi yozuv bilan non oladi. Yozuv kamayib boradi.</p>',
              '🏦 Bank', '<p>Bank ham xuddi shunday "daftar" yuritadi, faqat millionlab mijoz uchun, kompyuterda va qonun nazoratida. Bu daftar <b>ledger</b> deb ataladi.</p>'),
            p(`<p>Pul turlari quyidagicha:</p>`),
            table(['Tur', 'Kim chiqaradi', 'Misol'], [
              ['Naqd pul', 'Markaziy bank', 'Qog\'oz va tanga so\'mlar'],
              ['Bank hisobidagi pul', 'Tijorat banklari (yozuv sifatida)', 'Karta balansi, depozit'],
              ['Markaziy bank rezervlari', 'Markaziy bank (faqat banklar uchun)', 'Banklarning korrespondent hisoblari'],
              ['Elektron hamyon', 'To\'lov tashkiloti', 'Ilova ichidagi balans'],
            ]),
            callout('tip', `<p><b>Asosiy fikr:</b> naqdsiz o'tkazmada hech qanday "pul" fizik ko'chmaydi. Faqat <b>yozuvlar</b> o'zgaradi: bir hisobda kamayadi, boshqasida ko'payadi. Bu kursdagi hamma narsa shu oddiy g'oyaga asoslangan.</p>`),
          ],
        },
        {
          title: 'Mini-test',
          blocks: [
            quiz([
              { q: 'Kartangizdagi 500 000 so\'m aslida nima?', opts: ['Bank seyfidagi naqd pul', 'Bankning sizga bo\'lgan qarzi (yozuv)', 'Markaziy bankdagi pul', 'Telefoningizdagi fayl'], a: 1, why: 'Bank hisobidagi pul — bu bank ledgeridagi yozuv, ya\'ni bankning sizga bo\'lgan majburiyati.' },
              { q: 'Fiat pul nima uchun qiymatga ega?', opts: ['Tilla bilan ta\'minlangani uchun', 'Qog\'ozi qimmat bo\'lgani uchun', 'Davlat va jamiyat unga ishongani uchun', 'Raqamli bo\'lgani uchun'], a: 2, why: 'Zamonaviy pul ishonchga asoslangan; uni Markaziy bank chiqaradi va himoya qiladi.' },
              { q: 'Naqdsiz o\'tkazmada nima o\'zgaradi?', opts: ['Banklar o\'rtasida naqd pul tashiladi', 'Faqat hisoblardagi yozuvlar', 'Karta chipi ichidagi summa', 'Hech narsa'], a: 1, why: 'O\'tkazma — bir hisobda kamaytirish va boshqasida ko\'paytirish yozuvi.' },
            ]),
          ],
        },
      ],
    },
    {
      id: 'm1-l2', title: 'Bank qanday ishlaydi va pul topadi', icon: '🏦', minutes: 15,
      steps: [
        {
          title: 'Bankning biznes modeli',
          blocks: [
            p(`<h2>Bank — pulning "do'koni"</h2>
              <p>Do'kon tovarni arzon olib, qimmat sotadi. Bank esa <b>pulni</b> arzon "sotib oladi" va qimmat "sotadi":</p>`),
            flow([['👨‍👩‍👧', 'Omonatchilar<br><small>depozit qo\'yadi, 18% oladi</small>'], ['🏦', 'Bank<br><small>farqni oladi</small>'], ['🏗', 'Qarz oluvchilar<br><small>kredit oladi, 26% to\'laydi</small>']]),
            p(`<p>Bank daromad manbalari:</p>
              <ul>
                <li><b>Foiz marjasi</b> — kredit foizi va depozit foizi orasidagi farq (asosiy daromad).</li>
                <li><b>Komissiyalar</b> — o'tkazmalar, karta xizmati, kassa operatsiyalari.</li>
                <li><b>Valyuta ayirboshlash spredi</b> — sotish va sotib olish kursi farqi.</li>
                <li><b>Interchange</b> — kartangiz bilan har bir xariddan do'kon to'laydigan ulush (3-modulda).</li>
              </ul>`),
            widget('fx'),
          ],
        },
        {
          title: 'Banklar pul yaratadi',
          blocks: [
            p(`<h2>Eng hayratlanarli haqiqat</h2>
              <p>Bank kredit berganda, u boshqa mijozning pulini bermaydi. U shunchaki qarz oluvchining hisobiga <b>yangi yozuv</b> qiladi — va iqtisodiyotda yangi pul paydo bo'ladi. Uni cheklovchi narsalar: Markaziy bankning <b>majburiy zaxira</b> talabi va <b>kapital yetarliligi</b> normasi.</p>`),
            widget('multiplier'),
            callout('warn', `<p>Agar barcha omonatchilar bir kunda pulini so'rasa, hech bir bank to'lay olmaydi — chunki pul kreditlarda "ishlayapti". Bu <b>bank vahimasi (bank run)</b> deyiladi. Shuning uchun davlat <b>omonatlarni kafolatlash</b> tizimini yaratadi va Markaziy bank banklarni qattiq nazorat qiladi.</p>`),
          ],
        },
        {
          title: 'Markaziy bank — "banklarning banki"',
          blocks: [
            p(`<h2>Markaziy bank nima qiladi?</h2>`),
            terms([
              ['Pul chiqarish', 'Naqd so\'mni faqat Markaziy bank chiqaradi.'],
              ['Asosiy stavka', 'Banklar uchun pul narxi. Uni oshirsa — kreditlar qimmatlashadi, inflyatsiya pasayadi.'],
              ['Litsenziya va nazorat', 'Kim bank bo\'la olishini hal qiladi va me\'yorlarni tekshiradi.'],
              ['To\'lov tizimi', 'Banklararo hisob-kitob tizimini yuritadi: banklar o\'rtasidagi haqiqiy pul shu yerda ko\'chadi.'],
              ['Korrespondent hisob', 'Har bir tijorat bankining Markaziy bankdagi hisobi. Banklar bir-biriga shu orqali to\'laydi.'],
              ['Majburiy zaxira', 'Depozitlarning bir qismini bank Markaziy bankda saqlashi shart.'],
            ]),
            quiz([
              { q: 'Bankning asosiy daromad manbai odatda nima?', opts: ['Kassadagi naqd pul', 'Kredit va depozit foizlari farqi', 'Davlat subsidiyasi', 'Bankomatlar'], a: 1, why: 'Foiz marjasi — klassik bankning asosiy daromadi.' },
              { q: 'Bank kredit berganda nima bo\'ladi?', opts: ['Boshqa mijozning hisobidan pul olinadi', 'Markaziy bankdan naqd olib kelinadi', 'Qarz oluvchi hisobida yangi pul yozuvi paydo bo\'ladi', 'Hech narsa'], a: 2, why: 'Kredit — yangi aktiv (qarz) va yangi majburiyat (mijoz hisobi) yaratadi. Pul massasi oshadi.' },
              { q: 'Banklar bir-biriga haqiqiy pulni qayerda o\'tkazadi?', opts: ['SWIFTda', 'Markaziy bankdagi korrespondent hisoblarda', 'Protsessing markazida', 'Mijoz kartalarida'], a: 1, why: 'Banklararo hisob-kitob Markaziy bankdagi korrespondent hisoblar orqali bo\'ladi.' },
            ]),
          ],
        },
      ],
    },
    {
      id: 'm1-l3', title: 'Bankning daftari: hisob va ledger', icon: '📒', minutes: 15,
      steps: [
        {
          title: 'Bitta bank ichida o\'tkazma — 3D',
          blocks: [
            p(`<h2>Eng oddiy holat</h2><p>Ali va Vali bitta bankning mijozlari. Ali Valiga 200 000 so'm o'tkazadi. Quyidagi 3D sahnada ▶ ni bosing va kuzating: pul bank binosidan chiqadimi?</p>`),
            scene('same-bank'),
            callout('tip', '<p>Sichqoncha bilan sahnani aylantirish, g\'ildirak bilan yaqinlashtirish mumkin. <b>⛶</b> tugmasi — dars paytida proyektorga chiqarish uchun to\'liq ekran (Space — ijro, ← → — qadamlar).</p>'),
          ],
        },
        {
          title: 'Ikki tomonlama yozuv (double-entry)',
          blocks: [
            p(`<h2>500 yillik qoida</h2>
              <p>1494-yilda italiyalik Luka Pacholi tasvirlagan qoida bugun ham har bir bank dasturining yuragi: <b>har bir operatsiya kamida ikki hisobga yoziladi</b> — biriga debet, boshqasiga kredit, va ularning summasi teng.</p>`),
            terms([
              ['Aktiv', 'Bankka tegishli narsa: kassadagi naqd, berilgan kreditlar, Markaziy bankdagi pul.'],
              ['Majburiyat', 'Bank boshqalarga qarzdor: mijozlar hisoblari, depozitlar.'],
              ['Kapital', 'Egalar puli + to\'plangan foyda (daromadlar).'],
              ['Debet (Dt)', 'Aktivni oshiradi yoki majburiyatni kamaytiradi.'],
              ['Kredit (Kt)', 'Majburiyatni oshiradi yoki aktivni kamaytiradi.'],
            ]),
            callout('info', '<p>Bank nuqtai nazaridan sizning hisobingiz — <b>majburiyat</b>. Shuning uchun bank hisobingizga pul tushganda buni "<b>kreditlash</b>" deydi (zachislenie), yechganda "<b>debetlash</b>" (spisanie).</p>'),
            widget('ledger'),
          ],
        },
        {
          title: 'Mini-test',
          blocks: [
            quiz([
              { q: 'Ali → Vali 200 000 (bir bank ichida). Qaysi yozuv to\'g\'ri?', opts: ['Dt Kassa / Kt Vali', 'Dt Ali hisobi / Kt Vali hisobi', 'Faqat Kt Vali hisobi', 'Dt Vali / Kt Ali'], a: 1, why: 'Ali hisobi (majburiyat) kamayadi — debet; Vali hisobi ko\'payadi — kredit.' },
              { q: 'Ledgerdagi asosiy tenglama qaysi?', opts: ['Daromad = Xarajat', 'Aktivlar = Majburiyatlar + Kapital', 'Debet > Kredit', 'Kassa = Depozitlar'], a: 1, why: 'Bu buxgalteriya balansi tenglamasi; to\'g\'ri yozuvlar uni hech qachon buzmaydi.' },
              { q: 'Ledger yozuvi xato bo\'lsa, uni qanday tuzatish to\'g\'ri?', opts: ['Eski yozuvni o\'chirish', 'Eski yozuvni tahrirlash', 'Teskari (storno) yozuv qo\'shish', 'Bazani qayta tiklash'], a: 2, why: 'Ledger "faqat qo\'shiladigan" (append-only) bo\'ladi: tarix o\'chirilmaydi, tuzatish yangi teskari yozuv bilan qilinadi. Audit uchun bu juda muhim.' },
            ]),
          ],
        },
      ],
    },
  ],
};
