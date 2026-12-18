import { p, callout, terms, analogy, widget, quiz, table, flow } from './blocks.js';

export default {
  id: 'm7', icon: '🚀', title: 'Kredit, depozit va zamonaviy fintech',
  desc: 'Foiz matematikasi, Open Banking, hamyonlar, BNPL, blokcheyn va yakuniy imtihon.',
  lessons: [
    {
      id: 'm7-l1', title: 'Kredit va depozit matematikasi', icon: '📈', minutes: 15,
      steps: [
        {
          title: 'Kredit',
          blocks: [
            p(`<h2>Kredit qanday hisoblanadi?</h2><p>Foiz har oy <b>qolgan qarzga</b> hisoblanadi. Shuning uchun boshida to'lovning katta qismi foizga ketadi.</p>`),
            widget('loan'),
            terms([
              ['Nominal stavka', 'Shartnomada yozilgan yillik foiz.'],
              ['Samarali stavka (APR)', 'Barcha komissiya va to\'lovlarni hisobga olgan haqiqiy narx. Banklarni shu bilan solishtiring.'],
              ['Kredit skoring', 'Qarz qaytarish ehtimolini baholash: daromad, kredit tarixi (kredit byurosi), xulq-atvor.'],
              ['Garov', 'Qarz qaytmasa bank oladigan mol-mulk (uy, avtomobil).'],
            ]),
          ],
        },
        {
          title: 'Depozit',
          blocks: [
            widget('deposit'),
            quiz([
              { q: 'Annuitet kreditda to\'lov tarkibi vaqt o\'tishi bilan qanday o\'zgaradi?', opts: ['O\'zgarmaydi', 'Foiz ulushi kamayib, asosiy qarz ulushi oshadi', 'Foiz ulushi oshadi', 'To\'lov kamayadi'], a: 1, why: 'Oylik to\'lov bir xil, lekin qarz kamaygani sari foiz qismi kichrayadi.' },
              { q: 'Depozit foizi 20%, inflyatsiya 9%. Real daromad taxminan?', opts: ['29%', '20%', '~10%', '0%'], a: 2, why: 'Real stavka ≈ (1,20 / 1,09) − 1 ≈ 10%.' },
              { q: 'Kreditlarni solishtirishda qaysi ko\'rsatkich muhimroq?', opts: ['Nominal stavka', 'Samarali stavka (barcha xarajatlar bilan)', 'Bank logotipi', 'Oylik to\'lov'], a: 1, why: 'Yashirin komissiyalar nominal stavkada ko\'rinmaydi.' },
            ]),
          ],
        },
      ],
    },
    {
      id: 'm7-l2', title: 'Open Banking, hamyonlar va BNPL', icon: '📲', minutes: 12,
      steps: [
        {
          title: 'Zamonaviy fintech mahsulotlari',
          blocks: [
            table(['Mahsulot', 'Qanday ishlaydi', 'Texnik asos'], [
              ['<b>Elektron hamyon</b>', 'Ilova ichidagi balans; pul aslida kompaniyaning bankdagi hisobida (yoki maxsus hisobda) turadi', 'Ichki ledger + bank hisobi'],
              ['<b>Super-ilovalar</b>', 'To\'lov, taksi, ovqat, bozor, kredit — bitta ilovada', 'Mikroservislar, umumiy hamyon va KYC'],
              ['<b>QR-to\'lov</b>', 'Do\'kon QR kodini skanerlab to\'lash; terminal kerak emas', 'Tezkor to\'lov tizimi yoki PSP API'],
              ['<b>Open Banking</b>', 'Mijoz roziligi bilan uchinchi tomon ilovasi bank hisobini ko\'radi yoki to\'lov boshlaydi', 'Standart API + OAuth 2.0 rozilik'],
              ['<b>BNPL</b> (Hozir ol, keyin to\'la)', 'Xaridni foizsiz bo\'lib to\'lash; daromad do\'kon komissiyasidan', 'Tezkor skoring, muddatli to\'lovlar'],
              ['<b>Neobank</b>', 'Filialsiz, faqat ilovadagi bank', 'Bulutli core banking, API-first'],
              ['<b>BaaS</b>', 'Bank litsenziyasi va infratuzilmasini API sifatida ijaraga berish', 'Bank + fintech hamkorligi'],
            ]),
            analogy('🏦 Eski bank', '<p>Barcha xizmat bankning o\'z ilovasida. Ma\'lumot bankda "qulflangan". Boshqa ilova uni ko\'ra olmaydi.</p>',
              '🔓 Open Banking', '<p>Mijoz: "Bu byudjet ilovasiga hisobimni 90 kun ko\'rishga ruxsat beraman". Bank xavfsiz API orqali faqat ruxsat berilgan ma\'lumotni beradi. Ruxsatni istalgan vaqtda bekor qilish mumkin.</p>'),
            callout('dev', '<p><b>Backend uchun:</b> Open Banking — bu aslida <b>OAuth 2.0 + aniq scope\'lar</b> (accounts:read, payments:write) + qat\'iy audit. Agar OAuth ni chuqur tushunsangiz, Open Banking ning 70% ini tushungansiz.</p>'),
            quiz([
              { q: 'Elektron hamyondagi pul aslida qayerda turadi?', opts: ['Telefoningizda', 'Hamyon kompaniyasining bankdagi hisobida; ilovada esa uning ichki ledger yozuvi', 'Blokcheynda', 'Markaziy bankda'], a: 1, why: 'Hamyon balansi — kompaniyaning sizga majburiyati; real pul bank hisobida saqlanadi.' },
              { q: 'Open Banking qaysi texnologiyaga asoslanadi?', opts: ['FTP', 'OAuth 2.0 rozilik va standart API lar', 'Email', 'SWIFT'], a: 1, why: 'Mijoz roziligi OAuth orqali, ma\'lumot almashinuvi standart API orqali.' },
            ]),
          ],
        },
      ],
    },
    {
      id: 'm7-l3', title: 'Blokcheyn va kripto: farqi nimada?', icon: '⛓', minutes: 12,
      steps: [
        {
          title: 'Markazlashgan va taqsimlangan ledger',
          blocks: [
            p(`<h2>Bir xil g'oya — boshqa ishonch modeli</h2><p>Bank — bu <b>markazlashgan ledger</b>: daftarni bitta tashkilot yuritadi va unga ishonamiz. Blokcheyn — <b>taqsimlangan ledger</b>: daftarning nusxasi minglab kompyuterda, yangi yozuvlar konsensus orqali qo'shiladi.</p>`),
            table(['', 'Bank tizimi', 'Blokcheyn'], [
              ['Daftarni kim yuritadi', 'Bank / Markaziy bank', 'Tarmoq ishtirokchilari (nodalar)'],
              ['Ishonch', 'Qonun, litsenziya, nazorat', 'Kriptografiya va konsensus'],
              ['Xatoni tuzatish', 'Storno, chargeback, sud', 'Odatda qaytarib bo\'lmaydi'],
              ['Identifikatsiya', 'KYC majburiy', 'Manzil (psevdonim); birjalarda KYC'],
              ['Tezlik / narx', 'Kartalar — soniyalar; xalqaro — kunlar', 'Tarmoqqa bog\'liq: soniyadan soatgacha, komissiya o\'zgaruvchan'],
            ]),
            terms([
              ['Stablecoin', 'Qiymati odatda dollarga bog\'langan token (USDT, USDC). Xalqaro o\'tkazmalarda ishlatiladi.'],
              ['CBDC', 'Markaziy bankning raqamli valyutasi — davlat chiqargan raqamli naqd pul. Ko\'p mamlakatlar sinovdan o\'tkazmoqda.'],
              ['Smart-kontrakt', 'Blokcheynda avtomatik bajariladigan dastur.'],
              ['Hamyon kaliti', 'Yopiq kalitni yo\'qotsangiz — pulni ham yo\'qotasiz. Hech kim tiklab bermaydi.'],
            ]),
            callout('warn', '<p>Kripto-aktivlar bilan operatsiyalar ko\'p mamlakatlarda, jumladan O\'zbekistonda, maxsus qonunchilik bilan tartibga solinadi va faqat litsenziyalangan provayderlar orqali ruxsat etiladi. Bu dars — texnologiyani tushunish uchun, investitsiya maslahati emas.</p>'),
            quiz([
              { q: 'Bank ledgeri va blokcheyn o\'rtasidagi asosiy farq?', opts: ['Biri raqamli, biri yo\'q', 'Kim daftarni yuritishi va unga qanday ishonilishi', 'Blokcheynda pul yo\'q', 'Farqi yo\'q'], a: 1, why: 'Markazlashgan (bitta ishonchli tashkilot) va taqsimlangan (konsensus) model.' },
              { q: 'CBDC nima?', opts: ['Kriptobirja', 'Markaziy bankning raqamli valyutasi', 'Karta turi', 'Bank kartasi standarti'], a: 1, why: 'Central Bank Digital Currency.' },
            ]),
          ],
        },
      ],
    },
    {
      id: 'm7-l5', title: 'Aksiyalar va fond bozori', icon: '📈', minutes: 15,
      steps: [
        {
          title: 'Aksiya nima?',
          blocks: [
            p(`<h2>Kompaniya pulni qayerdan oladi?</h2>
              <p>Kompaniyaga rivojlanish uchun pul kerak bo'lsa, ikki asosiy yo'l bor:</p>`),
            table(['', 'Qarz (kredit, obligatsiya)', 'Aksiya chiqarish'], [
              ['Nima beriladi', 'Qaytarish va\'dasi + foiz', 'Kompaniyaning bir ulushi (egalik)'],
              ['Qaytarish majburiyatimi?', 'Ha, muddatida', 'Yo\'q'],
              ['Investor nima oladi', 'Belgilangan foiz', 'Dividend + aksiya narxining o\'sishi'],
              ['Kompaniya yomon ishlasa', 'Baribir to\'lash shart', 'Dividend bo\'lmasligi, narx tushishi mumkin'],
            ]),
            terms([
              ['Aksiya', 'Kompaniya kapitalidagi ulushga egalik huquqini beruvchi qimmatli qog\'oz.'],
              ['Oddiy aksiya', 'Aksiyadorlar yig\'ilishida ovoz berish huquqi; dividend foydaga qarab o\'zgaradi; to\'lovda oxirgi navbat.'],
              ['Imtiyozli aksiya', 'Odatda ovozsiz; dividend oldindan belgilangan va birinchi navbatda to\'lanadi; tugatilganda oddiy aksiyadan oldin to\'lanadi.'],
              ['Dividend', 'Sof foydaning aksiyadorlarga taqsimlanadigan qismi. Uni aksiyadorlar yig\'ilishi tasdiqlaydi.'],
              ['IPO', 'Kompaniya aksiyalarining birinchi ommaviy sotuvi. Shu paytda pul kompaniyaning o\'ziga tushadi.'],
              ['Ikkilamchi bozor', 'IPO dan keyin investorlar aksiyani bir-biriga sotadi; pul kompaniyaga emas, sotuvchiga tushadi.'],
              ['Kapitalizatsiya', 'Aksiya narxi × aksiyalar soni = bozor kompaniyani qanchaga baholayotgani.'],
            ]),
          ],
        },
        {
          title: 'Fond bozori ishtirokchilari',
          blocks: [
            flow([['🧑', 'Investor'], ['🏢', 'Broker'], ['🏛', 'Fond birjasi'], ['📜', 'Depozitariy'], ['🏭', 'Kompaniya']]),
            table(['Ishtirokchi', 'Vazifasi'], [
              ['<b>Investor</b>', 'Pulini aksiyaga qo\'yadi'],
              ['<b>Broker</b>', 'Litsenziyali vositachi: investor buyurtmasini birjaga yuboradi, komissiya oladi'],
              ['<b>Fond birjasi</b>', 'Buyurtmalar kitobi: sotuvchi va xaridor narxlari mos kelganda savdo qiladi'],
              ['<b>Kliring va hisob-kitob</b>', 'Pul sotuvchiga, aksiya xaridorga o\'tishini kafolatlaydi (odatda T+2)'],
              ['<b>Depozitariy</b>', 'Kim qancha aksiyaga egaligini elektron reyestrda yuritadi'],
              ['<b>Regulyator</b>', 'Bozorni nazorat qiladi, kompaniyalardan hisobot talab qiladi'],
            ]),
            callout('info', '<p>E\'tibor bering: aksiya ham, bank puli kabi, <b>reyestrdagi yozuv</b>. Fintechning hamma joyida bir xil g\'oya: ishonchli daftar va undagi yozuvlarni o\'zgartirish qoidalari.</p>'),
            callout('warn', '<p>Bu dars — tushuncha berish uchun, investitsiya maslahati emas. Aksiya narxi tushishi va dividend to\'lanmasligi mumkin. "Kafolatlangan yuqori daromad" va\'da qilinsa — bu firibgarlik belgisi.</p>'),
          ],
        },
        {
          title: 'Mini-test',
          blocks: [
            quiz([
              { q: 'Aksiya sotib olgan investor nimaga ega bo\'ladi?', opts: ['Kompaniyaga bergan qarzga', 'Kompaniyaning bir ulushiga', 'Bank depozitiga'], a: 1, why: 'Aksiya — egalik; qarz — obligatsiya yoki kredit.' },
              { q: 'Imtiyozli aksiyaning asosiy afzalligi?', opts: ['Ovoz berish huquqi', 'Belgilangan dividend va to\'lovda birinchi navbat', 'Narxi doim o\'sadi'], a: 1, why: 'Imtiyozli aksiyador kamroq risk oladi, lekin odatda ovozi bo\'lmaydi.' },
              { q: 'Ikkilamchi bozorda aksiya sotilganda pul kimga tushadi?', opts: ['Kompaniyaga', 'Aksiyani sotgan investorga', 'Birjaga'], a: 1, why: 'Kompaniya pulni faqat aksiya chiqarganda (IPO / qo\'shimcha emissiya) oladi.' },
              { q: 'Bugun aksiyaga egalik qayerda qayd etiladi?', opts: ['Qog\'oz sertifikatda', 'Depozitariy reyestrida', 'Broker ilovasida'], a: 1, why: 'Depozitariy — aksiyalar "ledger"i.' },
            ]),
          ],
        },
      ],
    },
    {
      id: 'm7-l4', title: 'Yakuniy imtihon', icon: '🎓', minutes: 15,
      steps: [
        {
          title: 'Butun kurs bo\'yicha test',
          blocks: [
            p(`<h2>Siz endi fintechni ichidan bilasiz!</h2><p>Quyidagi 12 ta savol barcha modullarni qamraydi. 80% va undan yuqori natija — "Fintech arxitektori" nishoni.</p>`),
            quiz([
              { q: 'Naqdsiz pul aslida nima?', opts: ['Bank seyfidagi pul', 'Bank ledgeridagi yozuv — bankning mijozga majburiyati', 'Markaziy bank qog\'ozi', 'Kriptovalyuta'], a: 1, why: '1-modul.' },
              { q: 'Ali (Bank A) → Vali (Bank B) karta o\'tkazmasida "ha/yo\'q" qarorini kim beradi?', opts: ['Protsessing', 'Bank A — emitent', 'Bank B', 'Ilova'], a: 1, why: 'Debet qismida balansni Ali kartasini chiqargan bank tekshiradi.' },
              { q: 'Avtorizatsiyadan keyin Ali hisobida nima bo\'ladi?', opts: ['Pul Bank B ga ketdi', 'Summa bloklandi (hold)', 'Hech narsa', 'Hisob yopildi'], a: 1, why: '2-modul.' },
              { q: 'Banklararo haqiqiy pul qayerda ko\'chadi?', opts: ['SWIFT da', 'Protsessingda', 'Markaziy bankdagi korrespondent hisoblarda', 'Mobil ilovada'], a: 2, why: 'Settlement.' },
              { q: 'Interchange kimga to\'lanadi?', opts: ['Do\'konga', 'Emitentga', 'Ekvayerga', 'Xaridorga'], a: 1, why: '3-modul.' },
              { q: 'Online do\'kon buyurtmani qachon "to\'langan" deb belgilaydi?', opts: ['Success sahifasi ochilganda', 'Imzolangan webhook tekshirilgandan keyin', 'Karta kiritilganda', 'Darhol'], a: 1, why: '3-modul.' },
              { q: 'SWIFT nima tashiydi?', opts: ['Pul', 'Xabarlar', 'Kartalar', 'Kriptovalyuta'], a: 1, why: '4-modul.' },
              { q: 'Nostro hisob — bu…', opts: ['Bankning chet el bankidagi o\'z hisobi', 'Mijozning depoziti', 'Kredit turi', 'Soliq hisobi'], a: 0, why: '4-modul.' },
              { q: 'Qaysi ma\'lumotni saqlash taqiqlanadi?', opts: ['Karta egasining ismi', 'Maskalangan PAN', 'CVV', 'Tranzaksiya summasi'], a: 2, why: '5-modul, PCI DSS.' },
              { q: 'Pulni bazada qanday saqlash kerak?', opts: ['FLOAT', 'Eng kichik birlikda butun son yoki DECIMAL', 'String', 'JSON'], a: 1, why: '6-modul.' },
              { q: 'Takroriy POST so\'rovdan qanday himoyalanamiz?', opts: ['Idempotency-Key', 'CAPTCHA', 'HTTPS', 'CORS'], a: 0, why: '6-modul.' },
              { q: 'Protsessing timeout qaytardi. Transfer holati qanday bo\'lishi kerak?', opts: ['FAILED', 'SUCCESS', 'UNKNOWN — status-so\'rov / reconciliation bilan aniqlanadi', 'O\'chiriladi'], a: 2, why: '6-modul.' },
            ]),
          ],
        },
      ],
    },
  ],
};
