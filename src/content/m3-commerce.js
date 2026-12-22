import { tiles, path, share, code, show, seq, time, book, phone, slip, C } from './cards.js';

export default {
  id: 'm3', title: "Do'kon va internet to'lovlari",
  lessons: [
    { id: 'm3-l1', title: "Do'konda to'lash", img: 'pos', cards: [
      show('pos', "Do'konda $100 to'lash", "Xaridor $100 to'laydi, do'kon $98 oladi."),
      share("$2 ning taqsimoti", "Do'kon to'laydigan 2% uch tomonga bo'linadi.", '$', [['Emitent (interchange)', 1.5, '#2f6fed'], ['Ekvayer', 0.4, '#1f9d6b'], ["To'lov tizimi", 0.1, '#8a5cd6']], { more: "Do'kon beradigan umumiy haq <b>MDR</b> deyiladi. MDR = interchange + to'lov tizimi haqi + ekvayer ulushi." }),
      path("Keshbekning yo'li", "Bankning sovg'asi emas: do'kon to'lagan foizdan qaytadi.", 'money', [['shop', "Do'kon", "2% to'laydi"], ['bank', 'Bankingiz', '1,5% oladi'], ['gift', 'Siz', 'bir qismi qaytadi']]),
      slip("Do'kon kodlari", "Terminal bank bilan shu so'zlarda gaplashadi.", 'TERMINAL CHEKI', [["Do'kon turi (MCC)", '5411', 'MCC', "Do'kon turi kodi: 5411 oziq-ovqat, 5812 restoran. Keshbek shunga qarab beriladi."], ['Terminal ID', '10024587', 'Terminal ID', 'Har bir terminalning raqami.'], ['Smena 0142', 'yopildi', 'Smena yopish', "Kunlik to'lovlar bankka bitta paket bo'lib ketadi."], ['Oldindan bloklash', "yo'q", 'Oldindan bloklash', 'Mehmonxona yoki mashina ijarasi: avval bloklaydi, keyin aniq summani yechadi.']]),
    ] },
    { id: 'm3-l2', title: "Internetda to'lash", img: 'laptop', cards: [
      show('ecom3ds', "Internetda kartani hech kim ko'rmaydi", 'Shuning uchun egasini uning banki kod bilan tekshiradi.'),
      seq("Do'kon serverining ishi", "Karta raqamini do'kon umuman ko'rmaydi.", [['shop', "Do'kon serveri"], ['server', 'Shlyuz'], ['person', 'Xaridor']], [[0, 1, "$40 lik to'lov oching"], [1, 0, "To'lov sahifasi manzili", 'resp'], [0, 2, "Shu sahifaga o'ting"], [2, 1, 'Karta va SMS-kod'], [1, 1, 'Tekshiradi'], [1, 0, "Webhook: to'landi"]], { dev: true, more: "Oxirgi xabar <b>webhook</b> deyiladi. Buyurtma faqat shu xabar kelgandan keyin <code>PAID</code> bo'ladi." }),
      phone("«To'landi» sahifasiga ishonmang", "Uni istalgan odam qo'lda ochishi mumkin.", [['Xaridor brauzeri', [['url', 'dokon.example/success?id=17'], ['ok', "To'landi, rahmat!"], ['note', "Manzil qo'lda yozilsa ham shu sahifa ochiladi."]], "Ekranda ko'ringani"], ["Do'kon serveri", [['row', 'Buyurtma', '17'], ['row', 'Webhook', 'kelmagan'], ['no', "To'lanmagan"], ['note', 'Tovarni bermang.']], 'Haqiqiy holat']], { dev: true, more: "Buyurtma holatini faqat serverdan serverga kelgan, <b>imzosi tekshirilgan</b> webhook yoki shlyuzga berilgan status so'rovi bilan o'zgartiring." }),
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
      time('Vaqtga qarab tanlanadi', "Vaqt o'tgani sari qaytarish qiyinlashadi.", [[0, 'Shu kuni', 'Bekor qilish: pul yechilmaydi', 'ok'], [45, 'Bir necha kun', "Qaytarish: do'kon rozi"], [100, 'Haftalar', "Nizo: do'kon rad etdi", 'no']], [[0, 22, 'bekor', C.green], [22, 70, 'qaytarish', C.gold], [70, 100, 'nizo', C.red]]),
      book("Daftarda hech narsa o'chirilmaydi", "Qaytarish bu yangi teskari yozuv. Eski to'lov tarixda qoladi.", ['Yozuv', 'Summa', "Do'kon hisobi"], [[["1-dekabr: to'landi", '+$40', '$40']], [['4-dekabr: qaytarildi', '−$40', '$0']], [['Ikkala yozuv ham qoladi', '', '$0'], 'sum']], { dev: true, more: "Kod doim tekshirsin: qaytarilgan summalar yig'indisi asl to'lovdan oshmasin." }),
    ] },
  ],
};
