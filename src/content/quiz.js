// Test savollari: dars id -> savollar. a — to'g'ri javob indeksi (ekranda javoblar aralashtiriladi).
export const QUIZ = {
  'm1-l1': [
    { q: "Kartangizdagi 500 000 so'm aslida nima?", opts: ["Bank seyfidagi naqd pul","Bankning sizga bo'lgan qarzi (yozuv)","Markaziy bankdagi pul","Telefoningizdagi fayl"], a: 1, why: "Bank hisobidagi pul — bu bank ledgeridagi yozuv, ya'ni bankning sizga bo'lgan majburiyati." },
    { q: "Fiat pul nima uchun qiymatga ega?", opts: ["Tilla bilan ta'minlangani uchun","Qog'ozi qimmat bo'lgani uchun","Davlat va jamiyat unga ishongani uchun","Raqamli bo'lgani uchun"], a: 2, why: "Zamonaviy pul ishonchga asoslangan; uni Markaziy bank chiqaradi va himoya qiladi." },
    { q: "Naqdsiz o'tkazmada nima o'zgaradi?", opts: ["Banklar o'rtasida naqd pul tashiladi","Faqat hisoblardagi yozuvlar","Karta chipi ichidagi summa","Hech narsa"], a: 1, why: "O'tkazma — bir hisobda kamaytirish va boshqasida ko'paytirish yozuvi." },
  ],
  'm1-l2': [
    { q: "Bankning asosiy daromad manbai odatda nima?", opts: ["Kassadagi naqd pul","Kredit va depozit foizlari farqi","Davlat subsidiyasi","Bankomatlar"], a: 1, why: "Foiz marjasi — klassik bankning asosiy daromadi." },
    { q: "Bank kredit berganda nima bo'ladi?", opts: ["Boshqa mijozning hisobidan pul olinadi","Markaziy bankdan naqd olib kelinadi","Qarz oluvchi hisobida yangi pul yozuvi paydo bo'ladi","Hech narsa"], a: 2, why: "Kredit — yangi aktiv (qarz) va yangi majburiyat (mijoz hisobi) yaratadi. Pul massasi oshadi." },
    { q: "Banklar bir-biriga haqiqiy pulni qayerda o'tkazadi?", opts: ["SWIFTda","Markaziy bankdagi korrespondent hisoblarda","Protsessing markazida","Mijoz kartalarida"], a: 1, why: "Banklararo hisob-kitob Markaziy bankdagi korrespondent hisoblar orqali bo'ladi." },
  ],
  'm1-l3': [
    { q: "Ali → Vali 200 000 (bir bank ichida). Qaysi yozuv to'g'ri?", opts: ["Dt Kassa / Kt Vali","Dt Ali hisobi / Kt Vali hisobi","Faqat Kt Vali hisobi","Dt Vali / Kt Ali"], a: 1, why: "Ali hisobi (majburiyat) kamayadi — debet; Vali hisobi ko'payadi — kredit." },
    { q: "Ledgerdagi asosiy tenglama qaysi?", opts: ["Daromad = Xarajat","Aktivlar = Majburiyatlar + Kapital","Debet > Kredit","Kassa = Depozitlar"], a: 1, why: "Bu buxgalteriya balansi tenglamasi; to'g'ri yozuvlar uni hech qachon buzmaydi." },
    { q: "Ledger yozuvi xato bo'lsa, uni qanday tuzatish to'g'ri?", opts: ["Eski yozuvni o'chirish","Eski yozuvni tahrirlash","Teskari (storno) yozuv qo'shish","Bazani qayta tiklash"], a: 2, why: "Ledger \"faqat qo'shiladigan\" (append-only) bo'ladi: tarix o'chirilmaydi, tuzatish yangi teskari yozuv bilan qilinadi. Audit uchun bu juda muhim." },
  ],
  'm2-l1': [
    { q: "Karta raqamining BIN qismi nimani bildiradi?", opts: ["Karta egasining ismini","Kartani chiqargan bank va to'lov tizimini","Balansni","PIN kodni"], a: 1, why: "BIN (Bank Identification Number) bo'yicha protsessing so'rovni qaysi bankka yo'naltirishni biladi." },
    { q: "Qaysi ma'lumotni do'kon yoki ilova saqlashi qat'iyan man etiladi?", opts: ["Karta egasining ismi","Karta raqamining oxirgi 4 raqami","CVV kodi","Amal qilish muddati"], a: 2, why: "PCI DSS standarti CVV ni avtorizatsiyadan keyin saqlashni taqiqlaydi." },
    { q: "Luhn tekshiruvi nimadan himoya qiladi?", opts: ["Firibgarlardan","Raqamni yozishdagi tasodifiy xatolardan","Karta o'g'irlanishidan","Viruslardan"], a: 1, why: "Luhn — xavfsizlik emas, faqat yozuv xatolarini aniqlash vositasi." },
  ],
  'm2-l2': [
    { q: "Karta to'lovini tasdiqlash yoki rad etish qarorini kim qabul qiladi?", opts: ["Do'kon","Ekvayer","Emitent bank","To'lov ilovasi"], a: 2, why: "Faqat emitent mijoz hisobi va balansini biladi, shuning uchun qarorni u beradi." },
    { q: "Ekvayer kimga xizmat ko'rsatadi?", opts: ["Karta egasiga","Do'kon (merchant)ga","Markaziy bankka","Protsessingga"], a: 1, why: "Ekvayer — do'konning banki: terminal beradi va to'lovlarni do'kon hisobiga tushiradi." },
  ],
  'm2-l3': [
    { q: "Ali \"Bajarildi\" xabarini ko'rgan paytda Bank A dan Bank B ga haqiqiy pul o'tganmi?", opts: ["Ha, darhol","Yo'q, bu kliring va hisob-kitobda (keyinroq) bo'ladi","Ha, SWIFT orqali","Faqat komissiya o'tgan"], a: 1, why: "Foydalanuvchi faqat avtorizatsiya natijasini ko'radi. Banklararo pul kliring va settlementda ko'chadi." },
    { q: "Protsessing so'rovni qaysi bankka yuborishni qanday biladi?", opts: ["Karta egasining ismidan","Karta raqamining BIN qismidan","Telefon raqamidan","Tasodifiy"], a: 1, why: "BIN jadvali bo'yicha marshrutlash (routing) qilinadi." },
    { q: "Mablag' yetarli bo'lmaganda qaysi qadamda to'xtaydi?", opts: ["Bank B da","Markaziy bankda","Bank A (emitent) avtorizatsiyasida","Ilovada"], a: 2, why: "Balansni faqat emitent biladi; u 51 kodini qaytaradi va Bank B ga so'rov ketmaydi." },
    { q: "Nima uchun ilova karta raqami o'rniga token saqlaydi?", opts: ["Tezroq ishlashi uchun","Agar ilova bazasi o'g'irlansa, haqiqiy karta raqamlari oshkor bo'lmasligi uchun","Chiroyli ko'rinishi uchun","Qonun shuni talab qilmaydi"], a: 1, why: "Token boshqa joyda ishlamaydi; haqiqiy PAN faqat himoyalangan \"token vault\"da saqlanadi." },
  ],
  'm2-l4': [
    { q: "A banki B ga 100, B banki A ga 70 o'tkazdi. Netting natijasi?", opts: ["A → B 170","A → B 30","B → A 30","Hech narsa"], a: 1, why: "100 − 70 = 30. Faqat A dan B ga 30 ko'chiriladi." },
    { q: "Hold (bloklangan summa) nima?", opts: ["Yechib olingan pul","Ishlatib bo'lmaydigan, lekin hali yakuniy yechilmagan summa","Bank komissiyasi","Kredit limiti"], a: 1, why: "Hold — avtorizatsiya natijasi; yakuniy yechim kliringda bo'ladi." },
    { q: "Qaysi bosqichda banklar o'rtasida haqiqiy pul ko'chadi?", opts: ["Avtorizatsiya","Kliring","Hisob-kitob (settlement)","OTP tasdiqlash"], a: 2, why: "Settlement — Markaziy bankdagi hisoblar orqali haqiqiy pul harakati." },
  ],
  'm3-l1': [
    { q: "Interchange to'lovi kimga tushadi?", opts: ["Do'konga","Ekvayerga","Emitent bankka","Xaridorga"], a: 2, why: "Interchange ekvayerdan emitentga to'lanadi." },
    { q: "POS terminal so'rovni birinchi navbatda kimga yuboradi?", opts: ["Emitentga","Ekvayerga","Markaziy bankka","To'g'ridan-to'g'ri to'lov tizimiga"], a: 1, why: "Terminal ekvayer bankniki, xabar avval unga boradi." },
    { q: "Chip kartaning magnit tasmadan asosiy afzalligi?", opts: ["Tezroq","Har bir to'lov uchun yangi kriptogramma yaratadi","Arzonroq","Ko'proq pul sig'adi"], a: 1, why: "Dinamik kriptogramma (ARQC) tufayli ma'lumotni nusxalab qayta ishlatib bo'lmaydi." },
  ],
  'm3-l2': [
    { q: "3-D Secure tasdiqlash kodini kim tekshiradi?", opts: ["Internet-do'kon","PSP","Emitent bank (ACS)","Ekvayer"], a: 2, why: "Kod emitentning ACS serveriga yuboriladi; boshqalar uni ko'rmaydi." },
    { q: "Do'kon buyurtmani qachon \"to'langan\" deb belgilashi kerak?", opts: ["Foydalanuvchi \"To'lash\"ni bosganda","Success sahifasi ochilganda","PSP dan imzolangan webhook kelib, imzo tekshirilganda","Karta raqami kiritilganda"], a: 2, why: "Faqat ishonchli server-to-server tasdiq haqiqiy hisoblanadi." },
    { q: "Nima uchun do'kon karta formasini PSP sahifasida ko'rsatadi?", opts: ["Dizayn uchun","Do'kon karta ma'lumotlariga tegmasligi va PCI DSS yukidan qutulishi uchun","Tezroq bo'lishi uchun","Majburiy emas"], a: 1, why: "Karta ma'lumotlari bilan ishlash juda qattiq sertifikatlash talab qiladi." },
    { q: "\"Liability shift\" nimani anglatadi?", opts: ["Komissiya oshishi","3DS dan o'tgan to'lovda firibgarlik bo'lsa, javobgarlik emitentga o'tishi","Pulni qaytarish","Valyuta konvertatsiyasi"], a: 1, why: "3DS orqali tasdiqlangan to'lov uchun do'kon himoyalangan bo'ladi." },
  ],
  'm3-l3': [
    { q: "To'lov o'sha kuni, kliringdan oldin bekor qilinsa, bu nima deyiladi?", opts: ["Chargeback","Refund","Void (bekor qilish)","Settlement"], a: 2, why: "Kliringgacha avtorizatsiyani bekor qilish mumkin — pul umuman yechilmaydi." },
    { q: "Chargeback'ni kim boshlaydi?", opts: ["Do'kon","Karta egasi o'z banki (emitent) orqali","Ekvayer","Markaziy bank"], a: 1, why: "Mijoz o'z bankiga nizo arizasi beradi; emitent pulni ekvayer/do'kondan qaytarishni talab qiladi." },
    { q: "Refundni ledgerda qanday aks ettirish to'g'ri?", opts: ["Original yozuvni o'chirish","Original summani o'zgartirish","Yangi teskari yozuv qo'shish","Hech narsa yozmaslik"], a: 2, why: "Append-only ledger: tarix saqlanadi, tuzatish yangi yozuv bilan." },
  ],
  'm4-l1': [
    { q: "RTGS ning kliring tizimidan asosiy farqi?", opts: ["Arzonroq","Har bir to'lovni darhol va alohida, to'liq summada hisoblaydi","Faqat kartalar uchun","Faqat xalqaro"], a: 1, why: "Gross = to'liq (netting'siz), Real-time = darhol." },
    { q: "Hisob raqamidagi \"000\" qismi odatda nimani bildirishi mumkin?", opts: ["Bankni","Valyutani (so'm)","Mijoz yoshini","Filialni"], a: 1, why: "Hisob raqamida valyuta kodi bor: 000 — so'm, 840 — USD, 978 — EUR." },
  ],
  'm4-l2': [
    { q: "SWIFT nima o'tkazadi?", opts: ["Pulni","Faqat xabarlarni (to'lov ko'rsatmalarini)","Naqd pulni samolyotda","Kriptovalyutani"], a: 1, why: "SWIFT — xabar tarmog'i. Pul korrespondent hisoblar orqali yozuv sifatida ko'chadi." },
    { q: "O'zbek bankning Frankfurt bankidagi evro hisobi o'zbek bank uchun qanday ataladi?", opts: ["Vostro","Nostro","Loro","Escrow"], a: 1, why: "Nostro — \"bizning sizdagi hisobimiz\"." },
    { q: "Nima uchun xalqaro o'tkazma ba'zan bir necha kun oladi?", opts: ["SWIFT sekin","Zanjirda bir necha bank, compliance tekshiruvlari va vaqt zonalari bor","Pul samolyotda tashiladi","Hech qachon kechikmaydi"], a: 1, why: "Har bir korrespondent AML/sanksiya tekshiruvi qiladi, ish vaqtlari farq qiladi." },
  ],
  'm4-l3': [
    { q: "Bank valyuta ayirboshlashda asosan nimadan daromad oladi?", opts: ["Spred (sotish va sotib olish kursi farqi)","Soliqdan","Markaziy bankdan","Hech narsadan"], a: 0, why: "Spred — bankning valyuta operatsiyalaridan asosiy daromadi." },
    { q: "Valyuta summasini kodda qanday saqlash to'g'ri?", opts: ["float","double","Eng kichik birlikda butun son (sent/tiyin) yoki DECIMAL","String"], a: 2, why: "Float yaxlitlash xatolariga olib keladi; pul uchun butun son yoki aniq DECIMAL ishlatiladi." },
  ],
  'm5-l1': [
    { q: "HSM ning asosiy vazifasi?", opts: ["Tezroq hisoblash","Kriptografik kalitlarni xavfsiz saqlash va ular bilan ichkarida ishlash","Ma'lumotlar bazasi","Zaxira nusxa"], a: 1, why: "HSM kalitlarni tashqariga chiqarmasdan shifrlash/tekshirish amallarini bajaradi." },
    { q: "Bank bazasida PIN qanday saqlanadi?", opts: ["Ochiq holda","Base64 da","Saqlanmaydi; undan hisoblangan tekshiruv qiymati (PVV/offset) saqlanadi","Excel faylda"], a: 2, why: "PIN ni tiklab bo'lmaydi; faqat HSM ichida tekshiriladi." },
    { q: "Parollarni saqlash uchun to'g'ri usul?", opts: ["AES bilan shifrlash","MD5","bcrypt / argon2 bilan xeshlash","Ochiq matn"], a: 2, why: "Maxsus sekin xesh funksiyalari brute-force hujumini qiyinlashtiradi." },
  ],
  'm5-l2': [
    { q: "Do'kon CVV kodini saqlashi mumkinmi?", opts: ["Ha, shifrlangan holda","Ha, 30 kunga","Yo'q, hech qachon","Faqat VIP mijozlar uchun"], a: 2, why: "PCI DSS CVV ni avtorizatsiyadan keyin saqlashni taqiqlaydi." },
    { q: "Eng zaif ikkinchi omil qaysi?", opts: ["Apparat kalit","TOTP ilova","SMS kod","Biometriya"], a: 2, why: "SMS ni SIM-swap va ijtimoiy muhandislik orqali qo'lga kiritish mumkin." },
  ],
  'm5-l3': [
    { q: "Bir daqiqada bir xil kartadan 5 ta $1 lik to'lov — bu nimaning belgisi?", opts: ["Sodiq mijoz","Card testing","Texnik xato","Chegirma"], a: 1, why: "Firibgarlar o'g'irlangan kartalar ishlashini kichik summalar bilan tekshiradi." },
    { q: "Antifrod tizimining ikki xil xatosi qaysilar?", opts: ["Tez va sekin","Firibgarlikni o'tkazib yuborish va halol mijozni bloklash","Qimmat va arzon","Faqat bitta xato bor"], a: 1, why: "False negative (zarar) va false positive (mijoz noroziligi) o'rtasida muvozanat izlanadi." },
  ],
  'm5-l4': [
    { q: "KYC nima?", opts: ["Kredit kalkulyatori","Mijozni identifikatsiya qilish jarayoni","Karta turi","Shifrlash algoritmi"], a: 1, why: "Know Your Customer — mijozni bilish va tasdiqlash." },
    { q: "9 900 000 so'mdan 10 ta o'tkazma ketma-ket — bu nima bo'lishi mumkin?", opts: ["Oddiy holat","Structuring — limitdan qochishga urinish","Texnik xato","Keshbek"], a: 1, why: "Chegaradan biroz pastdagi takroriy summalar AML tizimlari uchun qizil bayroq." },
  ],
  'm6-l1': [
    { q: "150 750,50 so'mni bazada saqlashning eng yaxshi usuli?", opts: ["FLOAT 150750.5","BIGINT 15075050 (tiyinda)","VARCHAR \"150 750,50\"","DOUBLE"], a: 1, why: "Butun son eng kichik birlikda — aniq va tez." },
    { q: "Ledgerdagi har bir operatsiya (journal) uchun qaysi shart doim bajarilishi kerak?", opts: ["Yozuvlar soni 2 ta","Yozuvlar summalari yig'indisi 0","Summa musbat","Faqat bitta hisob"], a: 1, why: "Double-entry: debetlar va kreditlar bir-birini muvozanatlaydi." },
    { q: "Reconciliation nima?", opts: ["Kodni refaktor qilish","O'z yozuvlarimizni boshqa manbalar (bank, protsessing) va ichki invariantlar bilan solishtirish","Backup","Deploy"], a: 1, why: "Fintechda har kungi solishtirish — majburiy jarayon." },
  ],
  'm6-l6': [
    { q: "Hisobda 500 000 so'm bor, 150 000 band qilingan. 400 000 lik to'lov o'tadimi?", opts: ["Ha, qoldiq yetadi","Yo'q, mavjud pul 350 000","Ha, band qilingan pul hisobga olinmaydi","Faqat komissiyasiz"], a: 1, why: "To'lovda qoldiq emas, mavjud pul tekshiriladi: 500 000 − 150 000 = 350 000." },
    { q: "Ali pulni yubordi, Valining banki hali tasdiqlamadi. Pul qaysi hisobda turadi?", opts: ["Hech qaysi hisobda","Komissiya hisobida","Tranzit hisobda","Kassada"], a: 2, why: "Yo'ldagi pul tranzit hisobda kutadi. Shunda jami pul doim to'g'ri chiqadi." },
    { q: "Yopilgan hisobni bazada nima qilamiz?", opts: ["Qatorini o'chiramiz","Holatini «yopilgan» qilamiz, tarixi qoladi","Raqamini yangi mijozga beramiz","Balansini manfiy qilamiz"], a: 1, why: "Eski amallar shu hisobga bog'langan, shuning uchun qator o'chirilmaydi." },
  ],
  'm6-l7': [
    { q: "balance ustuni 90 000, yozuvlar yig'indisi 100 000. Qaysi biriga ishonamiz?", opts: ["Ustunga","Yozuvlarga","O'rtachasiga","Kattasiga"], a: 1, why: "Yozuvlar asl manba, ustun esa tez o'qish uchun nusxa. Endi farqning sababini topish kerak." },
    { q: "Snapshot nima uchun kerak?", opts: ["Yozuvlarni o'chirib, joy ochish uchun","Balansni butun tarixni qo'shmasdan, tez hisoblash uchun","Parollarni saqlash uchun","Valyutani almashtirish uchun"], a: 1, why: "Oxirgi snapshotga faqat undan keyingi yozuvlar qo'shiladi. Eski yozuvlar baribir saqlanadi." },
    { q: "Tekshiruv 500 so'm farq topdi. Birinchi navbatda nima qilamiz?", opts: ["Balansni qo'lda to'g'rilaymiz","Eski yozuvni o'chiramiz","Farqni qaysi amal keltirib chiqarganini topamiz","Kichik summa, e'tibor bermaymiz"], a: 2, why: "Sabab topilmasa, xato takrorlanadi. Keyin tuzatuvchi yozuv qo'shiladi." },
  ],
  'm6-l2': [
    { q: "Idempotency-Key ni kim yaratadi?", opts: ["Server","Mijoz (ilova), har bir yangi operatsiya uchun","Ma'lumotlar bazasi","Protsessing"], a: 1, why: "Mijoz kalitni yaratib, qayta urinishlarda aynan shu kalitni yuboradi." },
    { q: "Takroriy so'rov kelganda server nima qilishi kerak?", opts: ["Operatsiyani yana bajarish","Xato qaytarish","Birinchi natijani qayta qaytarish","So'rovni e'tiborsiz qoldirish"], a: 2, why: "Mijoz natijani bilishi kerak; operatsiya esa qayta bajarilmaydi." },
    { q: "Qaysi HTTP metodlar tabiatan idempotent?", opts: ["POST","GET, PUT, DELETE","Faqat PATCH","Hech biri"], a: 1, why: "GET/PUT/DELETE spetsifikatsiya bo'yicha idempotent; POST emas — shuning uchun unga kalit kerak." },
  ],
  'm6-l3': [
    { q: "Ikki parallel yechish so'rovidan himoyaning eng sodda va ishonchli usuli?", opts: ["Kodda if tekshiruvi","Atomar UPDATE … WHERE balance >= summa yoki qator qulfi","Sleep qo'shish","Frontendda tugmani o'chirish"], a: 1, why: "Himoya ma'lumotlar bazasi darajasida bo'lishi kerak." },
    { q: "Deadlock'ning oldini olish uchun?", opts: ["Qulflarni doim bir xil tartibda olish","Ko'proq server","Indekslarni o'chirish","Tranzaksiyasiz ishlash"], a: 0, why: "Bir xil tartib aylana kutishni (cycle) yo'q qiladi." },
  ],
  'm6-l8': [
    { q: "Server 202 Accepted qaytardi. Bu nimani bildiradi?", opts: ["To'lov bajarildi","So'rov qabul qilindi, natija keyin ma'lum bo'ladi","To'lov rad etildi","So'rovni qayta yuborish kerak"], a: 1, why: "Ish navbatga yozildi. Natijani holat so'rovi yoki xabar orqali bilasiz." },
    { q: "SKIP LOCKED nima qiladi?", opts: ["Qulflangan qatorni o'chiradi","Qulf ochilguncha kutadi","Boshqa worker qulflagan qatorni tashlab o'tadi","Jadvalni to'liq qulflaydi"], a: 2, why: "Shunda workerlar bir-birini kutmaydi va har biri boshqa ishni oladi." },
    { q: "Worker pulni yechdi, lekin «tugadi» deb yozolmay yiqildi. Ikkinchi marta yechilishidan nima saqlaydi?", opts: ["Ko'proq worker","Operatsiya raqami avval bajarilganini tekshirish","Tezroq internet","Navbatni tozalash"], a: 1, why: "Navbat ishni qayta beradi. Bajaruvchi shu raqamli operatsiya borligini ko'rib, pulni qayta yechmaydi." },
  ],
  'm6-l9': [
    { q: "Kodda qator qulfi unutilgan. Buni qaysi test topadi?", opts: ["Bitta o'tkazma testi","Bir vaqtda ko'p so'rov yuboradigan test","Tugma rangi testi","Takroriy kalit testi"], a: 1, why: "Qulf xatosi faqat so'rovlar to'qnashganda bilinadi." },
    { q: "Invariant testi nimani tekshiradi?", opts: ["Faqat bitta aniq javobni","Har qanday amaldan keyin ham rost turadigan qoidani","Sahifa tezligini","Kod uzunligini"], a: 1, why: "Masalan: jami pul o'zgarmadi, mijoz balansi manfiy emas." },
    { q: "Kodga ataylab xato qo'shdingiz, lekin hamma test yashil. Bu nimani bildiradi?", opts: ["Kod juda yaxshi","Testlar bu xatoni ushlay olmaydi","Xato zararsiz","Kompyuter sekin"], a: 1, why: "Demak, shu xatoni topadigan yangi test yozish kerak." },
  ],
  'm6-l4': [
    { q: "Protsessing 30 soniyada javob bermadi. Transfer holati?", opts: ["FAILED","SUCCESS","UNKNOWN — keyin status-so'rov bilan aniqlanadi","O'chirib yuborish"], a: 2, why: "Timeout — natija noma'lum degani. Pul yechilgan bo'lishi ham mumkin." },
    { q: "Transactional Outbox nima uchun kerak?", opts: ["Tezlik uchun","DB yozuvi va hodisa nashri birga, atomar bo'lishi uchun","Logging uchun","Kesh uchun"], a: 1, why: "Hodisa DB tranzaksiyasining bir qismi sifatida yoziladi, keyin alohida jarayon uni navbatga chiqaradi." },
  ],
  'm8-l1': [
    { q: "100 so'm uch kishiga bo'lindi. Ulushlar qanday bo'lishi kerak?", opts: ["33,33 dan uchta", "33,34, 33,33 va 33,33", "33,34 dan uchta", "33,30 dan uchta"], a: 1, why: "Yig'indi aniq 100,00 bo'lishi kerak, ortgan 1 tiyin bir kishiga yoziladi." },
    { q: "Bank yaxlitlashida (juftga) 2,5 nechaga aylanadi?", opts: ["2", "3", "2,5", "0"], a: 0, why: "Yarim son eng yaqin juft songa yaxlitlanadi: 2,5 → 2, 3,5 → 4." },
  ],
  'm8-l2': [
    { q: "PostgreSQL da odatiy izolyatsiya darajasi qaysi?", opts: ["SERIALIZABLE", "REPEATABLE READ", "READ COMMITTED", "Hech qaysi"], a: 2, why: "READ COMMITTED: har buyruq tasdiqlangan oxirgi ma'lumotni ko'radi." },
    { q: "Baza 40001 xatosini qaytardi. Nima qilamiz?", opts: ["Faqat oxirgi buyruqni qaytaramiz", "Butun tranzaksiyani boshidan bajaramiz", "Mijozdan pul yechildi deymiz", "Bazani qayta yoqamiz"], a: 1, why: "O'qilgan ma'lumot eskirgan, shuning uchun o'qish va tekshirish ham qaytadan bajariladi." },
    { q: "Balans tekshirishda SKIP LOCKED nega xavfli?", opts: ["Juda sekin", "Band qator natijadan tushib qoladi", "Bazani o'chiradi", "Parolni ochadi"], a: 1, why: "Hisob band bo'lsa, u umuman yo'qdek ko'rinadi. SKIP LOCKED navbatlar uchun." },
  ],
  'm8-l3': [
    { q: "Kassa aktiv hisob. Naqd pul tushsa, qaysi tomonga yoziladi?", opts: ["Debet", "Kredit", "Ikkalasiga", "Hech qayerga"], a: 0, why: "Aktiv hisobda debet ko'paytiradi." },
    { q: "Aylanma qaydnomada debet va kredit teng chiqdi. Bu nimani isbotlaydi?", opts: ["Hech qanday xato yo'q", "Yarim yozilgan amal yo'q", "Bank foyda ko'rdi", "Hamma mijoz to'g'ri tanlangan"], a: 1, why: "Pul boshqa mijozga yozilgan bo'lsa ham, jami teng chiqadi. Shuning uchun boshqa tekshiruvlar ham kerak." },
  ],
  'm8-l4': [
    { q: "So'mga dollar sotib olish amalida nima 0 ga teng bo'lishi kerak?", opts: ["So'm va dollar birga qo'shilgani", "Har bir valyutaning o'z yig'indisi", "Faqat so'mdagi yig'indi", "Kurs"], a: 1, why: "Turli valyutalarni bir-biriga qo'shib bo'lmaydi, har biri alohida muvozanatda turadi." },
    { q: "Bankning dollar pozitsiyasi uzun. Dollar qimmatlashsa nima bo'ladi?", opts: ["Bank foyda ko'radi", "Bank zarar ko'radi", "Hech narsa o'zgarmaydi", "Dollar soni oshadi"], a: 0, why: "Bank qo'lidagi ortiqcha dollarning so'mdagi qiymati oshadi." },
  ],
  'm8-l5': [
    { q: "Yopilgan bank kunida xato topildi. Nima qilamiz?", opts: ["Kunni ochib, yozuvni o'chiramiz", "Bugungi kunga tuzatuvchi yozuv qo'shamiz", "E'tibor bermaymiz", "Kechagi sanani o'zgartiramiz"], a: 1, why: "Yopilgan kun o'zgarmaydi, chunki uning hisoboti topshirilgan." },
    { q: "Obuna puli bir oyda ikki marta yechilmasligini nima kafolatlaydi?", opts: ["Tugmani yashirish", "Obuna va davr juftligidagi UNIQUE", "SMS yuborish", "Tezroq server"], a: 1, why: "Ikkinchi yozuvni baza qabul qilmaydi, dastur ikki marta ishlasa ham." },
  ],
  'm9-l1': [
    { q: "Execute so'rovida summani qayta yubormaymiz, faqat quote raqamini beramiz. Nega?", opts: ["So'rov qisqa bo'lishi uchun", "Ko'rsatilgan va yechilgan summa bir xil bo'lishi uchun", "Karta raqamini yashirish uchun", "Limitni oshirish uchun"], a: 1, why: "Mijoz tasdiqlagan narx serverda saqlangan, uni yo'lda o'zgartirib bo'lmaydi." },
    { q: "Natijasi noma'lum o'tkazma kunlik limitga kiradimi?", opts: ["Ha, pul ketgan bo'lishi mumkin", "Yo'q, u tugamagan", "Faqat kechasi", "Faqat katta summada"], a: 0, why: "Kiritilmasa, mijoz limitdan oshib ketishi mumkin." },
  ],
  'm9-l2': [
    { q: "Ali adashib boshqa bankka pul yubordi. Alining banki nima qila oladi?", opts: ["Pulni o'zi qaytarib oladi", "Qaytarish so'rovini yuboradi, natijasi kafolatlanmagan", "Valining hisobini yopadi", "Hech narsa yubora olmaydi"], a: 1, why: "Pul boshqa bankda, qaror ham o'sha tomonda. So'rov xabari: camt.056." },
    { q: "To'lov 100 000, avval 60 000 qaytarilgan. Yana ko'pi bilan qancha qaytarish mumkin?", opts: ["100 000", "60 000", "40 000", "0"], a: 2, why: "Qaytarilganlar jami asl to'lovdan oshmaydi: 100 000 − 60 000 = 40 000." },
    { q: "Sagada uchinchi qadam yiqildi. Keyin nima bo'ladi?", opts: ["Hammasi shunday qoladi", "Bajarilgan qadamlar teskari tartibda bekor qilinadi", "Faqat birinchisi bekor qilinadi", "Baza o'chiriladi"], a: 1, why: "Har qadamning oldindan yozilgan teskari qadami bor." },
  ],
  'm9-l3': [
    { q: "ISO 8583 da bitmap nima uchun kerak?", opts: ["Rasm yuborish uchun", "Qaysi maydonlar borligini ko'rsatish uchun", "PIN ni shifrlash uchun", "Valyutani aytish uchun"], a: 1, why: "Har bit bitta maydonga to'g'ri keladi: 1 bo'lsa, maydon xabarda bor." },
    { q: "Terminal 0100 yubordi, javob kelmadi. Endi qaysi xabar yuboriladi?", opts: ["0110", "0400", "0800", "0210"], a: 1, why: "0400 avvalgi amalni bekor qiladi, pul bekorga band bo'lib qolmaydi." },
    { q: "4-maydonda 000015000000 turibdi, valyuta 860. Bu qancha?", opts: ["15 000 000 so'm", "150 000 so'm", "1 500 so'm", "15 dollar"], a: 1, why: "Summa tiyinda: 15 000 000 tiyin = 150 000 so'm." },
  ],
  'm9-l4': [
    { q: "Merchant API da so'rovni kim yuboradi?", opts: ["Do'kon Payme ga", "Payme do'kon serveriga", "Mijoz bankka", "Bank do'konga"], a: 1, why: "Siz API yozasiz, Payme esa uni chaqiradi." },
    { q: "CreateTransaction aynan shu id bilan ikkinchi marta keldi. Nima qilamiz?", opts: ["Yangi tranzaksiya yaratamiz", "Xato qaytaramiz", "Birinchi javobni qaytaramiz", "Buyurtmani o'chiramiz"], a: 2, why: "Javob yo'lda yo'qolgan bo'lishi mumkin. Takroriy so'rov yangi amal yaratmaydi." },
    { q: "Holati 1 bo'lgan tranzaksiya 12 soatda yakunlanmadi. Yangi holati qanday?", opts: ["2", "−1", "−2", "0"], a: 1, why: "Yakunlanmasdan bekor bo'ldi, sababi vaqt tugagani." },
  ],
  'm9-l5': [
    { q: "Clickdan kelgan so'rovning imzosi mos kelmadi. Nima qilamiz?", opts: ["Buyurtmani to'langan qilamiz", "−1 qaytaramiz, buyurtmaga tegmaymiz", "Mijozga SMS yuboramiz", "Imzoni o'tkazib yuboramiz"], a: 1, why: "So'rov soxta bo'lishi mumkin." },
    { q: "Buyurtma qachon to'langan deb belgilanadi?", opts: ["Prepare kelganda", "Complete xatosiz kelib, tekshirilganda", "Mijoz sahifani ochganda", "Buyurtma yaratilganda"], a: 1, why: "Prepare faqat tayyorlikni so'raydi, pul hali yechilmagan." },
  ],
  'm9-l6': [
    { q: "Fiskal tizim vaqtincha ishlamayapti. To'lov bilan nima qilamiz?", opts: ["Bekor qilamiz", "Qabul qilib, chekni navbatga qo'yamiz", "Cheksiz qoldiramiz", "Mijozdan kutishni so'raymiz"], a: 1, why: "Chek keyinroq qayta yuboriladi va har kuni cheksiz qolgan to'lovlar qidiriladi." },
    { q: "Tovar qaytarildi. Birinchi fiskal chek nima bo'ladi?", opts: ["O'chiriladi", "Summasi o'zgartiriladi", "Qoladi, qaytarish uchun alohida chek chiqadi", "Xaridorga qaytariladi"], a: 2, why: "Payme ham bekor qilish uchun alohida fiskal ma'lumot yuboradi, ikkalasi ham saqlanadi." },
  ],
  'm9-l7': [
    { q: "Tezkor to'lovlar tizimida telefon raqami nima vazifani bajaradi?", opts: ["Pulni saqlaydi", "Oluvchining hisobini topishga yordam beradi", "Parol o'rnini bosadi", "Komissiyani belgilaydi"], a: 1, why: "Raqam hisobga bog'langan. Pul telefonda emas, bankdagi hisobda." },
    { q: "Yakshanba kechasi Ali mobil ilovadan tezkor o'tkazma yubordi. Nima bo'ladi?", opts: ["Dushanbani kutadi", "Darhol yetib boradi", "Rad etiladi", "Naqd qilib beriladi"], a: 1, why: "Mobil ilova orqali tizim haftasiga 7 kun, kechasi ham ishlaydi." },
    { q: "Belgilangan vaqtda javob kelmadi. Bank nima qiladi?", opts: ["Pulni darhol qayta yuboradi", "Pulni band holda qoldirib, holatini so'raydi", "Rad etildi deb yozadi", "Mijoz hisobini yopadi"], a: 1, why: "Pul yetib borgan bo'lishi mumkin. Qayta yuborilsa, ikki marta ketadi." },
  ],
  'm9-l8': [
    { q: "Xaridor «to'landi» deb telefon ekranini ko'rsatdi. Kassir nimaga ishonadi?", opts: ["Ekrandagi suratga", "O'z banki yoki kassasiga kelgan xabarga", "Xaridorning so'ziga", "QR kodning rangiga"], a: 1, why: "Ekranni soxtalashtirish oson. Pul tushganini do'konning o'z tizimi tasdiqlaydi." },
    { q: "Dinamik QR kodning statikdan farqi nima?", opts: ["U rangli", "Bitta xarid uchun yasaladi va ichida summasi bor", "Faqat kechasi ishlaydi", "Uni faqat bitta bank o'qiydi"], a: 1, why: "Shuning uchun xaridor summani termaydi va to'lov aniq buyurtmaga bog'lanadi." },
    { q: "QR oxiridagi nazorat kodi nimadan himoya qiladi?", opts: ["Firibgar yasagan koddan", "Yozuv tasodifan buzilishidan", "Pul yetmasligidan", "Ikki marta to'lashdan"], a: 1, why: "U imzo emas: firibgar ham to'g'ri nazorat kodli yozuv yasay oladi. Do'kon nomini tekshirish shart." },
  ],
  'm9-l9': [
    { q: "Ali hamyonidan Vali hamyoniga 50 000 so'm o'tdi. Bankdagi haqiqiy pul nima bo'ladi?", opts: ["50 000 ga kamayadi", "50 000 ga oshadi", "O'zgarmaydi", "Ikki barobar bo'ladi"], a: 2, why: "Faqat kompaniya daftarida ikki yozuv o'zgaradi, jami qarz o'sha." },
    { q: "Hamyonga pulni qachon yozish to'g'ri?", opts: ["Mijoz tugmani bosganda", "Pul haqiqatan tushgani tasdiqlanganda", "Ertasi kuni", "Karta raqami kiritilganda"], a: 1, why: "Aks holda karta rad etilsa ham, mijozda yo'q pul paydo bo'ladi." },
    { q: "Hamyonlar jami 10 mln, bankda 9 mln. Bu nimani bildiradi?", opts: ["Hammasi joyida", "Mijozlar pulini to'liq qaytarib bo'lmaydi, darhol sababini topish kerak", "Kompaniya 1 mln foyda ko'rdi", "Komissiya kam"], a: 1, why: "Mijozlar oldidagi qarz haqiqiy puldan oshib ketgan, bu eng jiddiy xato." },
  ],
  'm7-l1': [
    { q: "Annuitet kreditda to'lov tarkibi vaqt o'tishi bilan qanday o'zgaradi?", opts: ["O'zgarmaydi","Foiz ulushi kamayib, asosiy qarz ulushi oshadi","Foiz ulushi oshadi","To'lov kamayadi"], a: 1, why: "Oylik to'lov bir xil, lekin qarz kamaygani sari foiz qismi kichrayadi." },
    { q: "Depozit foizi 20%, inflyatsiya 9%. Real daromad taxminan?", opts: ["29%","20%","~10%","0%"], a: 2, why: "Real stavka ≈ (1,20 / 1,09) − 1 ≈ 10%." },
    { q: "Kreditlarni solishtirishda qaysi ko'rsatkich muhimroq?", opts: ["Nominal stavka","Samarali stavka (barcha xarajatlar bilan)","Bank logotipi","Oylik to'lov"], a: 1, why: "Yashirin komissiyalar nominal stavkada ko'rinmaydi." },
  ],
  'm7-l2': [
    { q: "Elektron hamyondagi pul aslida qayerda turadi?", opts: ["Telefoningizda","Hamyon kompaniyasining bankdagi hisobida; ilovada esa uning ichki ledger yozuvi","Blokcheynda","Markaziy bankda"], a: 1, why: "Hamyon balansi — kompaniyaning sizga majburiyati; real pul bank hisobida saqlanadi." },
    { q: "Open Banking qaysi texnologiyaga asoslanadi?", opts: ["FTP","OAuth 2.0 rozilik va standart API lar","Email","SWIFT"], a: 1, why: "Mijoz roziligi OAuth orqali, ma'lumot almashinuvi standart API orqali." },
  ],
  'm7-l3': [
    { q: "Bank ledgeri va blokcheyn o'rtasidagi asosiy farq?", opts: ["Biri raqamli, biri yo'q","Kim daftarni yuritishi va unga qanday ishonilishi","Blokcheynda pul yo'q","Farqi yo'q"], a: 1, why: "Markazlashgan (bitta ishonchli tashkilot) va taqsimlangan (konsensus) model." },
    { q: "CBDC nima?", opts: ["Kriptobirja","Markaziy bankning raqamli valyutasi","Karta turi","Bank kartasi standarti"], a: 1, why: "Central Bank Digital Currency." },
  ],
  'm7-l5': [
    { q: "Aksiya sotib olgan investor nimaga ega bo'ladi?", opts: ["Kompaniyaga bergan qarzga","Kompaniyaning bir ulushiga","Bank depozitiga"], a: 1, why: "Aksiya — egalik; qarz — obligatsiya yoki kredit." },
    { q: "Imtiyozli aksiyaning asosiy afzalligi?", opts: ["Ovoz berish huquqi","Belgilangan dividend va to'lovda birinchi navbat","Narxi doim o'sadi"], a: 1, why: "Imtiyozli aksiyador kamroq risk oladi, lekin odatda ovozi bo'lmaydi." },
    { q: "Ikkilamchi bozorda aksiya sotilganda pul kimga tushadi?", opts: ["Kompaniyaga","Aksiyani sotgan investorga","Birjaga"], a: 1, why: "Kompaniya pulni faqat aksiya chiqarganda (IPO / qo'shimcha emissiya) oladi." },
    { q: "Bugun aksiyaga egalik qayerda qayd etiladi?", opts: ["Qog'oz sertifikatda","Depozitariy reyestrida","Broker ilovasida"], a: 1, why: "Depozitariy — aksiyalar \"ledger\"i." },
  ],
  'm7-l4': [
    { q: "Naqdsiz pul aslida nima?", opts: ["Bank seyfidagi pul","Bank ledgeridagi yozuv — bankning mijozga majburiyati","Markaziy bank qog'ozi","Kriptovalyuta"], a: 1, why: "Bankning sizga qarzi: daftaridagi yozuv." },
    { q: "Ali (Bank A) → Vali (Bank B) karta o'tkazmasida \"ha/yo'q\" qarorini kim beradi?", opts: ["Protsessing","Bank A — emitent","Bank B","Ilova"], a: 1, why: "Debet qismida balansni Ali kartasini chiqargan bank tekshiradi." },
    { q: "Avtorizatsiyadan keyin Ali hisobida nima bo'ladi?", opts: ["Pul Bank B ga ketdi","Summa bloklandi (hold)","Hech narsa","Hisob yopildi"], a: 1, why: "Pul hali ketmadi, faqat band qilindi. Yakuniy yechim kliringda bo'ladi." },
    { q: "Banklararo haqiqiy pul qayerda ko'chadi?", opts: ["SWIFT da","Protsessingda","Markaziy bankdagi korrespondent hisoblarda","Mobil ilovada"], a: 2, why: "Har bir bankning Markaziy bankda hisobi bor, pul shu hisoblar orasida ko'chadi." },
    { q: "Interchange kimga to'lanadi?", opts: ["Do'konga","Emitentga","Ekvayerga","Xaridorga"], a: 1, why: "Do'kon to'lagan haqdan kartani chiqargan bankka tegadigan ulush." },
    { q: "Online do'kon buyurtmani qachon \"to'langan\" deb belgilaydi?", opts: ["Success sahifasi ochilganda","Imzolangan webhook tekshirilgandan keyin","Karta kiritilganda","Darhol"], a: 1, why: "Brauzerdagi sahifani soxtalashtirish oson, imzolangan xabarni esa yo'q." },
    { q: "SWIFT nima tashiydi?", opts: ["Pul","Xabarlar","Kartalar","Kriptovalyuta"], a: 1, why: "Pul vositachi bankdagi hisoblarda ko'chadi." },
    { q: "Nostro hisob — bu…", opts: ["Bankning chet el bankidagi o'z hisobi","Mijozning depoziti","Kredit turi","Soliq hisobi"], a: 0, why: "Nostro: «bizning sizdagi hisobimiz»." },
    { q: "Qaysi ma'lumotni saqlash taqiqlanadi?", opts: ["Karta egasining ismi","Maskalangan PAN","CVV","Tranzaksiya summasi"], a: 2, why: "PCI DSS CVV ni to'lovdan keyin saqlashni taqiqlaydi." },
    { q: "Pulni bazada qanday saqlash kerak?", opts: ["FLOAT","Eng kichik birlikda butun son yoki DECIMAL","String","JSON"], a: 1, why: "Float yaxlitlash xatosi beradi." },
    { q: "Takroriy POST so'rovdan qanday himoyalanamiz?", opts: ["Idempotency-Key","CAPTCHA","HTTPS","CORS"], a: 0, why: "Bir xil kalitli so'rov qayta kelsa, amal ikkinchi marta bajarilmaydi." },
    { q: "Protsessing timeout qaytardi. Transfer holati qanday bo'lishi kerak?", opts: ["FAILED","SUCCESS","UNKNOWN — status-so'rov / reconciliation bilan aniqlanadi","O'chiriladi"], a: 2, why: "Pul yechilgan ham, yechilmagan ham bo'lishi mumkin, avval aniqlash kerak." },
  ],
};
