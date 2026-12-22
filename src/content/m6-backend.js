import { big, tiles, vs, path, lab, show, code } from './cards.js';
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
      tiles('Pul uchun 4 qoida', "Bularni boshidan qiling, keyin o'zgartirish qiyin.", [['coins', 'Butun son', '<code>BIGINT</code> (tiyin) yoki <code>NUMERIC(19,4)</code>.'], ['globe', 'Valyutasi yonida', "<code>amount</code> va <code>currency</code> doim birga: 100 so'm 100 dollar emas."], ['scales', 'Yaxlitlash qoidasi', 'Yarim tiyin qayerga ketishini oldindan belgilang.'], ['letter', 'JSONda matn', "JavaScript juda katta sonlarda adashadi. Summani string qilib bering."]], { dev: true }),
      vs("Balansni o'zgartirmang, yozuv qo'shing", "Shunda har bir so'm qayerdan kelganini ko'rsatish mumkin.", ['no', 'UPDATE balance', ["Tarix yo'q", 'Xatoni topib bo\'lmaydi']], ['ledger', 'INSERT entries', ["Har o'zgarish yozilgan", "Balans = yozuvlar yig'indisi"]], { dev: true }),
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
      big('scales', 'Har kecha solishtirish', "Bizning yozuvlar bank va protsessing ro'yxatiga mos bo'lsin.", { dev: true, more: "Bu <b>reconciliation</b>. Skript uch narsani tekshiradi: har amal yig'indisi 0; balans yozuvlar yig'indisiga teng; tashqi reyestr bilan farq yo'q. Farq topilsa, darhol ogohlantiradi." }),
    ] },
    accounts,
    balance,
    { id: 'm6-l2', title: 'Pulni ikki marta yechmaslik', img: 'swap', cards: [
      show('backend-retry', "Javob yo'lda yo'qoldi", "Ilova qayta yubordi, lekin pul bir marta yechiladi."),
      lab('idempotency', "Kalitsiz to'lab ko'ring", "Bir necha marta to'lang, keyin kalitni yoqib solishtiring."),
      path('Kalitni ilova yaratadi', "Qayta urinishda kalit o'sha. Yangi to'lovda yangi kalit.", 'msg', [['phone', 'Ilova', 'kalit: c1a7'], ['server', 'Server', "c1a7 ko'rilganmi?"], ['safe', 'Redis', 'javobi saqlangan']], { dev: true, more: "GET, PUT, DELETE o'zi idempotent. POST esa yo'q, shuning uchun unga <code>Idempotency-Key</code> kerak." }),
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
      vs('Qulflashning ikki yo\'li', "Kutdirish yoki qayta urinish.", ['lock', 'Oldindan qulflash', ['SELECT … FOR UPDATE', 'Boshqalar kutadi']], ['swap', 'Versiyani tekshirish', ['WHERE version = 7', "O'zgargan bo'lsa, qaytadan"]], { dev: true, more: "Birinchisi pessimistik, ikkinchisi optimistik qulf deyiladi." }),
      tiles('ACID: bazaning 4 va\'dasi', "Pul bilan ishlashda to'rttalasi ham kerak.", [['=A', 'Hammasi yoki hech narsa', "Pul bir hisobdan ayrilib, ikkinchisiga qo'shilmay qolmaydi."], ['=C', 'Qoidalar buzilmaydi', 'Masalan, balans manfiy bo\'lmaydi.'], ['=I', "Bir-biriga xalaqit bermaydi", "Yarim bajarilgan ish boshqalarga ko'rinmaydi."], ['=D', "Saqlandi, demak saqlandi", "Server o'chsa ham yo'qolmaydi."]], { dev: true }),
      code('Bazadagi ikki himoya', "Kod xato qilsa ham, baza to'xtatadi.", `ALTER TABLE accounts
  ADD CONSTRAINT balance_non_negative CHECK (balance >= 0);

SELECT * FROM accounts
 WHERE id IN (:a, :b)
 ORDER BY id
   FOR UPDATE;`, [[1, 2, "Balans manfiy bo'ladigan yozuvni baza qabul qilmaydi."], [4, 7, "Ikki hisobni doim bir xil tartibda qulflaymiz. Aks holda ikki so'rov bir-birini abadiy kutib qoladi (deadlock)."]]),
      path('Tashqi tizimni qulf ichida kutmang', "Protsessing 30 soniya jim tursa, hamma to'xtab qoladi.", null, [['db', 'PENDING yozing', 'va saqlang'], ['hub', "So'rov yuboring", 'qulfsiz'], ['db', 'Natijani yozing', 'yangi tranzaksiya']], { dev: true }),
    ] },
    { id: 'm6-l4', title: "To'lov tizimi arxitekturasi", img: 'server', cards: [
      show(['backend', 'backend-retry'], "Bitta tugma ortidagi serverlar", "So'rov eshikdan kirib, bazaga va navbatga boradi."),
      path("O'tkazmaning holatlari", "Orqaga qaytish yo'q: SUCCESS hech qachon PENDING bo'lmaydi.", null, [['=🆕', 'CREATED'], ['=⏳', 'PENDING'], ['=❓', 'UNKNOWN', "javob yo'q"], ['=✅', 'SUCCESS', 'yoki FAILED']], { dev: true, more: "SUCCESS dan keyin faqat <code>REVERSED</code> bo'lishi mumkin. Har bir o'zgarish <code>transfer_events</code> jadvaliga yoziladi." }),
      tiles('Oltita foydali usul', 'Har biri bitta muammoni yechadi.', [['letter', 'Outbox', "Bazaga yozildi, lekin xabar ketmay qoldi. Yechim: xabarni ham o'sha tranzaksiyada yozish."], ['swap', 'Saga', "Bir necha servisdan biri yiqildi. Yechim: oldingilarini teskari amal bilan qaytarish."], ['clock', "Holatni so'rash", "Javob kelmadi. Yechim: keyinroq natijani so'rab aniqlash."], ['no', 'Circuit breaker', "Tashqi tizim o'chib qoldi. Yechim: unga so'rov yuborishni vaqtincha to'xtatish."], ['shield', 'Rate limit', "Kodni taxmin qilib terishyapti. Yechim: urinishlar sonini cheklash."], ['doc', 'Audit log', "Kim, qachon, nimani o'zgartirdi? Hammasi yozib boriladi."]], { dev: true }),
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
      tiles('Loyiha: MiniPay', "Uch bosqichda kichik to'lov tizimi yozasiz.", [['ledger', '1. Daftar', "<code>accounts</code>, <code>journal</code>, <code>entries</code>. <code>POST /accounts</code>, <code>GET /accounts/{id}</code>, <code>POST /deposits</code>."], ['swap', "2. O'tkazma", "<code>POST /transfers</code>: Idempotency-Key majburiy, 0,5% komissiya alohida hisobga, balans manfiy bo'lmaydi, holat PENDING dan SUCCESS yoki FAILED ga o'tadi."], ['shield', '3. Ishonchlilik', "Soxta protsessing yozing: 20% so'rovda javob bermasin, 10% da 51 qaytarsin. UNKNOWN holatlarni har daqiqada tekshiring, kechasi solishtiring."]], { dev: true }),
      tiles('Tayyor deb hisoblanadi, agar…', "Uchala sinovdan o'tsa.", [['scales', "100 ta parallel so'rov", "Jami pul o'zgarmaydi. (k6 yoki locust bilan sinang)", 'ok'], ['key', "Bitta kalit, 10 so'rov", "Faqat bitta o'tkazma bo'ladi.", 'ok'], ['doc', 'README', 'Arxitektura sxemasi va holatlar chizmasi bor.', 'ok']], { dev: true, more: "<b>O'qituvchiga:</b> guruhlarga bo'ling: biri «bank», biri «protsessing», biri «ilova». Oxirida ularni ulab, butun zanjirni ishga tushiring." }),
    ] },
  ],
};
