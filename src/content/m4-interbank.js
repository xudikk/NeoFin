import { p, callout, terms, analogy, flow, scene, widget, quiz, table, code } from './blocks.js';

export default {
  id: 'm4', icon: '🌍', title: 'Banklararo va xalqaro to\'lovlar',
  desc: 'Markaziy bank to\'lov tizimi, RTGS, hisob raqam o\'tkazmalari, SWIFT, nostro/vostro, valyuta.',
  lessons: [
    {
      id: 'm4-l1', title: 'Banklararo to\'lov tizimi va hisob raqamlar', icon: '🏛', minutes: 14,
      steps: [
        {
          title: 'Karta emas, hisob raqam orqali',
          blocks: [
            p(`<h2>Kompaniyalar qanday to'laydi?</h2>
              <p>Korxonalar bir-biriga odatda karta emas, <b>hisob raqam</b> orqali to'laydi: soliq, ish haqi, yetkazib beruvchiga to'lov. O'zbekistonda hisob raqami 20 xonali bo'ladi va bank kodi (MFO) bilan birga ishlatiladi.</p>`),
            table(['Raqam qismi', 'Misol', 'Ma\'nosi'], [
              ['Balans hisobi', '20208', 'Hisob turi (masalan, yuridik shaxsning talab qilib olinadigan hisobi)'],
              ['Valyuta kodi', '000', 'So\'m (840 — AQSH dollari, 978 — evro)'],
              ['Nazorat kaliti', '9', 'Xatoni aniqlash uchun'],
              ['Mijoz / tartib raqami', '…', 'Bank ichidagi unikal qism'],
              ['MFO (bank kodi)', '5 xonali', 'Qaysi bank filiali ekanligi'],
            ]),
            callout('info', '<p>Raqam tarkibi soddalashtirilgan. Asosiy g\'oya: hisob raqamida <b>hisob turi va valyuta</b> "kodlangan" — buxgalteriya tizimi shu bo\'yicha yozuvlarni to\'g\'ri guruhlaydi.</p>'),
          ],
        },
        {
          title: 'RTGS va kliring tizimlari',
          blocks: [
            p(`<h2>Markaziy bankdagi ikki xil "yo'l"</h2>`),
            table(['Tizim', 'Qanday ishlaydi', 'Qachon ishlatiladi'], [
              ['<b>RTGS</b> (Real-Time Gross Settlement)', 'Har bir to\'lov alohida, darhol, to\'liq summada ko\'chiriladi', 'Katta va shoshilinch to\'lovlar'],
              ['<b>Kliring tizimi (DNS)</b>', 'To\'lovlar yig\'iladi, netting qilinadi, ma\'lum vaqtlarda sof summa ko\'chadi', 'Ko\'p sonli kichik to\'lovlar'],
              ['<b>Tezkor to\'lov tizimlari</b>', '24/7, soniyalarda, telefon raqami yoki QR orqali', 'Zamonaviy P2P va savdo'],
            ]),
            flow([['🏢', 'Kompaniya A<br><small>Bank 1</small>'], ['🏦', 'Bank 1'], ['🏛', 'Markaziy bank<br><small>korr. hisoblar</small>'], ['🏦', 'Bank 2'], ['🏢', 'Kompaniya B<br><small>Bank 2</small>']]),
            p(`<p>Bunday to'lovning har bir qadami P2P sahnasidagi hisob-kitob bosqichi bilan bir xil: Bank 1 korr. hisobi kamayadi, Bank 2 niki ko'payadi.</p>`),
            quiz([
              { q: 'RTGS ning kliring tizimidan asosiy farqi?', opts: ['Arzonroq', 'Har bir to\'lovni darhol va alohida, to\'liq summada hisoblaydi', 'Faqat kartalar uchun', 'Faqat xalqaro'], a: 1, why: 'Gross = to\'liq (netting\'siz), Real-time = darhol.' },
              { q: 'Hisob raqamidagi "000" qismi odatda nimani bildirishi mumkin?', opts: ['Bankni', 'Valyutani (so\'m)', 'Mijoz yoshini', 'Filialni'], a: 1, why: 'Hisob raqamida valyuta kodi bor: 000 — so\'m, 840 — USD, 978 — EUR.' },
            ]),
          ],
        },
      ],
    },
    {
      id: 'm4-l2', title: 'SWIFT, nostro va vostro (3D)', icon: '🛰', minutes: 20,
      steps: [
        {
          title: 'Xalqaro o\'tkazmani kuzating',
          blocks: [
            p(`<h2>Pul chegarani qanday "kesib o'tadi"?</h2><p>Aslida — kesib o'tmaydi! Evro har doim evro zonasidagi banklarda qoladi. O'zbek bankning Frankfurtda hisobi bor va pul o'sha hisob ichida "ko'chadi".</p>`),
            scene('swift'),
          ],
        },
        {
          title: 'Atamalar',
          blocks: [
            terms([
              ['SWIFT', 'Banklararo xavfsiz xabar tarmog\'i (11 000+ bank). U pul o\'tkazmaydi, faqat ko\'rsatma yuboradi.'],
              ['BIC (SWIFT kod)', 'Bankning xalqaro identifikatori: 8 yoki 11 belgi. Masalan, COBADEFFXXX.'],
              ['IBAN', 'Xalqaro hisob raqami formati (Yevropa va boshqa ko\'p davlatlarda). Ichida mamlakat kodi va nazorat raqamlari bor.'],
              ['Nostro', '"Bizning hisobimiz sizda" — bankning chet el bankidagi hisobi.'],
              ['Vostro', '"Sizning hisobingiz bizda" — chet el bankining bizdagi hisobi. Bitta hisob, ikki tomondan qaralganda.'],
              ['Korrespondent bank', 'Boshqa bank uchun hisob yuritadigan va to\'lovlarni bajaradigan bank.'],
              ['MT103 / pacs.008', 'Mijoz to\'lovi xabari: eski (MT) va yangi ISO 20022 (MX) formatlari.'],
              ['OUR / SHA / BEN', 'Komissiyani kim to\'laydi: yuboruvchi / bo\'lishib / qabul qiluvchi.'],
            ]),
            analogy('🤝 Ikki do\'st', '<p>Toshkentdagi Ali va Berlindagi Hans bir-biriga ishonadi. Ali Berlinda bir do\'stiga pul bermoqchi. U Hansga qo\'ng\'iroq qiladi: "Mening nomimdan unga 100 evro ber, men senga Toshkentda qaytaraman". Pul chegaradan o\'tmadi — faqat <b>xabar</b> o\'tdi!</p>',
              '🏦 Banklar', '<p>SWIFT — o\'sha "qo\'ng\'iroq". Nostro hisob — Ali Hansda oldindan qoldirib qo\'ygan pul. Asrlar davomida "havola" (hawala) tizimi ham aynan shu prinsipda ishlagan.</p>'),
            code(`IBAN tuzilishi:  DE 89 3704 0044 0532 0130 00
                 │  │  └───────────────────── bank kodi + hisob raqami (BBAN)
                 │  └─ nazorat raqamlari (mod 97 algoritmi)
                 └─ mamlakat kodi (Germaniya)`),
          ],
        },
        {
          title: 'Mini-test',
          blocks: [
            quiz([
              { q: 'SWIFT nima o\'tkazadi?', opts: ['Pulni', 'Faqat xabarlarni (to\'lov ko\'rsatmalarini)', 'Naqd pulni samolyotda', 'Kriptovalyutani'], a: 1, why: 'SWIFT — xabar tarmog\'i. Pul korrespondent hisoblar orqali yozuv sifatida ko\'chadi.' },
              { q: 'O\'zbek bankning Frankfurt bankidagi evro hisobi o\'zbek bank uchun qanday ataladi?', opts: ['Vostro', 'Nostro', 'Loro', 'Escrow'], a: 1, why: 'Nostro — "bizning sizdagi hisobimiz".' },
              { q: 'Nima uchun xalqaro o\'tkazma ba\'zan bir necha kun oladi?', opts: ['SWIFT sekin', 'Zanjirda bir necha bank, compliance tekshiruvlari va vaqt zonalari bor', 'Pul samolyotda tashiladi', 'Hech qachon kechikmaydi'], a: 1, why: 'Har bir korrespondent AML/sanksiya tekshiruvi qiladi, ish vaqtlari farq qiladi.' },
            ]),
          ],
        },
      ],
    },
    {
      id: 'm4-l3', title: 'Valyuta va xalqaro pul o\'tkazmalari', icon: '💱', minutes: 12,
      steps: [
        {
          title: 'Valyuta konvertatsiyasi',
          blocks: [
            p(`<h2>Chet elda kartadan to'lasangiz nima bo'ladi?</h2>
              <p>Siz so'mli kartangiz bilan Istanbulda 1 000 lira to'ladingiz. Zanjir: lira → to'lov tizimining hisob-kitob valyutasi (masalan, USD) → so'm. Har konvertatsiyada <b>kurs farqi va komissiya</b> bo'lishi mumkin. Bundan tashqari avtorizatsiya va kliring kunlari orasida kurs o'zgarishi mumkin.</p>`),
            widget('fx'),
            table(['Usul', 'Qanday ishlaydi', 'Tezligi'], [
              ['Bank o\'tkazmasi (SWIFT)', 'Korrespondent banklar zanjiri', '1–5 kun'],
              ['Pul o\'tkazma tizimlari', 'Tizimning har ikki mamlakatdagi agentlari va o\'z hisob-kitobi orqali', 'Daqiqalar'],
              ['Kartaga xalqaro P2P', 'To\'lov tizimining push-to-card xizmatlari', 'Daqiqalar'],
              ['Kripto / stablecoin', 'Blokcheyn orqali; qonunchilik va risklarni hisobga olish kerak', 'Daqiqalar'],
            ]),
            callout('dev', '<p><b>Backend uchun:</b> valyuta operatsiyasida <b>kurs qaysi vaqtga</b> olinganini (rate_id, timestamp) har doim saqlang. Foydalanuvchiga ko\'rsatilgan kurs ma\'lum vaqt (masalan, 30 soniya) "muzlatiladi" — shu vaqt ichida tasdiqlamasa, yangi kurs olinadi.</p>'),
            quiz([
              { q: 'Bank valyuta ayirboshlashda asosan nimadan daromad oladi?', opts: ['Spred (sotish va sotib olish kursi farqi)', 'Soliqdan', 'Markaziy bankdan', 'Hech narsadan'], a: 0, why: 'Spred — bankning valyuta operatsiyalaridan asosiy daromadi.' },
              { q: 'Valyuta summasini kodda qanday saqlash to\'g\'ri?', opts: ['float', 'double', 'Eng kichik birlikda butun son (sent/tiyin) yoki DECIMAL', 'String'], a: 2, why: 'Float yaxlitlash xatolariga olib keladi; pul uchun butun son yoki aniq DECIMAL ishlatiladi.' },
            ]),
          ],
        },
      ],
    },
  ],
};
