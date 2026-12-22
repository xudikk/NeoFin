import { big, tiles, path, share, show, code } from './cards.js';

export default {
  id: 'm3', title: "Do'kon va internet to'lovlari",
  lessons: [
    { id: 'm3-l1', title: "Do'konda to'lash", img: 'pos', cards: [
      show('pos', "Do'konda $100 to'lash", "Xaridor $100 to'laydi, do'kon $98 oladi."),
      share("$2 kimga ketadi?", "Do'kon to'laydigan 2% uch tomonga bo'linadi.", '$', [['Emitent (interchange)', 1.5, '#2f6fed'], ['Ekvayer', 0.4, '#1f9d6b'], ["To'lov tizimi", 0.1, '#8a5cd6']], { more: "Do'kon beradigan umumiy haq <b>MDR</b> deyiladi. MDR = interchange + to'lov tizimi haqi + ekvayer ulushi." }),
      path('Keshbek qayerdan keladi?', "Bankning sovg'asi emas: do'kon to'lagan foizdan qaytadi.", 'money', [['shop', "Do'kon", "2% to'laydi"], ['bank', 'Bankingiz', '1,5% oladi'], ['gift', 'Siz', 'bir qismi qaytadi']]),
      tiles("Do'kon kodlari", "Terminal bank bilan shu so'zlarda gaplashadi.", [['shop', 'MCC', "Do'kon turi kodi: 5411 oziq-ovqat, 5812 restoran. Keshbek shunga qarab beriladi."], ['pos', 'Terminal ID', 'Har bir terminalning raqami.'], ['calendar', 'Smena yopish', "Kunlik to'lovlar bankka bitta paket bo'lib ketadi."], ['lock', 'Oldindan bloklash', 'Mehmonxona yoki mashina ijarasi: avval bloklaydi, keyin aniq summani yechadi.']]),
    ] },
    { id: 'm3-l2', title: "Internetda to'lash", img: 'laptop', cards: [
      show('ecom3ds', "Internetda kartani hech kim ko'rmaydi", 'Shuning uchun egasini uning banki kod bilan tekshiradi.'),
      path("Do'kon serveri nima qiladi?", "Karta raqamini do'kon umuman ko'rmaydi.", 'msg', [['shop', "Do'kon serveri", "to'lov yaratadi"], ['laptop', "To'lov sahifasi", 'xaridor kartani yozadi'], ['server', 'Shlyuz', 'tekshiradi'], ['shop', "Do'kon serveri", '«to\'landi» xabarini oladi']], { dev: true, more: "Oxirgi xabar <b>webhook</b> deyiladi. Buyurtma faqat shu xabar kelgandan keyin <code>PAID</code> bo'ladi." }),
      big('warning', "«To'landi» sahifasiga ishonmang", "Uni istalgan odam qo'lda ochishi mumkin.", { dev: true, more: "Buyurtma holatini faqat serverdan serverga kelgan, <b>imzosi tekshirilgan</b> webhook yoki shlyuzga berilgan status so'rovi bilan o'zgartiring." }),
      code('Webhook qabul qilish', "Uchta himoya: imzo, takrorni tekshirish, bitta tranzaksiya.", `app.post('/webhooks/psp', express.raw({ type: '*/*' }), async (req, res) => {
  const expected = hmacSHA256(process.env.PSP_SECRET, req.body);
  if (!timingSafeEqual(expected, req.header('X-Signature'))) {
    return res.sendStatus(401);
  }

  const event = JSON.parse(req.body);
  const already = await db.webhookEvents.findUnique({ where: { id: event.id } });
  if (already) return res.sendStatus(200);

  await db.$transaction([
    db.webhookEvents.create({ data: { id: event.id } }),
    db.orders.update({ where: { id: event.order_id }, data: { status: 'PAID' } }),
  ]);
  res.sendStatus(200);
});`, [[2, 5, "Imzoni tekshiramiz. Aks holda har kim «to'landi» deb yozib yuborishi mumkin."], [7, 9, "Shlyuz bitta xabarni bir necha marta yuborishi mumkin. Avval ko'rganmiz, demak o'tkazib yuboramiz."], [11, 14, "Xabar va buyurtma holati birga saqlanadi: yo ikkalasi, yo hech biri."], [15, 15, "Tez javob beramiz. Og'ir ishlar navbatga beriladi."]]),
    ] },
    { id: 'm3-l3', title: 'Pulni qaytarish', img: 'swap', cards: [
      tiles('Qaytarishning 4 yo\'li', "Farqi: qachon va kim so'raydi.", [['no', 'Bekor qilish', "Shu kuni, kliringdan oldin. Pul umuman yechilmagandek bo'ladi. (Void)"], ['clock', 'Teskari xabar', "Texnik xato bo'lsa, tizim o'zi yuboradi va blok ochiladi. (Reversal)"], ['box', 'Qaytarish', "Do'kon rozi: tovar qaytdi, pul bir necha kunda tushadi. (Refund)"], ['scales', 'Nizo', "Do'kon rozi emas: bankingizga shikoyat qilasiz. Haftalar ketadi. (Chargeback)"]]),
      path('Qaysi biri qachon?', "Vaqt o'tgani sari qaytarish qiyinlashadi.", null, [['no', 'Shu kuni', 'bekor qilish'], ['box', 'Bir necha kun', 'qaytarish'], ['scales', "Do'kon rad etsa", 'nizo']]),
      big('ledger', "Daftarda hech narsa o'chirilmaydi", "Qaytarish bu yangi teskari yozuv. Eski to'lov tarixda qoladi.", { dev: true, more: "Kod doim tekshirsin: qaytarilgan summalar yig'indisi asl to'lovdan oshmasin." }),
    ] },
  ],
};
