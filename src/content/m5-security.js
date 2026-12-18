import { p, callout, terms, analogy, scene, widget, quiz, table, code } from './blocks.js';

export default {
  id: 'm5', icon: '🔐', title: 'Xavfsizlik, firibgarlik va qonunchilik',
  desc: 'Shifrlash, PIN va HSM, PCI DSS, tokenizatsiya, 2FA, antifrod, KYC va AML.',
  lessons: [
    {
      id: 'm5-l1', title: 'Shifrlash, PIN va HSM (3D)', icon: '🗝', minutes: 18,
      steps: [
        {
          title: 'Bankomatdagi PIN yo\'li',
          blocks: [
            p(`<h2>PIN kodingizni hech kim bilmaydi — bank ham</h2><p>Quyidagi sahnada PIN qanday shifrlangan holda bankomatdan emitentgacha borishini kuzating. <b>HSM</b> — qizil "seyflar" — kalitlarni saqlaydigan maxsus qurilmalar.</p>`),
            scene('atm'),
          ],
        },
        {
          title: 'Shifrlash asoslari',
          blocks: [
            table(['Tur', 'Qanday', 'Fintechda qayerda'], [
              ['<b>Simmetrik</b> (AES, 3DES)', 'Bitta kalit bilan shifrlanadi va ochiladi. Tez.', 'PIN-bloklar, banklararo kanallar, bazadagi ma\'lumot'],
              ['<b>Asimmetrik</b> (RSA, ECC)', 'Ochiq kalit bilan shifrlanadi, yopiq kalit bilan ochiladi. Imzo uchun ham.', 'TLS (HTTPS), webhook va API imzolari, EMV chip sertifikatlari'],
              ['<b>Xesh</b> (SHA-256)', 'Bir tomonlama: qaytarib bo\'lmaydi.', 'Parollar (bcrypt/argon2 bilan), ma\'lumot yaxlitligi, HMAC'],
            ]),
            terms([
              ['TLS / HTTPS', 'Ilova va server orasidagi barcha trafik shifrlanadi. Fintechda HTTP qat\'iyan man etiladi.'],
              ['mTLS', 'Ikki tomonlama sertifikat: server ham, mijoz (masalan, bank serveri) ham o\'zini isbotlaydi. Banklararo API larda keng tarqalgan.'],
              ['HSM', 'Kalitlar hech qachon ochiq holda chiqmaydigan sertifikatlangan qurilma. Uni ochishga urinsa — kalitlar o\'chadi.'],
              ['Key ceremony', 'Bosh kalitlarni bir necha mas\'ul shaxs bo\'laklab kiritadigan rasmiy tadbir — hech kim kalitni yolg\'iz bilmaydi.'],
            ]),
            callout('dev', '<p><b>Backend qoidasi:</b> parolni hech qachon shifrlamang va oddiy SHA bilan xeshlamang — <code>bcrypt</code>, <code>scrypt</code> yoki <code>argon2</code> ishlating. Maxfiy kalitlarni kodga yoki Gitga yozmang — <b>secret manager</b> yoki muhit o\'zgaruvchilaridan oling.</p>'),
            quiz([
              { q: 'HSM ning asosiy vazifasi?', opts: ['Tezroq hisoblash', 'Kriptografik kalitlarni xavfsiz saqlash va ular bilan ichkarida ishlash', 'Ma\'lumotlar bazasi', 'Zaxira nusxa'], a: 1, why: 'HSM kalitlarni tashqariga chiqarmasdan shifrlash/tekshirish amallarini bajaradi.' },
              { q: 'Bank bazasida PIN qanday saqlanadi?', opts: ['Ochiq holda', 'Base64 da', 'Saqlanmaydi; undan hisoblangan tekshiruv qiymati (PVV/offset) saqlanadi', 'Excel faylda'], a: 2, why: 'PIN ni tiklab bo\'lmaydi; faqat HSM ichida tekshiriladi.' },
              { q: 'Parollarni saqlash uchun to\'g\'ri usul?', opts: ['AES bilan shifrlash', 'MD5', 'bcrypt / argon2 bilan xeshlash', 'Ochiq matn'], a: 2, why: 'Maxsus sekin xesh funksiyalari brute-force hujumini qiyinlashtiradi.' },
            ]),
          ],
        },
      ],
    },
    {
      id: 'm5-l2', title: 'PCI DSS, tokenizatsiya va 2FA', icon: '🛡', minutes: 12,
      steps: [
        {
          title: 'Karta ma\'lumotlarini himoyalash standarti',
          blocks: [
            p(`<h2>PCI DSS — karta ma'lumotlari bilan ishlovchilar uchun "qonun"</h2>
              <p>Karta raqamini saqlaydigan, uzatadigan yoki qayta ishlaydigan har qanday kompaniya PCI DSS talablariga javob berishi kerak. 12 ta asosiy talab bor, eng muhimlari:</p>
              <ul>
                <li>Tarmoqni himoyalash (firewall, segmentatsiya).</li>
                <li>Karta ma'lumotlarini shifrlash, <b>CVV ni umuman saqlamaslik</b>.</li>
                <li>Kirishni "faqat kerakli odamga" berish, har bir harakatni log qilish.</li>
                <li>Muntazam zaiflik skanerlari va pentestlar.</li>
              </ul>`),
            table(['Ma\'lumot', 'Saqlash mumkinmi?', 'Shart'], [
              ['PAN (karta raqami)', 'Ha', 'Faqat shifrlangan yoki tokenlangan; ekranda maskalangan (8600 •••• •••• 3456)'],
              ['Karta egasi ismi, muddati', 'Ha', 'Himoyalangan holda'],
              ['CVV / CVC', '<b class="bad">Yo\'q</b>', 'Avtorizatsiyadan keyin hech qachon'],
              ['PIN / PIN-blok', '<b class="bad">Yo\'q</b>', 'Hech qachon'],
              ['Magnit tasma / chip to\'liq ma\'lumoti', '<b class="bad">Yo\'q</b>', 'Hech qachon'],
            ]),
          ],
        },
        {
          title: 'Tokenizatsiya va 2FA',
          blocks: [
            analogy('🧥 Garderob', '<p>Paltongizni topshirsangiz, sizga raqamli jeton berishadi. Jeton bilan faqat shu garderobdan, faqat shu paltoni olasiz. Jetonni o\'g\'irlagan odam boshqa joyda u bilan hech narsa qila olmaydi.</p>',
              '🔑 Token', '<p>Ilova karta raqami o\'rniga <code>tok_8f21…</code> saqlaydi. Token faqat shu ilova va shu protsessing uchun ma\'noli. Apple Pay / Google Pay ham telefonda haqiqiy raqam emas, maxsus <b>qurilma tokeni</b> saqlaydi.</p>'),
            terms([
              ['2FA / MFA', 'Ikki va undan ortiq omil: bilasiz (parol), sizda bor (telefon), siz o\'zingiz (barmoq izi).'],
              ['OTP', 'Bir martalik kod: SMS, push yoki TOTP ilova (Google Authenticator).'],
              ['SIM-swap', 'Firibgar operator orqali raqamingizni o\'z SIM kartasiga o\'tkazadi va SMS kodlarni oladi. Shuning uchun SMS eng zaif omil.'],
              ['Biometriya', 'Barmoq izi / yuz — telefon ichida tekshiriladi, serverga faqat "tasdiqlandi" imzosi boradi.'],
            ]),
            callout('warn', '<p><b>Hech bir bank xodimi SMS kodni so\'ramaydi!</b> Eng ko\'p uchraydigan firibgarlik — texnik hujum emas, <b>ijtimoiy muhandislik</b>: "Bank xavfsizlik xizmatidanman, kartangiz bloklanyapti, kodni ayting".</p>'),
            quiz([
              { q: 'Do\'kon CVV kodini saqlashi mumkinmi?', opts: ['Ha, shifrlangan holda', 'Ha, 30 kunga', 'Yo\'q, hech qachon', 'Faqat VIP mijozlar uchun'], a: 2, why: 'PCI DSS CVV ni avtorizatsiyadan keyin saqlashni taqiqlaydi.' },
              { q: 'Eng zaif ikkinchi omil qaysi?', opts: ['Apparat kalit', 'TOTP ilova', 'SMS kod', 'Biometriya'], a: 2, why: 'SMS ni SIM-swap va ijtimoiy muhandislik orqali qo\'lga kiritish mumkin.' },
            ]),
          ],
        },
      ],
    },
    {
      id: 'm5-l3', title: 'Firibgarlik va antifrod (o\'yin)', icon: '🕵️', minutes: 15,
      steps: [
        {
          title: 'Firibgarlik turlari',
          blocks: [
            table(['Tur', 'Qanday', 'Himoya'], [
              ['Fishing', 'Soxta sayt yoki xabar orqali karta ma\'lumoti / kodni olish', '3DS, foydalanuvchi ta\'limi, domen monitoringi'],
              ['Ijtimoiy muhandislik', '"Bank xodimi" deb qo\'ng\'iroq qilib kod so\'rash', 'Kod matnida ogohlantirish, kechiktirilgan katta P2P'],
              ['Card testing', 'O\'g\'irlangan raqamlarni kichik summalar bilan sinash', 'Velocity qoidalari, CAPTCHA, BIN bloklash'],
              ['Skimming', 'Bankomatga yashirin qurilma o\'rnatib kartani nusxalash', 'Chip (EMV), geo-qoidalar'],
              ['Account takeover', 'Akkauntni o\'g\'irlab pulni chiqarish', 'Qurilma fingerprinting, yangi qurilmaga limitlar'],
              ['Friendly fraud', 'Mijoz xaridni o\'zi qilib, keyin chargeback so\'rashi', 'Dalillarni saqlash, 3DS'],
            ]),
          ],
        },
        {
          title: 'Antifrod tahlilchisi o\'yini',
          blocks: [
            widget('fraud'),
            callout('dev', `<p><b>Antifrod qoidasi misoli</b> (pseudo-kod):</p><pre><code>if count(txns, card, last=60s) > 3          → BLOCK   # velocity
if distance(prev.geo, cur.geo) / dt > 900 km/h → REVIEW  # imkonsiz sayohat
if device.is_new and amount > 5_000_000     → STEP_UP # qo'shimcha tasdiq</code></pre>`),
            quiz([
              { q: 'Bir daqiqada bir xil kartadan 5 ta $1 lik to\'lov — bu nimaning belgisi?', opts: ['Sodiq mijoz', 'Card testing', 'Texnik xato', 'Chegirma'], a: 1, why: 'Firibgarlar o\'g\'irlangan kartalar ishlashini kichik summalar bilan tekshiradi.' },
              { q: 'Antifrod tizimining ikki xil xatosi qaysilar?', opts: ['Tez va sekin', 'Firibgarlikni o\'tkazib yuborish va halol mijozni bloklash', 'Qimmat va arzon', 'Faqat bitta xato bor'], a: 1, why: 'False negative (zarar) va false positive (mijoz noroziligi) o\'rtasida muvozanat izlanadi.' },
            ]),
          ],
        },
      ],
    },
    {
      id: 'm5-l4', title: 'KYC va AML: "mijozingni bil"', icon: '🪪', minutes: 10,
      steps: [
        {
          title: 'Nima uchun pasport so\'rashadi?',
          blocks: [
            p(`<h2>Qonun talab qiladi</h2>
              <p>Moliya tashkilotlari jinoiy daromadlarni legallashtirish (pul yuvish) va terrorizmni moliyalashtirishga qarshi kurashishi shart. Buning ikki asosiy vositasi:</p>`),
            terms([
              ['KYC', 'Know Your Customer — mijozni identifikatsiya qilish: pasport/ID, selfi, manzil. Masofaviy identifikatsiya (MyID kabi) ham shunga kiradi.'],
              ['Identifikatsiya darajalari', 'Identifikatsiyalanmagan hamyon — kichik limitlar; to\'liq identifikatsiya — katta limitlar va barcha xizmatlar.'],
              ['AML / CFT', 'Pul yuvish va terrorizmni moliyalashtirishga qarshi: shubhali operatsiyalarni aniqlash va vakolatli organga xabar berish.'],
              ['Sanksiya skrining', 'Mijoz va qabul qiluvchilarni xalqaro sanksiya ro\'yxatlari bilan solishtirish.'],
              ['PEP', 'Siyosiy ta\'sirga ega shaxslar — kuchaytirilgan tekshiruv talab qilinadi.'],
              ['Structuring', 'Katta summani nazoratdan qochish uchun ko\'plab kichik o\'tkazmalarga bo\'lish — klassik shubhali belgi.'],
            ]),
            callout('dev', '<p><b>Backend uchun:</b> KYC darajasi foydalanuvchi modelining maydoni bo\'lishi va <b>har bir operatsiyada limit tekshiruvi</b> shunga bog\'liq bo\'lishi kerak. Shaxsiy ma\'lumotlar (pasport, selfi) alohida, shifrlangan, kirish cheklangan joyda saqlanadi va loglarga yozilmaydi.</p>'),
            quiz([
              { q: 'KYC nima?', opts: ['Kredit kalkulyatori', 'Mijozni identifikatsiya qilish jarayoni', 'Karta turi', 'Shifrlash algoritmi'], a: 1, why: 'Know Your Customer — mijozni bilish va tasdiqlash.' },
              { q: '9 900 000 so\'mdan 10 ta o\'tkazma ketma-ket — bu nima bo\'lishi mumkin?', opts: ['Oddiy holat', 'Structuring — limitdan qochishga urinish', 'Texnik xato', 'Keshbek'], a: 1, why: 'Chegaradan biroz pastdagi takroriy summalar AML tizimlari uchun qizil bayroq.' },
            ]),
          ],
        },
      ],
    },
  ],
};
