import { code, lab, show, seq, book, graph, term, fix, panes, check, stairs } from './cards.js';
import { accounts, balance, queue, testing } from './m6-ledger.js';

export default {
  id: 'm6', title: 'Backend dasturchi uchun',
  lessons: [
    { id: 'm6-l1', title: 'Pulni kodda saqlash', img: 'db', cards: [
      code("0.1 + 0.2 aniq 0.3 emas", 'Kompyuterda 0.3 chiqmaydi. Pul uchun bu xavfli.', `>>> 0.1 + 0.2
0.30000000000000004

>>> from decimal import Decimal
>>> Decimal('0.1') + Decimal('0.2')
Decimal('0.3')

# 150 750,00 so'm, tiyinda
amount_tiyin = 15_075_000`, [[1, 2, "<b>float</b> o'nlik kasrni aniq saqlay olmaydi. Millionlab amalda tiyinlar yo'qoladi."], [4, 6, '<b>Decimal</b> aniq hisoblaydi.'], [8, 9, "Eng ishonchlisi: eng kichik birlikda butun son. So'm emas, tiyin."]]),
      check('Pul uchun 4 qoida', "Bularni boshidan qiling, keyin o'zgartirish qiyin.", [["Butun son", '<code>BIGINT</code> (tiyin) yoki <code>NUMERIC(19,4)</code>.', '1'], ['Valyutasi yonida', "<code>amount</code> va <code>currency</code> doim birga: 100 so'm 100 dollar emas.", '2'], ['Yaxlitlash qoidasi', 'Yarim tiyin qayerga ketishini oldindan belgilang.', '3'], ['JSONda matn', 'JavaScript juda katta sonlarda adashadi. Summani string qilib bering.', '4']], { dev: true }),
      panes("Balansni o'zgartirmang, yozuv qo'shing", "Shunda har bir so'm qayerdan kelganini ko'rsatish mumkin.", [['Faqat oxirgi raqam', 'UPDATE accounts\n   SET balance = 450000\n WHERE id = 7;', "Tarix yo'q, xatoni topib bo'lmaydi", 'no'], ["Har o'zgarish yozilgan", 'INSERT INTO entries\n  (account_id, amount)\nVALUES (7, -50000);', "Balans = yozuvlar yig'indisi", 'ok']], { dev: true }),
      code('Uchta jadval yetarli', 'Hisob, amal va uning yozuvlari.', `CREATE TABLE accounts (
  id       BIGSERIAL PRIMARY KEY,
  type     TEXT NOT NULL,
  currency CHAR(3) NOT NULL,
  balance  BIGINT NOT NULL DEFAULT 0
);

CREATE TABLE journal (
  id        BIGSERIAL PRIMARY KEY,
  kind      TEXT NOT NULL,
  reference TEXT UNIQUE NOT NULL
);

CREATE TABLE entries (
  id         BIGSERIAL PRIMARY KEY,
  journal_id BIGINT REFERENCES journal(id),
  account_id BIGINT REFERENCES accounts(id),
  amount     BIGINT NOT NULL
);`, [[1, 6, "<b>Hisoblar.</b> balance tez o'qish uchun nusxa, asl manba entries."], [8, 12, "<b>Amal:</b> bitta o'tkazma yoki qaytarish. reference takrorlanmaydi."], [14, 19, "<b>Yozuvlar:</b> + yoki −. Bitta amalning yozuvlari yig'indisi doim 0. O'chirish va o'zgartirish yo'q."]]),
      lab('ledger', "Muvozanat buzilganda", '«Xatoli kod»ni bosing va raqamlarni solishtiring.'),
      book('Har kecha solishtirish', "Bizning yozuvlar bank va protsessing ro'yxatiga mos bo'lsin.", ["To'lov", 'Bizda', 'Protsessingda'], [[['tr_101', '75 000', '75 000']], [['tr_102', '40 000', '40 000']], [['tr_103', '100 000', "yo'q"], 'bad'], [['Jami', '215 000', '115 000'], 'sum']], { dev: true, more: "Bu <b>reconciliation</b>. Skript uch narsani tekshiradi: har amal yig'indisi 0; balans yozuvlar yig'indisiga teng; tashqi reyestr bilan farq yo'q. Farq topilsa, darhol ogohlantiradi." }),
    ] },
    accounts,
    balance,
    { id: 'm6-l2', title: 'Pulni ikki marta yechmaslik', img: 'swap', cards: [
      show('backend-retry', "Javob yo'lda yo'qoldi", "Ilova qayta yubordi, lekin pul bir marta yechiladi."),
      lab('idempotency', "Kalitsiz to'lab ko'ring", "Bir necha marta to'lang, keyin kalitni yoqib solishtiring."),
      seq('Kalitni ilova yaratadi', "Qayta urinishda kalit o'sha. Yangi to'lovda yangi kalit.", [['phone', 'Ilova'], ['server', 'Server'], ['safe', 'Redis']], [[0, 1, "To'lov, kalit: c1a7"], [1, 2, 'c1a7 ni qidiradi'], [2, 1, "Yo'q", 'resp'], [1, 1, 'Pulni yechadi'], [1, 2, 'Javobni saqlaydi'], [1, 0, "Javob yo'qoldi", 'no'], [0, 1, 'Takror, kalit: c1a7'], [2, 1, 'Tayyor javob', 'resp'], [1, 0, "O'sha javob", 'resp']], { dev: true, more: "GET, PUT, DELETE o'zi idempotent. POST esa yo'q, shuning uchun unga <code>Idempotency-Key</code> kerak." }),
      code('Server tomoni', "Kalitni tekshir, ishni qil, javobni saqla.", `@app.post("/v1/transfers", status_code=201)
async def create_transfer(body: TransferIn, idem_key: str = Header(alias="Idempotency-Key")):
    saved = await idem.get(idem_key)
    if saved:
        if saved.request_hash != body_hash(body):
            raise HTTPException(422, "Kalit boshqa so'rov uchun ishlatilgan")
        return saved.response

    if not await idem.lock(idem_key, ttl=86400):
        raise HTTPException(409, "So'rov hali bajarilmoqda")

    result = await transfers.execute(body)
    await idem.save(idem_key, body_hash(body), result)
    return result`, [[3, 7, "Kalit avval ko'rilgan: ishni qilmaymiz, eski javobni qaytaramiz. So'rov boshqacha bo'lsa, xato."], [9, 10, "Kalitni band qilamiz: bir vaqtda ikkita so'rov kelsa, faqat bittasi o'tadi."], [12, 14, "Ishni bajaramiz va javobni kalit ostida saqlaymiz."]]),
    ] },
    { id: 'm6-l3', title: "Ikki so'rov bir vaqtda", img: 'clock', cards: [
      lab('race', "100 000 dan ikki kishi 80 000 oladi", "Uchala usulni ishga tushirib, natijasini solishtiring."),
      panes("Qulflashning ikki yo'li", 'Kutdirish yoki qayta urinish.', [['Oldindan qulflash', 'SELECT * FROM accounts\n WHERE id = 7\n   FOR UPDATE;', 'Boshqalar navbat kutadi'], ['Versiyani tekshirish', 'UPDATE accounts\n   SET balance = 20000,\n       version = 8\n WHERE id = 7\n   AND version = 7;', "0 qator o'zgarsa, boshidan boshlaydi"]], { dev: true, more: 'Birinchisi pessimistik, ikkinchisi optimistik qulf deyiladi.' }),
      check("ACID: bazaning 4 va'dasi", "Pul bilan ishlashda to'rttalasi ham kerak.", [['Hammasi yoki hech narsa', "Pul bir hisobdan ayrilib, ikkinchisiga qo'shilmay qolmaydi.", 'A'], ['Qoidalar buzilmaydi', "Masalan, balans manfiy bo'lmaydi.", 'C'], ['Bir-biriga xalaqit bermaydi', "Yarim bajarilgan ish boshqalarga ko'rinmaydi.", 'I'], ['Saqlandi, demak saqlandi', "Server o'chsa ham yo'qolmaydi.", 'D']], { dev: true }),
      code('Bazadagi ikki himoya', "Kod xato qilsa ham, baza to'xtatadi.", `ALTER TABLE accounts
  ADD CONSTRAINT balance_non_negative CHECK (balance >= 0);

SELECT * FROM accounts
 WHERE id IN (:a, :b)
 ORDER BY id
   FOR UPDATE;`, [[1, 2, "Balans manfiy bo'ladigan yozuvni baza qabul qilmaydi."], [4, 7, "Ikki hisobni doim bir xil tartibda qulflaymiz. Aks holda ikki so'rov bir-birini abadiy kutib qoladi (deadlock)."]]),
      seq('Tashqi tizimni qulf ichida kutmang', "Protsessing 30 soniya jim tursa, hamma to'xtab qoladi.", [['server', 'Server'], ['db', 'Baza'], ['hub', 'Protsessing']], [[0, 1, 'PENDING yozing'], [1, 0, 'Saqlandi, qulf ochildi', 'resp'], [0, 2, "Pul yeching (qulfsiz so'rov)"], [2, 0, '30 soniyadan keyin javob', 'resp'], [0, 1, 'Natijani yozing']], { dev: true }),
    ] },
    { id: 'm6-l4', title: "To'lov tizimi arxitekturasi", img: 'server', cards: [
      show(['backend', 'backend-retry'], "Bitta tugma ortidagi serverlar", "So'rov eshikdan kirib, bazaga va navbatga boradi."),
      graph("O'tkazmaning holatlari", "Orqaga qaytish yo'q: SUCCESS hech qachon PENDING bo'lmaydi.", [['c', 0, 1, 'CREATED', 'yaratildi'], ['p', 1, 1, 'PENDING', 'kutilmoqda', 'wait'], ['s', 2, 1, 'SUCCESS', 'bajarildi', 'ok'], ['r', 2, 0, 'REVERSED', 'qaytarildi'], ['u', 1, 2, 'UNKNOWN', "javob yo'q", 'wait'], ['f', 0, 2, 'FAILED', 'rad etildi', 'no']], [['c', 'p'], ['p', 's'], ['s', 'r'], ['p', 'u'], ['p', 'f', '', 'no'], ['u', 'f', '', 'no'], ['u', 's']], { dev: true, more: "SUCCESS dan keyin faqat <code>REVERSED</code> bo'lishi mumkin. Har bir o'zgarish <code>transfer_events</code> jadvaliga yoziladi." }),
      fix('Oltita foydali usul', 'Har biri bitta muammoni yechadi.', ['Muammo', 'Yechim'], [['letter', 'Yozildi, xabar ketmay qoldi', 'Outbox', "Bazaga yozildi, lekin xabar ketmay qoldi. Yechim: xabarni ham o'sha tranzaksiyada yozish."], ['swap', "Zanjir o'rtada uzildi", 'Saga', 'Bir necha servisdan biri yiqildi. Yechim: oldingilarini teskari amal bilan qaytarish.'], ['clock', 'Javob kelmadi', "Holatni so'rash", "Javob kelmadi. Yechim: keyinroq natijani so'rab aniqlash."], ['no', "Tashqi tizim o'chib qoldi", 'Circuit breaker', "Tashqi tizim o'chib qoldi. Yechim: unga so'rov yuborishni vaqtincha to'xtatish."], ['shield', 'Kodni terib topishyapti', 'Rate limit', 'Kodni taxmin qilib terishyapti. Yechim: urinishlar sonini cheklash.'], ['doc', "Kim o'zgartirgani noma'lum", 'Audit log', "Kim, qachon, nimani o'zgartirdi? Hammasi yozib boriladi."]], { dev: true }),
    ] },
    queue,
    testing,
    { id: 'm6-l5', title: "O'z to'lov tizimingizni yozing", img: 'chart', cards: [
      code("Yaxshi to'lov so'rovi", 'Kalit, token va butun son.', `POST /v1/transfers
Idempotency-Key: 4b1d8c1e-3c1f-4f7e-9b0a-2f0c6f7d9a11
Authorization: Bearer <JWT>

{ "source":      { "card_token": "tok_8f21" },
  "destination": { "pan": "8600120000003456" },
  "amount":      { "value": "15000000", "currency": "UZS" } }

201 Created
{ "id": "tr_01HZX", "status": "PENDING",
  "fee": { "value": "75000", "currency": "UZS" } }`, [[1, 3, "Manzilda versiya bor (/v1). Har POST o'z kaliti bilan keladi."], [5, 7, "Yuboruvchi karta raqami o'rniga token. Summa tiyinda va matn ko'rinishida: 150 000,00 so'm."], [9, 11, "Darhol PENDING qaytaramiz. Yakuniy natija webhook yoki <code>GET /v1/transfers/{id}</code> orqali."]], { more: "Xatolar ham mashina o'qiydigan bo'lsin: <code>{\"error\":{\"code\":\"insufficient_funds\"}}</code>. Logda karta raqami yashirilsin: 8600****3456." }),
      stairs('Loyiha: MiniPay', "Uch bosqichda kichik to'lov tizimi yozasiz.", [['Daftar', 'hisoblar va yozuvlar', '<code>accounts</code>, <code>journal</code>, <code>entries</code>. <code>POST /accounts</code>, <code>GET /accounts/{id}</code>, <code>POST /deposits</code>.'], ["O'tkazma", 'kalit, komissiya, holat', "<code>POST /transfers</code>: Idempotency-Key majburiy, 0,5% komissiya alohida hisobga, balans manfiy bo'lmaydi, holat PENDING dan SUCCESS yoki FAILED ga o'tadi."], ['Ishonchlilik', 'xatoga chidash', "Soxta protsessing yozing: 20% so'rovda javob bermasin, 10% da 51 qaytarsin. UNKNOWN holatlarni har daqiqada tekshiring, kechasi solishtiring."]], { dev: true }),
      term('Tayyor deb hisoblanadi, agar…', "Uchala sinovdan o'tsa.", [['test_parallel PASS', "100 ta so'rov, jami pul o'sha", 'ok', "100 ta parallel so'rov", "Jami pul o'zgarmaydi. (k6 yoki locust bilan sinang)"], ['test_same_key PASS', "10 ta so'rov, 1 ta o'tkazma", 'ok', "Bitta kalit, 10 so'rov", "Faqat bitta o'tkazma bo'ladi."], ['README.md OK', 'sxema va holatlar chizmasi', 'ok', 'README', 'Arxitektura sxemasi va holatlar chizmasi bor.']], { dev: true, more: "<b>O'qituvchiga:</b> guruhlarga bo'ling: biri «bank», biri «protsessing», biri «ilova». Oxirida ularni ulab, butun zanjirni ishga tushiring." }),
    ] },
  ],
};
