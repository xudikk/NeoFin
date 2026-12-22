// 6-modulning qo'shimcha darslari: hisoblar, balans, navbat, testlash. Tartibi m6-backend.js da.
import { code, lab, seq, time, book, stack, lanes, graph, term, fix, duel, panes, check, stairs, C } from './cards.js';

export const accounts = { id: 'm6-l6', title: 'Hisoblar modeli', img: 'safe', cards: [
  book("Har bir so'mning o'z hisobi bor", "Pul yo'lda ham «havoda» turmaydi: u bankning ichki hisobida kutadi.", ['Hisob', 'Ali yubordi', 'Valiga yetdi'], [[['Ali', '−100 500', '']], [["Tranzit (yo'lda)", '+100 000', '−100 000']], [['Komissiya', '+500', '']], [['Vali banki', '', '+100 000']], [['Jami', '0', '0'], 'sum']], { dev: true, more: "Qolgan 500 so'm bankning <b>komissiya hisobiga</b> tushadi. Har bosqichda ayrilgan summa qo'shilgan summaga teng." }),
  graph('Bankning ichki hisoblari', "Mijozlar ularni ko'rmaydi, lekin har bir amal shulardan o'tadi.", [['m', 1, 1, 'Mijoz hisobi', '', '', null, 'person'], ['a', 0, 0, 'Tranzit', "yo'ldagi pul", '', 'Ali yubordi, Valining banki hali tasdiqlamadi. Pul shu yerda kutadi. Kun oxirida qoldiq qolsa, sababini qidirish kerak.', 'clock'], ['b', 2, 0, 'Komissiya', 'bank haqi', '', "Bank ishlab topgan haqlar yig'iladi. Komissiyani shunchaki ayirib qo'ymang, shu hisobga yozing.", 'coins'], ['c', 0, 2, 'Kassa', 'naqd pul', '', 'Filial va bankomatlardagi naqd pul. Mijoz naqd yechsa, shu hisob ham kamayadi.', 'cash'], ['d', 2, 2, 'Korrespondent', 'boshqa bankka', '', "Bankning Markaziy bankdagi puli. Boshqa bankka to'lov shu hisobdan ketadi.", 'central']], [['m', 'a'], ['m', 'b'], ['m', 'c'], ['m', 'd']], { dev: true }),
  stack('Balans bitta raqam emas', "Karta to'lovi kutilayotganda pulning bir qismi band bo'ladi.", [['Daftarda', [['Qoldiq', 500, '500 000', C.blue, "Daftardagi hamma yozuvlar yig'indisi."]]], ['Shundan', [['Band qilingan', 150, '150 000', C.grey, "Ruxsat berilgan, lekin hali yechilmagan to'lovlar (hold)."], ['Mavjud', 350, '350 000', C.green, "Mijoz hozir sarflay oladigan pul. To'lovda aynan shu raqam tekshiriladi."]]]], { dev: true, eq: '=' }),
  graph('Hisobning holatlari', "Pul yetarli bo'lsa ham, holat amalga ruxsat bermasligi mumkin.", [['a', 0, 1, 'Faol', '', 'ok', 'Kirim ham, chiqim ham ochiq.'], ['b', 0, 0, 'Chiqim yopiq', '', 'wait', 'Pul tushadi, lekin chiqmaydi. Masalan, firibgarlik shubhasi tekshirilyapti.'], ['c', 0, 2, 'Xatlangan', '', 'wait', "Vakolatli organ qarori bilan ma'lum summa yoki butun hisob ushlab turiladi. Bank buni o'zicha bekor qila olmaydi."], ['d', 1, 1, 'Yopilgan', '', 'no', "Hech qanday amal yo'q. Yopishdan oldin qoldiq 0 bo'lishi kerak. Qator bazadan o'chirilmaydi, tarix qoladi."]], [['a', 'b', 'shubha'], ['b', 'a', 'tekshirildi'], ['a', 'c', 'organ qarori'], ['c', 'a', 'bekor qilindi'], ['a', 'd', 'qoldiq 0']], { dev: true }),
  code('Hisob va band qilingan pul', 'Har bir band qilish alohida qator: muddati va holati bor.', `CREATE TABLE accounts (
  id       BIGSERIAL PRIMARY KEY,
  owner_id BIGINT,
  type     TEXT NOT NULL,
  currency CHAR(3) NOT NULL,
  status   TEXT NOT NULL DEFAULT 'ACTIVE',
  balance  BIGINT NOT NULL DEFAULT 0,
  held     BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE holds (
  id         BIGSERIAL PRIMARY KEY,
  account_id BIGINT NOT NULL REFERENCES accounts(id),
  amount     BIGINT NOT NULL CHECK (amount > 0),
  status     TEXT NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL
);

UPDATE accounts SET held = held + :amount
 WHERE id = :id AND status = 'ACTIVE'
   AND balance - held >= :amount;`, [[1, 9, "owner_id bo'sh bo'lsa, bu bankning ichki hisobi. type: CUSTOMER, TRANSIT, FEE, CASH."], [11, 17, "Har bir hold alohida saqlanadi. Do'kon yakuniy summani yubormasa, expires_at kelganda pul bo'shatiladi."], [19, 21, "Tekshirish va band qilish bitta buyruqda. 0 qator o'zgarsa, pul yetmaydi yoki hisob faol emas. holds ga INSERT ham shu tranzaksiyada bo'ladi."]]),
] };

