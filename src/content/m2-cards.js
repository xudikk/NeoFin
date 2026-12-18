import { p, callout, terms, analogy, flow, scene, widget, quiz, table } from './blocks.js';

export default {
  id: 'm2', icon: '💳', title: 'Kartalar va kartadan kartaga o\'tkazma',
  desc: 'Karta raqami nimani anglatadi, to\'lov ekotizimidagi ishtirokchilar va P2P o\'tkazmaning 3D yo\'li.',
  lessons: [
    {
      id: 'm2-l1', title: 'Bank kartasi anatomiyasi', icon: '🔎', minutes: 12,
      steps: [
        {
          title: 'Kartada nima yozilgan?',
          blocks: [
            p(`<h2>Karta — bu hisobga "kalit"</h2>
              <p>Karta pulning o'zi emas. U sizning bank hisobingizga ulangan <b>identifikator va kalit</b>. Kartani yo'qotsangiz pul yo'qolmaydi — kalit yo'qoladi, bank uni bloklab yangisini beradi.</p>`),
            terms([
              ['PAN', 'Primary Account Number — 16 xonali karta raqami. Birinchi raqamlar (BIN) bankni bildiradi.'],
              ['Amal qilish muddati', 'MM/YY. Muddati o\'tgan karta bilan to\'lov rad etiladi (javob kodi 54).'],
              ['CVV / CVC', 'Orqadagi 3 raqam. Faqat internet to\'lovlari uchun. Bank ham, do\'kon ham uni saqlashi TAQIQLANADI.'],
              ['Chip (EMV)', 'Kichik kompyuter: har bir to\'lov uchun yangi kriptografik imzo yaratadi, shuning uchun nusxalash qiyin.'],
              ['Magnit tasma', 'Eski texnologiya: statik ma\'lumot, oson nusxalanadi (skimming).'],
              ['NFC / Contactless', 'Kartani tekkizib to\'lash; chip bilan bir xil himoya.'],
              ['PIN', 'Karta egasi ekanini tasdiqlovchi maxfiy kod. Hech qayerda ochiq saqlanmaydi.'],
              ['Token', 'Telefon yoki ilova karta raqami o\'rniga saqlaydigan "o\'rinbosar" raqam.'],
            ]),
            table(['Karta turi', 'Pul qayerdan?', 'Izoh'], [
              ['Debet', 'O\'zingizning hisobingizdan', 'O\'zbekistonda eng keng tarqalgan (Uzcard, Humo)'],
              ['Kredit', 'Bankning kredit limitidan', 'Imtiyozli davrdan keyin foiz hisoblanadi'],
              ['Prepaid / virtual', 'Oldindan to\'ldirilgan balansdan', 'Online xaridlar uchun qulay'],
              ['Ko-beyjing (co-badge)', 'Ikki tizimda ishlaydi', 'Masalan, milliy + xalqaro tizim bitta kartada'],
            ]),
          ],
        },
        {
          title: 'Karta raqami laboratoriyasi',
          blocks: [
            p(`<h2>Luhn algoritmi</h2><p>Karta raqamining oxirgi raqami — <b>nazorat raqami</b>. U qolgan raqamlardan hisoblanadi. Shuning uchun ilova "Karta raqami noto'g'ri" xatosini serverga murojaat qilmasdan darhol ko'rsata oladi.</p>`),
            widget('luhn'),
            callout('dev', `<p><b>Backend uchun vazifa:</b> <code>isValidCard(pan: string): boolean</code> funksiyasini o'zingiz yozing. O'ngdan boshlab har ikkinchi raqamni ikkilantiring, 9 dan katta bo'lsa 9 ni ayiring, hammasini qo'shing — natija 10 ga bo'linishi kerak.</p>`),
          ],
        },
        {
          title: 'Mini-test',
          blocks: [
            quiz([
              { q: 'Karta raqamining BIN qismi nimani bildiradi?', opts: ['Karta egasining ismini', 'Kartani chiqargan bank va to\'lov tizimini', 'Balansni', 'PIN kodni'], a: 1, why: 'BIN (Bank Identification Number) bo\'yicha protsessing so\'rovni qaysi bankka yo\'naltirishni biladi.' },
              { q: 'Qaysi ma\'lumotni do\'kon yoki ilova saqlashi qat\'iyan man etiladi?', opts: ['Karta egasining ismi', 'Karta raqamining oxirgi 4 raqami', 'CVV kodi', 'Amal qilish muddati'], a: 2, why: 'PCI DSS standarti CVV ni avtorizatsiyadan keyin saqlashni taqiqlaydi.' },
              { q: 'Luhn tekshiruvi nimadan himoya qiladi?', opts: ['Firibgarlardan', 'Raqamni yozishdagi tasodifiy xatolardan', 'Karta o\'g\'irlanishidan', 'Viruslardan'], a: 1, why: 'Luhn — xavfsizlik emas, faqat yozuv xatolarini aniqlash vositasi.' },
            ]),
          ],
        },
      ],
    },
    {
      id: 'm2-l2', title: 'To\'lov ekotizimi: kim nima qiladi?', icon: '🧩', minutes: 12,
      steps: [
        {
          title: 'Ishtirokchilar',
          blocks: [
            p(`<h2>Bitta to'lov ortida 5–7 ta kompaniya</h2>
              <p>Siz "To'lash"ni bosganingizda, bir necha soniya ichida bir nechta tashkilot ishga tushadi. Har birining o'z roli bor:</p>`),
            table(['Ishtirokchi', 'Vazifasi', 'O\'zbekistondagi misol (tur)'], [
              ['<b>Emitent (Issuer)</b>', 'Kartani chiqargan, mijoz hisobini yuritadigan bank. "Ha/yo\'q" qarorini aynan u beradi.', 'Siz karta olgan bank'],
              ['<b>Ekvayer (Acquirer)</b>', 'Do\'konga terminal bergan va do\'kon uchun to\'lov qabul qiladigan bank.', 'Do\'kon shartnoma tuzgan bank'],
              ['<b>Protsessing markazi</b>', 'Banklar o\'rtasida karta xabarlarini yo\'naltiradi, kliringni hisoblaydi.', 'Milliy to\'lov tizimlari (Uzcard, Humo)'],
              ['<b>To\'lov tizimi (Card scheme)</b>', 'Qoidalar va xalqaro tarmoq egasi, brend.', 'Visa, Mastercard, UnionPay'],
              ['<b>To\'lov agregatori / PSP</b>', 'Do\'kon va ilovalarga to\'lov qabul qilishni oson API qilib beradi.', 'Payme, Click, Uzum kabi servislar'],
              ['<b>Markaziy bank</b>', 'Banklararo yakuniy hisob-kitob, nazorat.', 'O\'zbekiston Respublikasi Markaziy banki'],
            ]),
            callout('info', '<p>Real kompaniya nomlari faqat <b>tushunish uchun misol</b> sifatida keltirilgan. Ularning ichki texnik tafsilotlari farq qilishi mumkin — darslik umumiy, standart mantiqni o\'rgatadi.</p>'),
          ],
        },
        {
          title: 'Hayotiy o\'xshatish',
          blocks: [
            analogy('✉️ Pochta tizimi', `<ul><li>Siz — xat yuboruvchi</li><li>Mahalladagi pochta bo'limi — <b>emitent</b></li><li>Saralash markazi — <b>protsessing</b></li><li>Qabul qiluvchining pochtasi — <b>ekvayer / boshqa bank</b></li><li>Xat — <b>ISO 8583 xabari</b></li></ul>`,
              '💳 Karta tizimi', `<p>Xat (xabar) juda tez yetadi — soniyalarda. Lekin "posilka" (haqiqiy pul) keyinroq, kun oxirida yirik yuk mashinasida (kliring va hisob-kitob) boradi.</p><p>Bu farqni tushunish — fintechni tushunishning kaliti.</p>`),
            flow([['📱', 'Ilova'], ['🖥', 'PSP / ilova serveri'], ['🔀', 'Protsessing'], ['🏦', 'Emitent bank']]),
            quiz([
              { q: 'Karta to\'lovini tasdiqlash yoki rad etish qarorini kim qabul qiladi?', opts: ['Do\'kon', 'Ekvayer', 'Emitent bank', 'To\'lov ilovasi'], a: 2, why: 'Faqat emitent mijoz hisobi va balansini biladi, shuning uchun qarorni u beradi.' },
              { q: 'Ekvayer kimga xizmat ko\'rsatadi?', opts: ['Karta egasiga', 'Do\'kon (merchant)ga', 'Markaziy bankka', 'Protsessingga'], a: 1, why: 'Ekvayer — do\'konning banki: terminal beradi va to\'lovlarni do\'kon hisobiga tushiradi.' },
            ]),
          ],
        },
      ],
    },
    {
      id: 'm2-l3', title: 'Kartadan kartaga o\'tkazma (3D)', icon: '🔀', minutes: 20, featured: true,
      steps: [
        {
          title: 'Yo\'lni kuzating',
          blocks: [
            p(`<h2>150 000 so'm Alidan Valiga qanday boradi?</h2>
              <p>Bu darslikning markaziy sahnasi. Ali — Bank A kartasi egasi, Vali — Bank B kartasi egasi. Ular turli banklarda, shuning uchun o'rtada <b>protsessing markazi</b> va oxirida <b>Markaziy bank</b> ishtirok etadi.</p>
              <p>Yuqori o'ng burchakdagi ro'yxatdan <b>muvaffaqiyatsiz ssenariyni</b> ham tanlab ko'ring.</p>`),
            scene('p2p', ['p2p', 'p2p-declined']),
            callout('tip', '<p>Paket ranglari: <span style="color:#3b82f6">■ so\'rov</span>, <span style="color:#2ee6a6">■ javob</span>, <span style="color:#fbbf24">■ haqiqiy pul</span>, <span style="color:#f43f5e">■ rad etish</span>. Tugunlar ustidagi sariq raqamlar — balanslar; ular qaysi qadamda o\'zgarishini kuzating.</p>'),
          ],
        },
        {
          title: 'Nimani ko\'rdik?',
          blocks: [
            p(`<h2>3 ta asosiy xulosa</h2>
              <ol>
                <li><b>Ma'lumot va pul alohida harakatlanadi.</b> Soniyalar ichida faqat xabarlar yuguradi. Haqiqiy pul banklar o'rtasida kun oxirida ko'chadi.</li>
                <li><b>Avtorizatsiya = bloklash (hold).</b> Bank A pulni darhol bermaydi — bloklaydi. Bank B esa pulni hali olmasdan Valiga tushiradi, chunki tizim qoidalari kafolat beradi.</li>
                <li><b>Protsessing — "markaziy chorraha".</b> U har bir bank bilan ulangan, shuning uchun 30 ta bank bir-biri bilan 435 ta alohida ulanish o'rniga 30 ta ulanish bilan ishlaydi.</li>
              </ol>`),
            table(['Javob kodi', 'Ma\'nosi', 'Foydalanuvchiga matn'], [
              ['00', 'Approved', 'Bajarildi'],
              ['05', 'Do not honor', 'Bank operatsiyani rad etdi'],
              ['14', 'Invalid card number', 'Karta raqami noto\'g\'ri'],
              ['51', 'Insufficient funds', 'Kartada mablag\' yetarli emas'],
              ['54', 'Expired card', 'Karta muddati tugagan'],
              ['55', 'Incorrect PIN', 'PIN kod noto\'g\'ri'],
              ['61', 'Exceeds amount limit', 'Limitdan oshib ketdi'],
              ['91', 'Issuer unavailable', 'Bank vaqtincha javob bermayapti, keyinroq urinib ko\'ring'],
            ]),
            callout('dev', '<p><b>Backend uchun:</b> 91 (timeout) — eng xavfli holat. Pul yechilgan bo\'lishi ham, yechilmagan bo\'lishi ham mumkin! Bunday transferni "FAILED" deb belgilamang — "UNKNOWN" qilib, keyin status-so\'rov (yoki reversal) bilan aniqlang.</p>'),
          ],
        },
        {
          title: 'Mini-test',
          blocks: [
            quiz([
              { q: 'Ali "Bajarildi" xabarini ko\'rgan paytda Bank A dan Bank B ga haqiqiy pul o\'tganmi?', opts: ['Ha, darhol', 'Yo\'q, bu kliring va hisob-kitobda (keyinroq) bo\'ladi', 'Ha, SWIFT orqali', 'Faqat komissiya o\'tgan'], a: 1, why: 'Foydalanuvchi faqat avtorizatsiya natijasini ko\'radi. Banklararo pul kliring va settlementda ko\'chadi.' },
              { q: 'Protsessing so\'rovni qaysi bankka yuborishni qanday biladi?', opts: ['Karta egasining ismidan', 'Karta raqamining BIN qismidan', 'Telefon raqamidan', 'Tasodifiy'], a: 1, why: 'BIN jadvali bo\'yicha marshrutlash (routing) qilinadi.' },
              { q: 'Mablag\' yetarli bo\'lmaganda qaysi qadamda to\'xtaydi?', opts: ['Bank B da', 'Markaziy bankda', 'Bank A (emitent) avtorizatsiyasida', 'Ilovada'], a: 2, why: 'Balansni faqat emitent biladi; u 51 kodini qaytaradi va Bank B ga so\'rov ketmaydi.' },
              { q: 'Nima uchun ilova karta raqami o\'rniga token saqlaydi?', opts: ['Tezroq ishlashi uchun', 'Agar ilova bazasi o\'g\'irlansa, haqiqiy karta raqamlari oshkor bo\'lmasligi uchun', 'Chiroyli ko\'rinishi uchun', 'Qonun shuni talab qilmaydi'], a: 1, why: 'Token boshqa joyda ishlamaydi; haqiqiy PAN faqat himoyalangan "token vault"da saqlanadi.' },
            ]),
          ],
        },
      ],
    },
    {
      id: 'm2-l4', title: 'Avtorizatsiya, kliring, hisob-kitob', icon: '🧮', minutes: 15,
      steps: [
        {
          title: 'Uch bosqich',
          blocks: [
            p(`<h2>Har bir karta to'lovining 3 hayot bosqichi</h2>`),
            table(['Bosqich', 'Qachon', 'Nima bo\'ladi', 'Pul ko\'chadimi?'], [
              ['<b>Avtorizatsiya</b>', 'Soniyalarda', 'Emitent "ha" deydi va summani bloklaydi (hold)', 'Yo\'q'],
              ['<b>Kliring</b>', 'Kun oxirida', 'Barcha operatsiyalar yig\'iladi, kim kimga qancha qarzdorligi hisoblanadi (netting)', 'Yo\'q, faqat hisob'],
              ['<b>Hisob-kitob (Settlement)</b>', 'T+0 / T+1', 'Markaziy bankdagi korrespondent hisoblar orqali sof summalar ko\'chiriladi', '<b>Ha!</b>'],
            ]),
            analogy('🍽 Restoran', '<p>Ofitsiant kartangizni olib, summani bloklaydi (avtorizatsiya). Kechqurun restoran barcha cheklarni yig\'adi (kliring). Ertasi kuni bank restoranga pul o\'tkazadi (settlement). Ba\'zan choy puli qo\'shilgani uchun yakuniy summa bloklangandan farq qiladi!</p>',
              '🏨 Mehmonxona', '<p>Mehmonxona kirishda $200 bloklaydi, chiqishda $150 ni yechadi va qolgan hold bekor bo\'ladi. Hold muddati (odatda 7–30 kun) o\'tsa, bank uni avtomatik ochadi.</p>'),
          ],
        },
        {
          title: 'Netting o\'yini',
          blocks: [
            p(`<h2>Siz — kliring markazi operatorisiz</h2><p>Kliringning asosiy fokusi — <b>netting</b>: o'zaro qarzlarni bir-biridan ayirib, faqat qoldiqni o'tkazish. Bu banklardan juda kam likvidlik (naqd resurs) talab qiladi.</p>`),
            widget('netting'),
            quiz([
              { q: 'A banki B ga 100, B banki A ga 70 o\'tkazdi. Netting natijasi?', opts: ['A → B 170', 'A → B 30', 'B → A 30', 'Hech narsa'], a: 1, why: '100 − 70 = 30. Faqat A dan B ga 30 ko\'chiriladi.' },
              { q: 'Hold (bloklangan summa) nima?', opts: ['Yechib olingan pul', 'Ishlatib bo\'lmaydigan, lekin hali yakuniy yechilmagan summa', 'Bank komissiyasi', 'Kredit limiti'], a: 1, why: 'Hold — avtorizatsiya natijasi; yakuniy yechim kliringda bo\'ladi.' },
              { q: 'Qaysi bosqichda banklar o\'rtasida haqiqiy pul ko\'chadi?', opts: ['Avtorizatsiya', 'Kliring', 'Hisob-kitob (settlement)', 'OTP tasdiqlash'], a: 2, why: 'Settlement — Markaziy bankdagi hisoblar orqali haqiqiy pul harakati.' },
            ]),
          ],
        },
      ],
    },
  ],
};
