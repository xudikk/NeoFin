import { big, tiles, vs, path, parts, lab, code } from './cards.js';

export default {
  id: 'm8', title: 'Bank hisob-kitobi chuqurroq',
  lessons: [
    { id: 'm8-l1', title: "Tiyinni yo'qotmaslik", img: 'coins', cards: [
      parts("100 so'mni uchga bo'lish", "Teng bo'linmaydi: ortib qolgan tiyinni kimdir olishi kerak.", [['33,34', 'Birinchi', 'Ortgan 1 tiyin shu odamga berildi.'], ['33,33', 'Ikkinchi', "Teng ulush, pastga yaxlitlangan."], ['33,33', 'Uchinchi', "Teng ulush, pastga yaxlitlangan. Uchalasini qo'shsangiz, roppa-rosa 100,00 chiqadi."]], { dev: true }),
      lab('split', "O'zingiz bo'lib ko'ring", "Summa va odamlar sonini o'zgartirib, ikki usulni solishtiring.", { dev: true }),
      code('Taqsimlash kodi', "Avval pastga yaxlitlaymiz, keyin ortganini bittadan tarqatamiz.", `def allocate(total: int, weights: list[int]) -> list[int]:
    whole = sum(weights)
    shares = [total * w // whole for w in weights]

    left = total - sum(shares)
    for i in range(left):
        shares[i] += 1
    return shares

allocate(10_000, [1, 1, 1])   # [3334, 3333, 3333]
allocate(10_000, [70, 30])    # [7000, 3000]`, [[1, 3, "Hammasi tiyinda va butun sonda. // belgisi pastga yaxlitlaydi, shuning uchun ulushlar jamidan oshib ketmaydi."], [5, 8, "Ortgan tiyinlar odamlar sonidan doim kam. Ularni boshidan boshlab bittadan qo'shamiz."], [10, 11, "Og'irliklar teng yoki har xil bo'lishi mumkin: masalan, 70% va 30%."]]),
      vs('Yarim tiyinni yaxlitlash', "2,5 ni ikki xil yaxlitlash mumkin. Qaysi biri ekanini oldindan kelishing.", ['chart', 'Yarmi yuqoriga', ['2,5 → 3', '3,5 → 4', "Yig'indi oshib boradi"]], ['scales', 'Yarmi juftga', ['2,5 → 2', '3,5 → 4', "O'rtacha tekislanadi"]], { dev: true, more: "Ikkinchisi <b>bank yaxlitlashi</b> (half-even) deyiladi. Qaysi usul kerakligini shartnoma yoki qoida belgilaydi. Dastur tilingiz qaysi birini ishlatishini ham tekshiring: Python dagi round() juftga yaxlitlaydi." }),
    ] },
    { id: 'm8-l2', title: 'Izolyatsiya darajalari', img: 'lock', cards: [
      tiles("Bir vaqtda ishlashdagi xatolar", "Ikki tranzaksiya aralashsa, shu holatlar chiqadi.", [['warning', "Saqlanmaganini o'qish", "Birinchi tranzaksiya yozdi, lekin hali tasdiqlamadi. Ikkinchisi uni ko'rib ish qildi. PostgreSQL bunga hech qachon yo'l qo'ymaydi. (Dirty read)"], ['swap', 'Ikki xil javob', "Bir tranzaksiyada balansni ikki marta o'qidingiz: avval 100, keyin 20. Orada boshqasi o'zgartirgan. (Non-repeatable read)"], ['no', "Yo'qolgan yozuv", "Ikkalasi 100 ni o'qidi va ikkalasi o'z natijasini yozdi. Birinchisining o'zgarishi yo'qoldi. (Lost update)"], ['people', 'Birga buzilgan qoida', "Har biri alohida to'g'ri, lekin birga umumiy qoidani buzadi. (Write skew)"]], { dev: true }),
      parts('PostgreSQL dagi uch daraja', "Daraja oshsa, xato kamayadi, lekin qayta urinish ko'payadi.", [['READ COMMITTED', 'Odatiy', "Har bir buyruq o'zi boshlangan paytdagi tasdiqlangan ma'lumotni ko'radi. Qulf yoki atomar UPDATE bilan birga ishlating."], ['REPEATABLE READ', 'Bitta surat', "Tranzaksiya davomida ma'lumot bir xil ko'rinadi. Qatorni boshqasi o'zgartirib qo'ygan bo'lsa, yozishda xato beradi."], ['SERIALIZABLE', "Eng qat'iy", "Natija tranzaksiyalar navbat bilan bajarilgandek bo'ladi. Buning iloji bo'lmasa, bittasini bekor qiladi."]], { dev: true, more: "Boshqa bazalarda shu nomlar biroz boshqacha ishlaydi. O'z bazangiz hujjatini o'qing." }),
      path('Birga buzilgan qoida', "Qoida: ikki hisobda jami kamida 100 qolsin. Hozir 100 va 100 bor.", null, [['person', 'A tekshirdi', 'jami 200, yetadi'], ['person', 'B tekshirdi', 'jami 200, yetadi'], ['cash', 'Ikkalasi yechdi', 'har biri 100'], ['warning', 'Jami 0', 'qoida buzildi']], { dev: true, more: "Ular <b>har xil qatorni</b> o'zgartirdi, shuning uchun REPEATABLE READ buni sezmaydi. SERIALIZABLE bittasini to'xtatadi. Yana bir yo'l: ikkala qatorni ham qulflab, keyin tekshirish." }),
      code("40001 xatosida qayta urinish", "Baza tranzaksiyani bekor qilsa, uni boshidan bajaramiz.", `for attempt in range(5):
    try:
        with db.transaction(isolation="serializable"):
            balance = read_total(owner_id)
            if balance - amount < MIN_TOTAL:
                raise NotEnoughMoney()
            withdraw(account_id, amount)
        break
    except SerializationFailure:
        sleep(0.05 * 2 ** attempt + random.uniform(0, 0.05))
else:
    raise TryLater()`, [[1, 3, "Eng ko'pi bilan 5 marta. Cheksiz urinish tiqilinchni kuchaytiradi."], [4, 7, "O'qish va tekshirish ham ichida: qaytadan urinishda hammasi yangidan o'qiladi."], [9, 10, "SQLSTATE 40001: baza ziddiyat topdi. Bir oz kutib, qayta boshlaymiz. Tasodifiy qo'shimcha ikki so'rov yana to'qnashmasligi uchun."], [11, 12, "Hamma urinish tugadi: mijozga «keyinroq urinib ko'ring» deymiz. Pul yechilmagan."]], { more: "Tranzaksiya ichida tashqi tizimga so'rov yubormang: qayta urinishda u ikkinchi marta ketadi." }),
      vs('Qulfni kutmaslik', "Ba'zan kutgandan ko'ra darhol javob olish yaxshi.", ['no', 'NOWAIT', ['Qator band', 'Darhol xato beradi', '«Keyinroq urining»']], ['queue', 'SKIP LOCKED', ['Qator band', "Uni tashlab o'tadi", 'Navbatlar uchun']], { dev: true, more: "Uchinchi yo'l <b>lock_timeout</b>: masalan, 2 soniya kutadi, keyin xato beradi. SKIP LOCKED ni balans tekshirishda ishlatmang: band qator natijadan tushib qoladi." }),
    ] },
    { id: 'm8-l3', title: 'T-hisob va aylanma', img: 'ledger', cards: [
      vs('T-hisob: ikki ustunli daftar', "Har bir hisob T harfi kabi chiziladi: chapda debet, o'ngda kredit.", ['cash', 'Kassa (aktiv)', ['Debet: +500 000', 'Kredit: −100 000', 'Qoldiq: debet 400 000']], ['person', 'Ali hisobi (majburiyat)', ['Debet: −201 000', 'Kredit: +500 000', 'Qoldiq: kredit 299 000']], { more: "Aktivda debet ko'paytiradi, majburiyatda esa kredit ko'paytiradi. Shuning uchun bir xil so'z ikki hisobda teskari ta'sir qiladi." }),
      lab('turnover', 'Aylanma qaydnomani yasang', "Amallarni bosing va pastdagi jami qatorini kuzating."),
      tiles("Jadvalni tekshirish qoidalari", 'Uchala tenglik ham bajarilishi kerak.', [['scales', 'Aylanmalar teng', "Hamma debet aylanmalar jami hamma kredit aylanmalar jamiga teng. Farq bo'lsa, biror amal yarim yozilgan."], ['ledger', 'Qoldiqlar teng', "Debet qoldiqlar jami kredit qoldiqlar jamiga teng."], ['calendar', 'Kun kunga ulanadi', "Bugungi kun boshidagi qoldiq kechagi kun oxiridagi qoldiq bilan bir xil. Farq bo'lsa, kimdir yopilgan kunga yozgan."]]),
      big('warning', 'Teng chiqqan jadval ham xato bo\'ladi', "Pul Vali o'rniga Hasanga yozilsa ham, jami baribir teng.", { more: "Aylanma qaydnoma faqat yarim yozilgan amalni topadi. Noto'g'ri hisobga yozilganini tashqi ro'yxat bilan solishtirish yoki mijoz shikoyati ko'rsatadi." }),
    ] },
    { id: 'm8-l4', title: 'Valyuta daftarda', img: 'exchange', cards: [
      path("Ali 100 dollar sotib oldi", "Bitta amal, to'rtta yozuv: ikkitasi so'mda, ikkitasi dollarda.", 'money', [['person', "Ali, so'm", '−1 270 000'], ['bank', "Pozitsiya, so'm", '+1 270 000'], ['bank', 'Pozitsiya, $', '−100'], ['person', 'Ali, $', '+100']], { dev: true, more: "Kurs misol uchun 12 700. So'mdagi yozuvlar yig'indisi 0, dollardagilar yig'indisi ham 0. So'm bilan dollarni hech qachon bir-biriga qo'shmaymiz." }),
      tiles('Valyuta pozitsiyasi', "Bankda qancha chet el valyutasi ortiq yoki kam ekanini ko'rsatadi.", [['chart', 'Uzun', "Sotganidan ko'p dollar sotib olgan. Dollar qimmatlashsa, foyda ko'radi."], ['warning', 'Qisqa', "Sotib olganidan ko'p dollar sotgan. Dollar qimmatlashsa, zarar ko'radi."], ['scales', 'Yopiq', "Olgani va sotgani teng. Kurs o'zgarishi ta'sir qilmaydi."]], { more: "Bank pozitsiyasi juda katta bo'lib ketmasligi uchun unga chegara qo'yiladi." }),
      path('Qayta baholash', "Bankda 1 000 dollar bor. Kurs o'zgardi, dollar soni esa o'sha.", null, [['calendar', 'Kecha: 12 600', "12 600 000 so'm"], ['exchange', 'Bugun: 12 650', "12 650 000 so'm"], ['ledger', 'Farq yoziladi', "+50 000 so'm"]], { dev: true, more: "Farq alohida <b>kurs farqi</b> hisobiga yoziladi. U mijozdan olingan komissiya yoki spred emas, shuning uchun ularni aralashtirmang." }),
      code('Kursni saqlash', "Kurs ham butun son yoki DECIMAL bo'lsin va amal bilan birga qolsin.", `CREATE TABLE fx_deals (
  id          BIGSERIAL PRIMARY KEY,
  journal_id  BIGINT NOT NULL REFERENCES journal(id),
  sell_minor  BIGINT NOT NULL,
  sell_ccy    CHAR(3) NOT NULL,
  buy_minor   BIGINT NOT NULL,
  buy_ccy     CHAR(3) NOT NULL,
  rate        NUMERIC(20, 8) NOT NULL,
  rate_id     BIGINT NOT NULL,
  quoted_at   TIMESTAMPTZ NOT NULL,
  CHECK (sell_ccy <> buy_ccy)
);`, [[1, 3, "Har bir ayirboshlash daftardagi amalga bog'langan."], [4, 7, "Ikkala summa ham mayda birlikda. Ularni keyin kursdan qayta hisoblamang: yaxlitlash boshqacha chiqishi mumkin."], [8, 10, "Mijozga aynan qaysi kurs ko'rsatilgani va qachon ko'rsatilgani. Nizo chiqsa, javob shu yerda."], [11, 11, "So'mni so'mga almashtirish mumkin emas, buni baza tekshiradi."]]),
    ] },
    { id: 'm8-l5', title: "Bank kuni va muntazam to'lov", img: 'calendar', cards: [
      vs('Taqvim kuni va bank kuni', "Kechqurungi to'lov daftarga ertangi kun bilan yozilishi mumkin.", ['clock', 'Taqvim vaqti', ['Tugma bosilgan payt', '22-dekabr, 23:40', "O'zgarmaydi"]], ['calendar', 'Operatsion kun', ['Daftardagi kun', '23-dekabr', 'Bank yopadi va ochadi']], { dev: true, more: "Bazada ikkalasini ham saqlang: <b>created_at</b> va <b>business_date</b>. Hisobotlar odatda ikkinchisi bo'yicha tuziladi." }),
      path('Kunni yopish', "Tartib muhim: tekshirmasdan yopilmaydi.", null, [['no', "Yangi yozuv to'xtaydi", 'eski kunga'], ['chart', 'Foizlar', 'hisoblanadi'], ['scales', 'Tekshiruv', 'debet = kredit'], ['lock', 'Kun yopildi', "endi o'zgarmaydi"]], { dev: true, more: "Yopilgan kunda xato topilsa, u ochilmaydi: tuzatuvchi yozuv bugungi kunga qo'shiladi. Mijozlar to'lovi esa to'xtamaydi, ular yangi kunga yoziladi." }),
      tiles("Muntazam to'lovning tuzoqlari", "Har oy o'zi yechiladigan to'lov oddiy ko'rinadi, lekin…", [['calendar', '31-sana', "Fevralda 31-kun yo'q. Kelishing: oyning oxirgi kuni yechiladi, keyingi oy esa yana 31-siga qaytadi."], ['swap', 'Ikki marta ishga tushish', "Dastur qayta yoqildi va shu kun yana ishladi. Kalit sifatida obuna raqami va davrni oling: sub_15, 2026-12."], ['coins', 'Pul yetmadi', "Necha marta va qaysi kunlari qayta urinishni oldindan belgilang, mijozga xabar bering."], ['no', 'Bekor qilish', "Mijoz istalgan payt to'xtata olsin. Yechishdan oldin obuna hali faolmi, qayta tekshiring."]], { dev: true }),
      code('Bir davr uchun bir marta', "Takrordan kod emas, bazadagi UNIQUE saqlaydi.", `CREATE TABLE subscription_charges (
  subscription_id BIGINT NOT NULL,
  period          CHAR(7) NOT NULL,
  status          TEXT NOT NULL,
  UNIQUE (subscription_id, period)
);

INSERT INTO subscription_charges
VALUES (:sub, '2026-12', 'PENDING')
ON CONFLICT DO NOTHING;`, [[1, 6, "period yil va oy: 2026-12. Bitta obunaga bir oyda faqat bitta qator bo'ladi."], [8, 10, "Dastur ikki marta ishlasa, ikkinchisi 0 qator qo'shadi va biz to'lovni boshlamaymiz. Kunlik obuna uchun davrga kunni ham qo'shing."]]),
    ] },
  ],
};