export const balance = { id: 'm6-l7', title: 'Balans va invariantlar', img: 'scales', cards: [
  code("Balans yozuvlardan hisoblanadi", "Yozuvlar saqlangan bo'lsa, istalgan kundagi balansni topish mumkin.", `SELECT COALESCE(SUM(amount), 0)
  FROM entries
 WHERE account_id = :id;

SELECT COALESCE(SUM(e.amount), 0)
  FROM entries e
  JOIN journal j ON j.id = e.journal_id
 WHERE e.account_id = :id
   AND j.created_at < '2026-12-01 00:00+05';`, [[1, 3, "Hozirgi balans: shu hisobning hamma yozuvlari yig'indisi. Yozuv bo'lmasa, 0."], [5, 9, "1-dekabr boshidagi balans: faqat o'sha paytgacha bo'lgan yozuvlar. Buning uchun journal jadvaliga created_at ustuni qo'shiladi. +05 Toshkent vaqti."]]),
  book('Snapshot: tayyor oraliq natija', "Yillik tarixni har safar qo'shib chiqmaslik uchun kecha oxiridagi balans saqlanadi.", ['Yozuv', 'Summa', 'Balans'], [[['Kecha oxiridagi nusxa', '', '1 200 000']], [['Bugun: xarid', '−50 000', '1 150 000']], [["Bugun: kirim", '+20 000', '1 170 000']], [['Hozirgi balans', '', '1 170 000'], 'sum']], { dev: true, more: "Snapshot hisoblash uchun qulaylik, asl manba emas. O'chib ketsa, uni yozuvlardan qayta yasash mumkin." }),
  panes('Balans ustuni va yozuvlar', "Ustun tez o'qiladi, lekin haqiqat yozuvlarda.", [['Balans ustuni', 'SELECT balance\n  FROM accounts\n WHERE id = 7;', "Bir zumda o'qiladi, lekin bu faqat nusxa"], ["Yozuvlar yig'indisi", 'SELECT SUM(amount)\n  FROM entries\n WHERE account_id = 7;', 'Sekinroq, lekin asl manba']], { dev: true, more: "Ustunni yozuv bilan <b>bitta tranzaksiyada</b> yangilang. Aks holda server o'rtada o'chsa, ikkalasi farq qilib qoladi." }),
  term('Doim rost turadigan beshta qoida', 'Bunday qoida invariant deyiladi. Bittasi buzilsa, tizimda xato bor.', [['SUM(amal) = 0', 'Har amal 0 ga teng', 'ok', 'Har amal 0 ga teng', "Bitta amalning yozuvlari yig'indisi har bir valyutada 0 bo'ladi."], ['SUM(hammasi) = 0', "Jami pul o'zgarmaydi", 'ok', "Jami pul o'zgarmaydi", "Hamma hisoblar, jumladan ichki hisoblar yig'indisi ham har bir valyutada 0."], ['balance = SUM(entries)', 'Ustun yozuvga teng', 'ok', 'Ustun yozuvga teng', "balance ustuni shu hisobning yozuvlari yig'indisidan farq qilmaydi."], ['balance - held >= 0', 'Mavjud pul manfiy emas', 'ok', 'Mavjud pul manfiy emas', 'Oddiy mijoz hisobida qoldiqdan band qilingan summa ayirilsa, 0 dan kam chiqmaydi.'], ['UNIQUE (reference)', 'Amal takrorlanmaydi', 'ok', 'Amal takrorlanmaydi', 'Bitta tashqi raqam (reference) bilan faqat bitta amal bor.']], { dev: true }),
  code('Buzilgan qoidani topish', "Ikkala so'rov ham bo'sh natija qaytarishi kerak.", `SELECT e.journal_id, a.currency, SUM(e.amount)
  FROM entries e
  JOIN accounts a ON a.id = e.account_id
 GROUP BY e.journal_id, a.currency
HAVING SUM(e.amount) <> 0;

SELECT a.id, a.balance, COALESCE(SUM(e.amount), 0)
  FROM accounts a
  LEFT JOIN entries e ON e.account_id = a.id
 GROUP BY a.id, a.balance
HAVING a.balance <> COALESCE(SUM(e.amount), 0);`, [[1, 5, "Muvozanati buzilgan amallar. Valyuta bo'yicha alohida qo'shiladi: so'm bilan dollarni qo'shib bo'lmaydi."], [7, 11, "Ustuni yozuvlariga mos kelmagan hisoblar. LEFT JOIN kerak: yozuvi umuman yo'q hisob ham tekshirilsin."]], { more: "Bu so'rovlarni testlarda har safar, ishlab turgan tizimda esa muntazam, masalan, har kecha ishga tushiring." }),
  stairs("Farq chiqsa, raqamni to'g'rilamang", "Avval sababini toping, keyin tuzatuvchi yozuv qo'shing.", [['Sababini toping', 'qaysi amal buzdi'], ['Kodni tuzating', 'ertaga takrorlanmasin'], ["Yozuv qo'shing", 'izohli tuzatuvchi yozuv'], ['Audit log', 'kim, qachon, nega']], { dev: true, more: 'Kim, qachon va nega tuzatganini <b>audit log</b> ga yozing. Daftar pul qanday yurganini, audit log esa kim nima qilganini saqlaydi.' }),
] };

