import { p, callout, terms, scene, widget, quiz, table, code, flow } from './blocks.js';

export default {
  id: 'm6', icon: '⚙️', title: 'Backend dasturchi uchun fintech',
  desc: 'Pulni kodda saqlash, ledger dizayni, idempotency, konkurentlik, arxitektura va to\'lov API loyihalash.',
  lessons: [
    {
      id: 'm6-l1', title: 'Pulni kodda saqlash va ledger dizayni', icon: '🧱', minutes: 18,
      steps: [
        {
          title: 'Float — fintechning dushmani',
          blocks: [
            p(`<h2>0.1 + 0.2 ≠ 0.3</h2><p>Kompyuterda <code>float</code>/<code>double</code> ikkilik kasr bo'lib, ko'p o'nlik sonlarni aniq ifodalay olmaydi. Millionlab operatsiyada bu "tiyinlar" yo'qolib, reconciliation buziladi.</p>`),
            code(`>>> 0.1 + 0.2
0.30000000000000004          # ❌ float

>>> from decimal import Decimal
>>> Decimal('0.1') + Decimal('0.2')
Decimal('0.3')               # ✅ aniq

# Eng ishonchli usul: eng kichik birlikda butun son
amount_tiyin = 15_075_000    # 150 750,00 so'm`, 'python'),
            table(['Qoida', 'Nima uchun'], [
              ['Pulni <code>BIGINT</code> (tiyin/sent) yoki <code>NUMERIC(19,4)</code> da saqlang', 'Yaxlitlash xatolari yo\'q'],
              ['Har doim valyutani yonida saqlang (<code>amount</code> + <code>currency</code>)', '100 so\'m ≠ 100 dollar'],
              ['Yaxlitlash qoidasini aniq belgilang (banker\'s rounding / HALF_UP)', 'Komissiya hisobida 0,5 tiyin qayoqqa ketadi?'],
              ['JSON API da summani string yoki butun son sifatida bering', 'JavaScript Number katta sonlarda aniqlikni yo\'qotadi'],
            ]),
          ],
        },
        {
          title: 'Ledger jadvallarini loyihalash',
          blocks: [
            p(`<h2>Balansni "UPDATE balance" bilan emas, yozuvlar bilan saqlang</h2><p>Oddiy yondashuv — <code>accounts.balance</code> ustunini o'zgartirish. Lekin unda tarix yo'q: "bu pul qayerdan keldi?" degan savolga javob bera olmaysiz. Professional tizimlar <b>append-only ledger</b> ishlatadi:</p>`),
            code(`CREATE TABLE accounts (
  id          BIGSERIAL PRIMARY KEY,
  owner_id    BIGINT,
  type        TEXT NOT NULL,          -- 'user_wallet', 'fee_revenue', 'clearing', ...
  currency    CHAR(3) NOT NULL,       -- 'UZS'
  balance     BIGINT NOT NULL DEFAULT 0,  -- tez o'qish uchun kesh (entries yig'indisi)
  version     BIGINT NOT NULL DEFAULT 0   -- optimistic locking
);

CREATE TABLE journal (                -- bitta biznes-operatsiya
  id          BIGSERIAL PRIMARY KEY,
  kind        TEXT NOT NULL,          -- 'p2p_transfer', 'refund', 'fee'
  reference   TEXT UNIQUE NOT NULL,   -- tashqi ID / idempotency
  created_at  TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE entries (                -- har bir operatsiyaning qatorlari
  id          BIGSERIAL PRIMARY KEY,
  journal_id  BIGINT REFERENCES journal(id),
  account_id  BIGINT REFERENCES accounts(id),
  amount      BIGINT NOT NULL         -- +kredit / −debet, tiyinda
);
-- Qoida: har bir journal uchun SUM(entries.amount) = 0
-- UPDATE va DELETE yo'q: xato bo'lsa — teskari journal yoziladi.`, 'sql'),
            callout('dev', '<p><b>Reconciliation (solishtirish)</b>: har kecha skript (1) har bir journalda yig\'indi 0 ekanini, (2) <code>accounts.balance</code> = entries yig\'indisi ekanini, (3) bizning yozuvlar protsessing/bank reyestri bilan mos kelishini tekshiradi. Farq topilsa — alert.</p>'),
            widget('ledger'),
          ],
        },
        {
          title: 'Mini-test',
          blocks: [
            quiz([
              { q: '150 750,50 so\'mni bazada saqlashning eng yaxshi usuli?', opts: ['FLOAT 150750.5', 'BIGINT 15075050 (tiyinda)', 'VARCHAR "150 750,50"', 'DOUBLE'], a: 1, why: 'Butun son eng kichik birlikda — aniq va tez.' },
              { q: 'Ledgerdagi har bir operatsiya (journal) uchun qaysi shart doim bajarilishi kerak?', opts: ['Yozuvlar soni 2 ta', 'Yozuvlar summalari yig\'indisi 0', 'Summa musbat', 'Faqat bitta hisob'], a: 1, why: 'Double-entry: debetlar va kreditlar bir-birini muvozanatlaydi.' },
              { q: 'Reconciliation nima?', opts: ['Kodni refaktor qilish', 'O\'z yozuvlarimizni boshqa manbalar (bank, protsessing) va ichki invariantlar bilan solishtirish', 'Backup', 'Deploy'], a: 1, why: 'Fintechda har kungi solishtirish — majburiy jarayon.' },
            ]),
          ],
        },
      ],
    },
    {
      id: 'm6-l2', title: 'Idempotency: pulni ikki marta yechmaslik', icon: '🔁', minutes: 15,
      steps: [
        {
          title: 'Muammo va laboratoriya',
          blocks: [
            p(`<h2>Tarmoq ishonchsiz</h2><p>Mobil internet uziladi, server javobi yo'lda yo'qoladi, foydalanuvchi tugmani ikki marta bosadi. <b>Idempotent</b> operatsiya — necha marta takrorlansa ham natijasi bir marta bajarilgandek bo'ladi.</p>`),
            widget('idempotency'),
          ],
        },
        {
          title: '3D: takroriy so\'rov',
          blocks: [
            scene('backend-retry'),
            code(`# FastAPI misoli (soddalashtirilgan)
@app.post("/v1/transfers", status_code=201)
async def create_transfer(body: TransferIn, idem_key: str = Header(alias="Idempotency-Key")):
    # 1. Kalitni atomar egallash (Redis SET NX yoki DB UNIQUE constraint)
    saved = await idem.get(idem_key)
    if saved:
        if saved.request_hash != hash(body):          # bir kalit — boshqa so'rov?
            raise HTTPException(422, "Idempotency-Key boshqa so'rov uchun ishlatilgan")
        return saved.response                          # 2. Eski javobni qaytarish
    if not await idem.lock(idem_key, ttl=86400):
        raise HTTPException(409, "So'rov hali bajarilmoqda")

    result = await transfers.execute(body)             # 3. Haqiqiy ish
    await idem.save(idem_key, hash(body), result)      # 4. Javobni saqlash
    return result`, 'python'),
            callout('tip', '<p>Kalitni <b>mijoz</b> yaratadi (UUID) va qayta urinishlarda <b>o\'sha kalitni</b> yuboradi. Yangi "To\'lash" bosilganda — yangi kalit.</p>'),
            quiz([
              { q: 'Idempotency-Key ni kim yaratadi?', opts: ['Server', 'Mijoz (ilova), har bir yangi operatsiya uchun', 'Ma\'lumotlar bazasi', 'Protsessing'], a: 1, why: 'Mijoz kalitni yaratib, qayta urinishlarda aynan shu kalitni yuboradi.' },
              { q: 'Takroriy so\'rov kelganda server nima qilishi kerak?', opts: ['Operatsiyani yana bajarish', 'Xato qaytarish', 'Birinchi natijani qayta qaytarish', 'So\'rovni e\'tiborsiz qoldirish'], a: 2, why: 'Mijoz natijani bilishi kerak; operatsiya esa qayta bajarilmaydi.' },
              { q: 'Qaysi HTTP metodlar tabiatan idempotent?', opts: ['POST', 'GET, PUT, DELETE', 'Faqat PATCH', 'Hech biri'], a: 1, why: 'GET/PUT/DELETE spetsifikatsiya bo\'yicha idempotent; POST emas — shuning uchun unga kalit kerak.' },
            ]),
          ],
        },
      ],
    },
    {
      id: 'm6-l3', title: 'Konkurentlik va DB tranzaksiyalari', icon: '⚡', minutes: 15,
      steps: [
        {
          title: 'Race condition laboratoriyasi',
          blocks: [
            p(`<h2>Ikki so'rov — bitta hisob</h2><p>Ko'p oqimli serverda bir hisobga bir vaqtda bir nechta so'rov kelishi odatiy hol. Himoyasiz kod pulni "yo'qdan" yaratadi.</p>`),
            widget('race'),
          ],
        },
        {
          title: 'ACID va himoya usullari',
          blocks: [
            terms([
              ['Atomicity', 'Hammasi yoki hech narsa: debet bo\'lib, kredit bo\'lmay qolishi mumkin emas.'],
              ['Consistency', 'Tranzaksiyadan keyin barcha qoidalar (constraint) bajariladi: masalan, balans ≥ 0.'],
              ['Isolation', 'Parallel tranzaksiyalar bir-birining "yarim" holatini ko\'rmaydi.'],
              ['Durability', 'COMMIT bo\'ldimi — server o\'chsa ham ma\'lumot saqlanadi.'],
              ['Pessimistic lock', '<code>SELECT … FOR UPDATE</code>: qatorni qulflab, boshqalarni kutdirish.'],
              ['Optimistic lock', '<code>UPDATE … WHERE version = 7</code>: o\'zgartirilgan bo\'lsa — qayta urinish.'],
            ]),
            code(`-- Balans manfiy bo'lishini DB darajasida taqiqlash
ALTER TABLE accounts ADD CONSTRAINT balance_non_negative CHECK (balance >= 0);

-- Deadlock'dan qochish: ikki hisobni doim bir xil tartibda (id bo'yicha) qulflang
SELECT * FROM accounts WHERE id IN (:a, :b) ORDER BY id FOR UPDATE;`, 'sql'),
            callout('warn', '<p><b>Tashqi chaqiruvni DB tranzaksiyasi ichida qilmang!</b> Protsessing 30 soniya javob bermasa, qulf 30 soniya ushlanib, butun tizim to\'xtaydi. To\'g\'ri tartib: (1) PENDING yozing va commit, (2) tashqi chaqiruv, (3) yangi tranzaksiyada natijani yozing.</p>'),
            quiz([
              { q: 'Ikki parallel yechish so\'rovidan himoyaning eng sodda va ishonchli usuli?', opts: ['Kodda if tekshiruvi', 'Atomar UPDATE … WHERE balance >= summa yoki qator qulfi', 'Sleep qo\'shish', 'Frontendda tugmani o\'chirish'], a: 1, why: 'Himoya ma\'lumotlar bazasi darajasida bo\'lishi kerak.' },
              { q: 'Deadlock\'ning oldini olish uchun?', opts: ['Qulflarni doim bir xil tartibda olish', 'Ko\'proq server', 'Indekslarni o\'chirish', 'Tranzaksiyasiz ishlash'], a: 0, why: 'Bir xil tartib aylana kutishni (cycle) yo\'q qiladi.' },
            ]),
          ],
        },
      ],
    },
    {
      id: 'm6-l4', title: 'Fintech backend arxitekturasi (3D)', icon: '🏗', minutes: 20,
      steps: [
        {
          title: 'Bitta o\'tkazmaning hayoti',
          blocks: [
            p(`<h2>Servislar, baza va navbatlar</h2><p>Endi barchasini birlashtiramiz: API Gateway, Transfer servisi, Redis, PostgreSQL, tashqi protsessing, Kafka va Notification servisi.</p>`),
            scene('backend', ['backend', 'backend-retry']),
          ],
        },
        {
          title: 'Holatlar mashinasi va patternlar',
          blocks: [
            p(`<h2>Transfer holatlari (state machine)</h2>`),
            flow([['🆕', 'CREATED'], ['⏳', 'PENDING'], ['❓', 'UNKNOWN<br><small>timeout</small>'], ['✅', 'SUCCESS'], ['❌', 'FAILED'], ['↩️', 'REVERSED']]),
            p(`<p>Har bir o'tish qat'iy belgilangan: masalan, <code>SUCCESS → PENDING</code> mumkin emas. Har bir o'zgarish <code>transfer_events</code> jadvaliga yoziladi (audit).</p>`),
            table(['Pattern', 'Qaysi muammoni hal qiladi'], [
              ['<b>Transactional Outbox</b>', 'DB ga yozildi, lekin Kafka ga xabar ketmay qoldi (yoki aksincha)'],
              ['<b>Saga</b>', 'Bir nechta servisdagi operatsiya: biror qadam yiqilsa — kompensatsiya (teskari amal)'],
              ['<b>Status polling / reconciliation</b>', 'Timeout bo\'lgan (UNKNOWN) operatsiyalarning haqiqiy natijasini aniqlash'],
              ['<b>Circuit breaker</b>', 'Tashqi tizim ishlamay qolganda unga cheksiz so\'rov yuborib, o\'zimizni ham yiqitmaslik'],
              ['<b>Rate limiting</b>', 'Brute-force (OTP terish), card testing va DDoS'],
              ['<b>Audit log</b>', 'Kim, qachon, nimani o\'zgartirdi — regulyator va tergov uchun'],
            ]),
            quiz([
              { q: 'Protsessing 30 soniyada javob bermadi. Transfer holati?', opts: ['FAILED', 'SUCCESS', 'UNKNOWN — keyin status-so\'rov bilan aniqlanadi', 'O\'chirib yuborish'], a: 2, why: 'Timeout — natija noma\'lum degani. Pul yechilgan bo\'lishi ham mumkin.' },
              { q: 'Transactional Outbox nima uchun kerak?', opts: ['Tezlik uchun', 'DB yozuvi va hodisa nashri birga, atomar bo\'lishi uchun', 'Logging uchun', 'Kesh uchun'], a: 1, why: 'Hodisa DB tranzaksiyasining bir qismi sifatida yoziladi, keyin alohida jarayon uni navbatga chiqaradi.' },
            ]),
          ],
        },
      ],
    },
    {
      id: 'm6-l5', title: 'To\'lov API loyihalash + amaliy loyiha', icon: '🧪', minutes: 25,
      steps: [
        {
          title: 'Yaxshi to\'lov API qoidalari',
          blocks: [
            code(`POST /v1/transfers
Idempotency-Key: 4b1d8c1e-3c1f-4f7e-9b0a-2f0c6f7d9a11
Authorization: Bearer <JWT>

{ "source": { "card_token": "tok_8f21" },
  "destination": { "pan": "8600120000003456" },
  "amount": { "value": "15000000", "currency": "UZS" },   // tiyinda, string
  "description": "Qarzni qaytarish" }

201 Created
{ "id": "tr_01HZX…", "status": "PENDING",
  "amount": { "value": "15000000", "currency": "UZS" },
  "fee": { "value": "75000", "currency": "UZS" },
  "created_at": "2026-12-18T10:15:00Z" }

GET /v1/transfers/tr_01HZX…        → holatni tekshirish
POST /v1/transfers/tr_01HZX…/reverse`, 'http'),
            table(['Qoida', 'Izoh'], [
              ['Resurs-yo\'naltirilgan URL, versiya (<code>/v1</code>)', 'Mijozlarni buzmasdan API ni rivojlantirish'],
              ['Har bir POST — Idempotency-Key bilan', 'Takroriy so\'rovlardan himoya'],
              ['Summa — eng kichik birlikda, string', 'Aniqlik'],
              ['Asinxron natija: <code>PENDING</code> + webhook / polling', 'Tashqi tizimlar sekin bo\'lishi mumkin'],
              ['Mashina o\'qiy oladigan xato kodlari', '<code>{"error":{"code":"insufficient_funds","message":"…"}}</code>'],
              ['Shaxsiy ma\'lumotni log qilmaslik', 'PAN → 8600****3456'],
            ]),
          ],
        },
        {
          title: 'Amaliy loyiha: "MiniPay"',
          blocks: [
            p(`<h2>O'quvchilar uchun topshiriq</h2>
              <p>Shu kursda o'rganilganlarni amalda qo'llash uchun kichik to'lov tizimi backendini yozing (istalgan til / framework).</p>
              <h3>1-bosqich: Ledger</h3>
              <ul>
                <li><code>accounts</code>, <code>journal</code>, <code>entries</code> jadvallari (6.1-dars).</li>
                <li><code>POST /accounts</code>, <code>GET /accounts/{id}</code> (balans entries'dan hisoblanadi).</li>
                <li><code>POST /deposits</code> — "kassadan" hisobni to'ldirish (Dt kassa / Kt mijoz).</li>
              </ul>
              <h3>2-bosqich: O'tkazma</h3>
              <ul>
                <li><code>POST /transfers</code> — Idempotency-Key majburiy, 0,5% komissiya alohida "fee_revenue" hisobiga.</li>
                <li>Race condition himoyasi (6.3-dars), balans manfiy bo'lmasin.</li>
                <li>Holatlar: PENDING → SUCCESS / FAILED.</li>
              </ul>
              <h3>3-bosqich: Ishonchlilik</h3>
              <ul>
                <li>"Soxta protsessing" servisi: tasodifan 20% so'rovda timeout, 10% da "51" qaytaradi.</li>
                <li>UNKNOWN holatlarni har daqiqada tekshiradigan worker.</li>
                <li>Kechki reconciliation skripti: barcha journal yig'indilari 0, balanslar mos.</li>
              </ul>
              <h3>Qabul qilish mezonlari</h3>
              <ul>
                <li>100 ta parallel so'rov testida (masalan, k6 yoki locust) jami pul o'zgarmaydi.</li>
                <li>Bir xil Idempotency-Key bilan 10 ta so'rov → bitta o'tkazma.</li>
                <li>README da arxitektura sxemasi va holatlar diagrammasi.</li>
              </ul>`),
            callout('tip', '<p><b>O\'qituvchiga:</b> loyihani guruhlarga bo\'lib berish mumkin: bir guruh "bank", ikkinchisi "protsessing", uchinchisi "mobil ilova backendi" — keyin ularni bir-biriga ulab, butun zanjirni (2.3-dars sahnasini) jonli takrorlang.</p>'),
          ],
        },
      ],
    },
  ],
};
