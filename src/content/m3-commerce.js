import { p, callout, terms, analogy, scene, quiz, table, code } from './blocks.js';

export default {
  id: 'm3', icon: '🛒', title: 'Do\'kon va internet to\'lovlari',
  desc: 'POS-terminal, 4 tomonlama model, interchange, online to\'lov, 3-D Secure, qaytarish va chargeback.',
  lessons: [
    {
      id: 'm3-l1', title: 'Do\'konda to\'lov: 4 tomonlama model (3D)', icon: '🏪', minutes: 18,
      steps: [
        {
          title: 'POS to\'lovni kuzating',
          blocks: [
            p(`<h2>$100 lik xarid kimlar o'rtasida bo'linadi?</h2><p>Xalqaro karta bilan do'konda to'lov — klassik <b>4 tomonlama model</b>: karta egasi, emitent, do'kon (merchant), ekvayer. O'rtada to'lov tizimi qoidalarni boshqaradi.</p>`),
            scene('pos'),
          ],
        },
        {
          title: 'Komissiyalar: kim qancha oladi?',
          blocks: [
            p(`<h2>MDR = Interchange + Scheme fee + Ekvayer ulushi</h2>`),
            table(['Komissiya', 'Kim to\'laydi → kimga', 'Misoldagi qiymat'], [
              ['<b>MDR</b> (Merchant Discount Rate)', 'Do\'kon → ekvayer (jami)', '2,0% = $2.00'],
              ['<b>Interchange</b>', 'Ekvayer → emitent', '1,5% = $1.50'],
              ['<b>Scheme fee</b>', 'Ikkala bank → to\'lov tizimi', '0,1% = $0.10'],
              ['<b>Ekvayer marjasi</b>', 'Ekvayerda qoladi', '0,4% = $0.40'],
            ]),
            callout('info', '<p>Kartangizdagi <b>keshbek</b> qayerdan keladi? Asosan interchangedan! Do\'kon to\'lagan komissiyaning bir qismini emitent sizga qaytaradi — shunday qilib sizni kartadan ko\'proq foydalanishga undaydi.</p>'),
            terms([
              ['MCC', 'Merchant Category Code — do\'kon turi kodi (5411 — oziq-ovqat, 5812 — restoran). Keshbek va cheklovlar shunga qarab ishlaydi.'],
              ['Terminal ID / Merchant ID', 'Terminal va do\'konning tizimdagi identifikatorlari.'],
              ['Batch / smena yopish', 'Kun davomidagi operatsiyalarni ekvayerga kliring uchun yuborish.'],
              ['Pre-authorization', 'Oldindan bloklash (mehmonxona, avtoijara) — keyin yakuniy summa bilan "completion".'],
            ]),
          ],
        },
        {
          title: 'Mini-test',
          blocks: [
            quiz([
              { q: 'Interchange to\'lovi kimga tushadi?', opts: ['Do\'konga', 'Ekvayerga', 'Emitent bankka', 'Xaridorga'], a: 2, why: 'Interchange ekvayerdan emitentga to\'lanadi.' },
              { q: 'POS terminal so\'rovni birinchi navbatda kimga yuboradi?', opts: ['Emitentga', 'Ekvayerga', 'Markaziy bankka', 'To\'g\'ridan-to\'g\'ri to\'lov tizimiga'], a: 1, why: 'Terminal ekvayer bankniki, xabar avval unga boradi.' },
              { q: 'Chip kartaning magnit tasmadan asosiy afzalligi?', opts: ['Tezroq', 'Har bir to\'lov uchun yangi kriptogramma yaratadi', 'Arzonroq', 'Ko\'proq pul sig\'adi'], a: 1, why: 'Dinamik kriptogramma (ARQC) tufayli ma\'lumotni nusxalab qayta ishlatib bo\'lmaydi.' },
            ]),
          ],
        },
      ],
    },
    {
      id: 'm3-l2', title: 'Online to\'lov va 3-D Secure (3D)', icon: '🌐', minutes: 20,
      steps: [
        {
          title: 'Internetda karta qanday ishlaydi',
          blocks: [
            p(`<h2>Karta ko'rinmaydi — xavf ko'proq</h2><p>Internetda sotuvchi kartani ham, sizni ham ko'rmaydi (<b>card-not-present</b>). Shuning uchun qo'shimcha himoya — <b>3-D Secure</b> (SMS-kod yoki bank ilovasida tasdiqlash) va <b>tokenizatsiya</b> ishlatiladi.</p>`),
            scene('ecom3ds'),
          ],
        },
        {
          title: 'Backend dasturchi uchun: integratsiya',
          blocks: [
            p(`<h2>Do'kon backendi PSP bilan qanday ishlaydi?</h2>
              <ol>
                <li>Backend PSP API orqali <b>to'lov yaratadi</b> va to'lov sahifasi havolasini oladi.</li>
                <li>Foydalanuvchi PSP sahifasida karta kiritadi (do'kon karta raqamini ko'rmaydi).</li>
                <li>PSP natijani <b>webhook</b> orqali backendga yuboradi. Backend imzoni tekshiradi.</li>
                <li>Backend buyurtma holatini <code>PAID</code> ga o'zgartiradi — faqat webhookdan keyin!</li>
              </ol>`),
            code(`// Express.js: PSP webhook'ini qabul qilish (soddalashtirilgan)
app.post('/webhooks/psp', express.raw({ type: '*/*' }), async (req, res) => {
  // 1. Imzoni tekshirish — aks holda har kim "to'landi" deb yuborishi mumkin
  const expected = hmacSHA256(process.env.PSP_SECRET, req.body);
  if (!timingSafeEqual(expected, req.header('X-Signature'))) return res.sendStatus(401);

  const event = JSON.parse(req.body);
  // 2. Idempotent qayta ishlash — PSP bitta webhookni bir necha marta yuborishi mumkin
  const already = await db.webhookEvents.findUnique({ where: { id: event.id } });
  if (already) return res.sendStatus(200);

  await db.$transaction([
    db.webhookEvents.create({ data: { id: event.id } }),
    db.orders.update({ where: { id: event.order_id }, data: { status: 'PAID' } }),
  ]);
  res.sendStatus(200); // 3. Tez javob bering, og'ir ishni navbatga qo'ying
});`, 'js'),
            callout('warn', '<p><b>Eng ko\'p uchraydigan xato:</b> foydalanuvchi brauzeri "success" sahifasiga qaytganida buyurtmani to\'langan deb belgilash. Bu sahifani istalgan odam qo\'lda ochishi mumkin! Har doim serverdan-serverga keladigan imzolangan webhook yoki PSP API dagi status so\'rovi bilan tekshiring.</p>'),
          ],
        },
        {
          title: 'Mini-test',
          blocks: [
            quiz([
              { q: '3-D Secure tasdiqlash kodini kim tekshiradi?', opts: ['Internet-do\'kon', 'PSP', 'Emitent bank (ACS)', 'Ekvayer'], a: 2, why: 'Kod emitentning ACS serveriga yuboriladi; boshqalar uni ko\'rmaydi.' },
              { q: 'Do\'kon buyurtmani qachon "to\'langan" deb belgilashi kerak?', opts: ['Foydalanuvchi "To\'lash"ni bosganda', 'Success sahifasi ochilganda', 'PSP dan imzolangan webhook kelib, imzo tekshirilganda', 'Karta raqami kiritilganda'], a: 2, why: 'Faqat ishonchli server-to-server tasdiq haqiqiy hisoblanadi.' },
              { q: 'Nima uchun do\'kon karta formasini PSP sahifasida ko\'rsatadi?', opts: ['Dizayn uchun', 'Do\'kon karta ma\'lumotlariga tegmasligi va PCI DSS yukidan qutulishi uchun', 'Tezroq bo\'lishi uchun', 'Majburiy emas'], a: 1, why: 'Karta ma\'lumotlari bilan ishlash juda qattiq sertifikatlash talab qiladi.' },
              { q: '"Liability shift" nimani anglatadi?', opts: ['Komissiya oshishi', '3DS dan o\'tgan to\'lovda firibgarlik bo\'lsa, javobgarlik emitentga o\'tishi', 'Pulni qaytarish', 'Valyuta konvertatsiyasi'], a: 1, why: '3DS orqali tasdiqlangan to\'lov uchun do\'kon himoyalangan bo\'ladi.' },
            ]),
          ],
        },
      ],
    },
    {
      id: 'm3-l3', title: 'Bekor qilish, qaytarish va chargeback', icon: '↩️', minutes: 12,
      steps: [
        {
          title: 'Pulni orqaga qaytarishning 4 yo\'li',
          blocks: [
            p(`<h2>Har biri boshqa narsa!</h2>`),
            table(['Operatsiya', 'Qachon', 'Qanday ishlaydi', 'Mijoz uchun'], [
              ['<b>Void / Cancel</b>', 'Kliringdan oldin (o\'sha kuni)', 'Avtorizatsiya bekor qilinadi, hold ochiladi', 'Pul umuman yechilmagandek'],
              ['<b>Reversal</b>', 'Texnik xato / timeout bo\'lganda', 'Tizim avtomatik "teskari xabar" (0400) yuboradi', 'Hold darhol yoki tez ochiladi'],
              ['<b>Refund</b>', 'Kliringdan keyin, do\'kon roziligi bilan', 'Yangi, teskari yo\'nalishdagi operatsiya', 'Pul bir necha kunda qaytadi'],
              ['<b>Chargeback</b>', 'Mijoz bankka shikoyat qilganda', 'Emitent pulni ekvayerdan majburan qaytarib oladi', 'Tergovdan keyin qaytadi (haftalar)'],
            ]),
            analogy('🛍 Oddiy do\'kon', '<p>Kassir chekni urgandan keyin "kechirasiz, xato" deb bekor qilsa — <b>void</b>. Ertasi kuni tovarni qaytarib olib kelsangiz — <b>refund</b>. Do\'kon qaytarishga rozi bo\'lmasa, bankingizga shikoyat qilasiz — <b>chargeback</b>.</p>',
              '⚙️ Backend', '<p>Ledgerda ham hech narsa o\'chirilmaydi: refund — bu yangi teskari yozuv, original tranzaksiya tarixda qoladi. Refund summasi original summadan oshmasligini kod tekshirishi shart.</p>'),
            quiz([
              { q: 'To\'lov o\'sha kuni, kliringdan oldin bekor qilinsa, bu nima deyiladi?', opts: ['Chargeback', 'Refund', 'Void (bekor qilish)', 'Settlement'], a: 2, why: 'Kliringgacha avtorizatsiyani bekor qilish mumkin — pul umuman yechilmaydi.' },
              { q: 'Chargeback\'ni kim boshlaydi?', opts: ['Do\'kon', 'Karta egasi o\'z banki (emitent) orqali', 'Ekvayer', 'Markaziy bank'], a: 1, why: 'Mijoz o\'z bankiga nizo arizasi beradi; emitent pulni ekvayer/do\'kondan qaytarishni talab qiladi.' },
              { q: 'Refundni ledgerda qanday aks ettirish to\'g\'ri?', opts: ['Original yozuvni o\'chirish', 'Original summani o\'zgartirish', 'Yangi teskari yozuv qo\'shish', 'Hech narsa yozmaslik'], a: 2, why: 'Append-only ledger: tarix saqlanadi, tuzatish yangi yozuv bilan.' },
            ]),
          ],
        },
      ],
    },
  ],
};