export const queue = { id: 'm6-l8', title: 'Asinxron navbat', img: 'queue', cards: [
  seq('Qabul qildik, natijasi keyinroq', 'Server uzoq ishni kutib turmaydi: navbatga yozadi va darhol javob beradi.', [['phone', 'Ilova'], ['server', 'Server'], ['queue', 'Navbat'], ['hub', 'Worker']], [[0, 1, "So'rov"], [1, 2, 'Ish yozildi'], [1, 0, '202 Accepted', 'resp'], [2, 3, 'Ishni oladi'], [3, 3, 'Bajaradi'], [0, 1, "Natijani so'raydi"], [1, 0, 'Bajarildi', 'resp']], { dev: true, more: "<b>202 Accepted</b> «bajarildi» degani emas, «qabul qilindi» degani. Ilova natijani keyin GET so'rovi yoki xabar orqali biladi. <b>Worker</b> navbatdan ish olib bajaradigan alohida dastur." }),
  code('Navbatdan ish olish', "Oddiy PostgreSQL jadvali ham navbat bo'la oladi.", `UPDATE jobs
   SET status = 'RUNNING',
       attempts = attempts + 1,
       locked_until = now() + interval '1 minute'
 WHERE id = (
   SELECT id FROM jobs
    WHERE (status = 'QUEUED' AND run_at <= now())
       OR (status = 'RUNNING' AND locked_until < now())
    ORDER BY run_at
    LIMIT 1
      FOR UPDATE SKIP LOCKED
 )
RETURNING *;`, [[1, 4, "Ishni o'zimizga yozib olamiz: bir daqiqa davomida u bizniki."], [6, 10, "Vaqti kelgan yangi ishni yoki egasi yiqilib, muddati o'tib ketgan ishni qidiramiz."], [11, 11, "Boshqa worker qulflagan qatorni kutmaymiz, tashlab o'tib, keyingisini olamiz."], [13, 13, "Olingan ish qaytadi. Tranzaksiya shu yerda tugaydi, ishning o'zi qulfsiz bajariladi."]]),
  lab('queue', "Ikki worker bilan sinab ko'ring", 'Usulni tanlang, keyin workerni yiqitib, natijalarni solishtiring.', { dev: true }),
  lanes("Worker yiqilsa, ish yo'qolmaydi", 'Ish workerga butunlay berilmaydi, vaqtincha ijaraga beriladi.', ['A worker', 'B worker'], 'Ish holati', [[0, 'Ishni 1 daqiqaga oldi', 'A da'], [0, "Yiqildi, javob yo'q", 'hali A da', 'no'], [1, "Muddat tugadi, ishni oldi", 'B da'], [1, 'Qaytadan bajardi', 'tugadi', 'ok']], { dev: true, more: 'Bu muddat <b>lease</b> deyiladi. Uni ishning odatdagi vaqtidan uzunroq qiling. Aks holda birinchi worker hali ishlab turganda ikkinchisi ham boshlaydi.' }),
  time('Qayta urinish oraligi uzayib boradi', "Tashqi tizim yiqilgan bo'lsa, uni to'xtovsiz bezovta qilish foyda bermaydi.", [[0, '0 s', '1-urinish: xato', 'no'], [14, '1 s', '2-urinish: xato', 'no', 'Qisqa uzilish odatda shu vaqtda tugaydi.'], [43, '3 s', '3-urinish: xato', 'no', 'Har safar oraliq ikki barobar oshadi.'], [100, '7 s', '4-urinish ham xato: DLQ', 'no', "Ustiga tasodifiy ozgina vaqt qo'shiladi (jitter). Shunda ming so'rov bir soniyada qaytib kelmaydi. Urinishlar tugadi. Ish alohida ro'yxatga tushadi, uni odam ko'rib chiqadi."]], [[0, 14, '1 s', C.gold], [14, 43, '2 s kutish', C.violet], [43, 100, '4 s kutish', C.green]], { dev: true, more: "Faqat vaqtinchalik xatoda qayta urining. «Pul yetmaydi» degan javob qayta urinishdan o'zgarmaydi." }),
  check('Navbat bilan ishlash qoidalari', "Uchalasi ham pul ikki marta yurmasligi yoki yo'lda qolib ketmasligi uchun.", [['Ish takrorlanishi mumkin', "Navbat ishni kamida bir marta beradi, ba'zan ikki marta. Shuning uchun bajarishdan oldin operatsiya raqami avval bajarilganmi, tekshiring."], ['Tartib kafolatlanmagan', "Ikki worker ishlasa, keyingi ish oldin tugashi mumkin. Tartib muhim bo'lsa, bitta hisobning ishlarini ketma-ket bajaring."], ['Navbatni kuzating', 'Eng eski ish necha daqiqadan beri kutyapti va DLQ da nechta ish bor. Shu ikki raqam oshsa, ogohlantirish yuboring.']], { dev: true }),
] };

