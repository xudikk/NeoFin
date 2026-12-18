// Missiyalar: har biri scenarios.js dagi ssenariyga tayanadi. Ssenariy qadamlari = kuryer topshiriqlari:
//   from -> to qadami: paketni "from" binosidan olib, "to" binosiga yetkazish
//   info qadami (to yo'q): binoga kirib, u yerdagi jarayonni ko'rish
// quizEvery: har nechanchi yetkazishda "paketni qayerga olib borasiz?" savoli so'raladi (0 — so'ralmaydi)
// fraud: shaharda nechta firibgar yuradi
export const MISSIONS = [
  {
    id: 'g1', scenario: 'same-bank', title: 'Birinchi ish kuni', icon: '🏦', lesson: 'm1-l3',
    brief: 'Siz — <b>NeoFin kuryeri</b>siz. Har bir to\'lov — bu binolar orasida yuradigan xabar. Siz uni qo\'lda olib yurasiz va shunda nima bo\'layotganini ko\'rasiz.<br><br>Birinchi topshiriq oson: Ali va Vali <b>bitta bankda</b>. Alining so\'rovini bankka olib boring.',
    quizEvery: 0, fraud: 0, timeLimit: 0,
  },
  {
    id: 'g2', scenario: 'p2p', title: 'Kartadan kartaga', icon: '🔀', lesson: 'm2-l3',
    brief: 'Ali (Bank A) Valiga (Bank B) <b>150 000 so\'m</b> yuboradi. Ilova serveri, milliy protsessing markazi, ikkala bank va oxirida Markaziy bank orqali butun yo\'lni o\'zingiz bosib o\'tasiz.<br><br>⚠️ Shaharda <b>firibgarlar</b> yuribdi: "bank xodimi" deb paketni yoki kodni so\'rashadi.',
    quizEvery: 2, fraud: 2, timeLimit: 40,
  },
  {
    id: 'g3', scenario: 'p2p-declined', title: 'Mablag\' yetarli emas', icon: '⛔', lesson: 'm2-l3',
    brief: 'Bu safar Ali kartasida atigi 100 000 so\'m bor. To\'lov <b>qayerda</b> rad etilishini toping va rad javobini Aliga yetkazing.',
    quizEvery: 2, fraud: 1, timeLimit: 40,
  },
  {
    id: 'g4', scenario: 'pos', title: 'Do\'kondagi xarid', icon: '🏪', lesson: 'm3-l1',
    brief: 'Xaridor do\'konda <b>$100</b> ni xalqaro karta bilan to\'laydi. Avtorizatsiyani, kun oxirida kliringni va do\'kon pulini olishini (komissiyalar bilan) siz yetkazasiz.',
    quizEvery: 2, fraud: 1, timeLimit: 40,
  },
  {
    id: 'g5', scenario: 'ecom3ds', title: 'Internet-do\'kon va 3-D Secure', icon: '🌐', lesson: 'm3-l2',
    brief: 'Online xarid: do\'kon karta raqamini ko\'rmaydi, emitent esa xaridordan SMS-kod so\'raydi. Fishing firibgarlaridan ehtiyot bo\'ling!',
    quizEvery: 2, fraud: 3, timeLimit: 40,
  },
  {
    id: 'g6', scenario: 'atm', title: 'Bankomat va PIN seyfi', icon: '🏧', lesson: 'm5-l1',
    brief: 'Vali boshqa bankning bankomatidan naqd yechadi. Shifrlangan PIN-blokni <b>HSM seyflari</b> orqali olib o\'ting. PIN hech qachon ochiq ko\'rinmaydi!',
    quizEvery: 2, fraud: 1, timeLimit: 40,
  },
  {
    id: 'g7', scenario: 'swift', title: 'Xalqaro o\'tkazma', icon: '🛰', lesson: 'm4-l2',
    brief: 'Toshkentdan Berlinga <b>€10 000</b>. Diqqat: SWIFT orqali faqat <b>xabar</b> yuradi — pul esa korrespondent bank daftarida "ko\'chadi".',
    quizEvery: 2, fraud: 1, timeLimit: 45,
  },
  {
    id: 'g8', scenario: 'backend', title: 'Backend ichida', icon: '⚙️', lesson: 'm6-l4',
    brief: 'Endi siz servislar orasida yurasiz: API Gateway, Transfer servisi, Redis, PostgreSQL, Kafka. Bitta <code>POST /v1/transfers</code> qanday qayta ishlanishini qadamma-qadam bajaring.',
    quizEvery: 2, fraud: 0, timeLimit: 35,
  },
  {
    id: 'g9', scenario: 'backend-retry', title: 'Takroriy so\'rov', icon: '🔁', lesson: 'm6-l2',
    brief: 'Javob yo\'lda yo\'qoldi va ilova so\'rovni qayta yubordi. <b>Idempotency-Key</b> pulni ikki marta yechilishdan qanday saqlashini ko\'ring.',
    quizEvery: 2, fraud: 0, timeLimit: 35,
  },
];

export const missionById = (id) => MISSIONS.find((m) => m.id === id);

export const PHISHING = [
  { say: 'Assalomu alaykum! Men bank xavfsizlik xizmatidanman. Kartangiz bloklanyapti — SMS-kodni ayting, tekshiramiz.', ok: 'Rad etaman: bank hech qachon kod so\'ramaydi', bad: 'Kodni aytaman', why: 'Hech bir bank xodimi SMS-kod yoki PIN so\'ramaydi. Kodni bilgan odam pulingizni o\'z kartasiga o\'tkazadi.' },
  { say: 'Paketni menga bering, men tezroq yetkazaman. Men ham protsessingdanman!', ok: 'Yo\'q, xabar faqat rasmiy kanal orqali boradi', bad: 'Mayli, oling', why: 'Xabarlar faqat himoyalangan (TLS, mTLS) kanallar orqali, tasdiqlangan tomonlarga yuboriladi. "Man-in-the-middle" hujumida begona xabarni ushlab, o\'zgartiradi.' },
  { say: 'Tabriklaymiz! Siz 5 000 000 so\'m yutdingiz. Yutuqni olish uchun karta raqami, muddati va CVV ni yozing.', ok: 'Bu fishing — yozmayman', bad: 'Yozaman', why: 'Karta raqami + muddat + CVV bilan internetda to\'lov qilish mumkin. "Yutuq", "kompensatsiya", "bloklandi" — fishingning klassik iboralari.' },
  { say: 'Men xatolik bilan kartangizga pul o\'tkazib yubordim, iltimos, mana bu havola orqali qaytarib bering…', ok: 'Bankimga murojaat qilaman, havolaga kirmayman', bad: 'Havolaga kirib qaytaraman', why: 'Bu "xato o\'tkazma" firibgarligi. Shubhali holatda faqat o\'z bankingizning rasmiy ilovasi yoki raqami orqali tekshiring.' },
];