export const testing = { id: 'm6-l9', title: 'Pul oqimini testlash', img: 'shield', cards: [
  duel('Oddiy test yetarli emas', "Pul xatolari ko'pincha tinch paytda emas, tiqilinchda chiqadi.", ['yes', 'Oddiy test'], ['warning', 'Haqiqiy hayot'], [["So'rovlar", 'bitta', 'yuztasi birga'], ['Internet', 'yaxshi', "javob yo'qoladi"], ['Tugma', 'bir marta bosildi', 'ikki marta bosildi']], { dev: true }),
  term("Pul uchun to'rt xil test", 'Har biri boshqa turdagi xatoni ushlaydi.', [['test_invariant', "Jami pul o'zgarmaydi", 'ok', 'Invariant testi', "Yuzlab tasodifiy amal bajaring. Har biridan keyin jami pul o'zgarmaganini va balans manfiy emasligini tekshiring."], ['test_parallel', 'Qulf unutilmagan', 'ok', 'Parallel test', "Bitta hisobdan bir vaqtda ko'p so'rov yuboring. Qulf unutilgan bo'lsa, shu yerda bilinadi."], ['test_retry', 'Pul bir marta yuradi', 'ok', 'Takror testi', "Bir xil kalit bilan so'rovni bir necha marta yuboring. Pul faqat bir marta yurishi kerak."], ['test_fake_hub', "Tashqi xatoga chidaydi", 'ok', 'Tashqi xato testi', "Protsessing o'rniga soxta server qo'ying: rad etsin, jim tursin, kech javob bersin."]], { dev: true }),
  lab('mutants', 'Testlar xatoni ushlashini tekshiring', "Kodga ataylab xato qo'shing va qaysi test qizarishini kuzating.", { dev: true }),
  code('Tasodifiy amallar testi', "Misollarni o'zimiz emas, kompyuter o'ylab topadi.", `def test_random_transfers():
    seed = random.randrange(10**9)
    rnd = random.Random(seed)
    bank = Bank({"ali": 100_000, "vali": 50_000, "fee": 0})
    total = bank.total()

    for _ in range(500):
        src, dst = rnd.sample(["ali", "vali"], 2)
        bank.transfer(src, dst, rnd.randint(1, 80_000))

        assert bank.total() == total, f"seed={seed}"
        assert min(bank.balances()) >= 0, f"seed={seed}"`, [[2, 3, "seed tasodifiy sonlar boshlanishi. Test yiqilsa, shu son bilan aynan o'sha holatni takrorlaysiz."], [4, 5, "Boshlang'ich pulni eslab qolamiz. Komissiya hisobi ham ichida, aks holda jami kamayib ko'rinadi."], [7, 9, "500 ta tasodifiy o'tkazma. Pul yetmasa, transfer rad etadi, bu xato emas."], [11, 12, "Har amaldan keyin ikkita qoida: jami pul o'sha-o'sha, hech kim minusga tushmagan."]]),
  code("Yuzta so'rov bir vaqtda", "100 000 so'mdan 10 000 dan yuz marta so'raymiz. Faqat o'ntasi o'tishi kerak.", `async def test_parallel(client, new_account):
    ali = await new_account(balance=100_000)

    async def pay():
        return await client.post("/v1/payments",
            headers={"Idempotency-Key": str(uuid4())},
            json={"account": ali, "amount": 10_000})

    results = await asyncio.gather(*[pay() for _ in range(100)])

    paid = [r for r in results if r.status_code == 201]
    assert len(paid) == 10
    assert await balance_of(ali) == 0`, [[4, 7, "Har so'rovning kaliti boshqa: bular takror emas, yuzta alohida to'lov. Misolda komissiya yo'q."], [9, 9, "gather hammasini kutmasdan birga yuboradi."], [11, 13, "O'ntadan ko'p o'tsa, qulf ishlamayapti. Kam o'tsa, halol mijoz bekorga rad etilyapti."]], { more: "Bu testni haqiqiy PostgreSQL bilan o'tkazing. Xotiradagi soxta baza qulflarni haqiqiysidek ko'rsatmaydi." }),
  fix('Soxta protsessing nimalar qiladi', 'Haqiqiy tizimdagi yomon kunlarni testda oldindan yarating.', ['Soxta server', 'Kutilgan natija'], [['no', 'Rad etadi (51)', "FAILED, pul bo'shaydi", "51 kodini qaytaradi. Kutilgan natija: holat FAILED, band qilingan pul bo'shatilgan."], ['clock', 'Jim turadi', 'UNKNOWN, pul hali band', 'Javob bermaydi. Kutilgan natija: holat UNKNOWN, pul hali band, qayta yechilmagan.'], ['swap', 'Ikki marta xabar beradi', 'Pul bir marta yuradi', 'Bitta callback ikki marta keladi. Kutilgan natija: pul bir marta yurgan.'], ['letter', 'Kech javob beradi', "Yakuniy holat o'zgarmaydi", "Holat so'rovidan keyin eski xabar ham keladi. Kutilgan natija: yakuniy holat o'zgarmagan."]], { dev: true }),
] };
