// Payme: rasmiy hujjatdan (developer.help.paycom.uz, 2026-12). Click: docs.click.uz avtomatik o'qishni rad etdi, qidiruvdagi parchalar va ochiq PHP kutubxona bilan tekshirilgan.
import { code, lab, seq, graph, phone, slip, term, fix, ruler, panes, check, meter } from './cards.js';
import { instant, uzqr, wallet } from './m9-fast.js';

export default {
  id: 'm9', title: "O'tkazma va integratsiya",
  lessons: [
    { id: 'm9-l1', title: "O'tkazma: narx, limit, chek", img: 'swap', cards: [
      seq('Avval narx, keyin ijro', "Mijoz qancha yechilishini oldin ko'radi, keyin tasdiqlaydi.", [['phone', 'Ilova'], ['server', 'Server']], [[0, 1, "Quote: 100 000 so'm yubormoqchi"], [1, 0, '71-quote: komissiya 500, jami 100 500', 'resp'], [0, 0, 'Mijoz tasdiqladi'], [0, 1, 'Execute: 71-quote'], [1, 1, 'Muddatini tekshiradi, pul yuradi'], [1, 0, 'Bajarildi', 'resp']], { dev: true, more: "<b>Quote</b> narx taklifi: summa, komissiya, oluvchining ismi va amal qilish muddati. Execute faqat quote raqamini oladi, summani qayta so'ramaydi. Shunda ko'rsatilgan va yechilgan pul bir xil bo'ladi." }),
      phone("Oluvchi ismini ko'rsating", "«VALI A***» yozuvi noto'g'ri raqamga yuborishning oldini oladi.", [["O'tkazma", [['field', 'Karta raqami', '8600 1200 0000 3456'], ['field', 'Summa', "100 000 so'm"], ['btn', 'Davom etish']], 'Raqamda xato sezilmaydi'], ['Tasdiqlash', [['big', 'VALI A***', 'Bank B'], ['row', 'Summa', '100 000'], ['row', 'Komissiya', '500'], ['row', 'Jami', '100 500'], ['btn', 'Tasdiqlash']], 'Ism darhol bildiradi']], { dev: true, more: "Ismni to'liq bermang: aks holda karta raqamlarini terib, odamlar ismini yig'ib olish mumkin. So'rovlar sonini ham cheklang." }),
      meter('Limitlar', 'Bir nechta chegara birga tekshiriladi.', [['Bir martalik', 40, "summa eng kattasidan kam", "Bitta o'tkazmaning eng kichik va eng katta summasi."], ['Kunlik va oylik', 70, "bugungi jami", "Kun Toshkent vaqti bilan boshlanadi. Server UTC da bo'lsa, kun 05:00 da almashib qoladi."], ['Mijoz darajasi', 30, "tanilgan mijozda kengroq", "To'liq tanilgan mijozning chegarasi kattaroq."], ['Kutilayotganlar', 85, 'tugamaganlar ham kiradi', "Hali tugamagan o'tkazmalar ham limitga kiradi. Aks holda birdan o'nta yuborib, chegaradan o'tib ketadi."]], { dev: true }),
      code('Kunlik limitni tekshirish', "Avval hisob qulflanadi, keyin bugungi summa qo'shiladi.", `SELECT id FROM accounts WHERE id = :id FOR UPDATE;

SELECT COALESCE(SUM(amount), 0) AS used
  FROM transfers
 WHERE account_id = :id
   AND status IN ('PENDING', 'UNKNOWN', 'SUCCESS')
   AND created_at >= date_trunc('day',
         now() AT TIME ZONE 'Asia/Tashkent')
         AT TIME ZONE 'Asia/Tashkent';`, [[1, 1, "Qulf shart: aks holda ikki so'rov bir xil summani ko'rib, birga o'tib ketadi."], [3, 6, "Rad etilganlar kirmaydi. Natijasi noma'lumlari esa kiradi, chunki pul ketgan bo'lishi mumkin."], [7, 9, "Toshkentdagi bugungi kun boshlanishi. Keyin kodda: used + yangi summa limitdan oshmasin."]]),
      slip("Chekda nima bo'ladi", "Chek yozib qo'yilgan ma'lumotdan yasaladi, qayta hisoblanmaydi.", "O'TKAZMA CHEKI", [["O'tkazma", '100 000'], ['Komissiya', '500'], ['Jami', "100 500 so'm", 'Summalar', "O'tkazma, komissiya va jami alohida."], ['22.12.2026 14:05', '#71-4402', 'Vaqt va raqam', "Toshkent vaqti va o'tkazma raqami. Yordam xizmati shu raqam bilan topadi."], ['Karta', '8600 •••• •••• 3456', 'Yashirilgan karta', "8600 •••• •••• 3456. Kartaning to'liq raqami chekka chiqmaydi."], ['Holati', 'Bajarildi', 'Holati', "Kutilayotgan o'tkazmaga «bajarildi» deb yozmang."]], { dev: true }),
    ] },
    { id: 'm9-l2', title: 'Qaytarib olish va saga', img: 'letter', cards: [
      graph("Boshqa bankdan pulni so'rash", "Pul ketib bo'lgan. Uni tortib olib bo'lmaydi, faqat so'rash mumkin.", [['a', 0, 1, 'Ali', 'adashib yubordi', '', null, 'person'], ['ab', 0, 0, 'Ali banki', '', '', null, 'bank'], ['vb', 1, 0, 'Vali banki', '', '', null, 'bank'], ['v', 1, 1, 'Vali', "rozi bo'lishi kerak", '', null, 'user']], [['a', 'ab', 'ariza'], ['ab', 'vb', "so'rov"], ['vb', 'ab', 'javob'], ['vb', 'v', 'rozilik']], { more: "Bu <b>recall</b> deyiladi. Kafolat yo'q: pul sarflangan bo'lishi yoki oluvchi rozi bo'lmasligi mumkin. Qoida va muddatlar tizimga qarab farq qiladi." }),
      seq('ISO 20022 xabarlari', 'Banklar bir-biriga shu nomli xabarlarni yuboradi.', [['bank', 'Ali banki'], ['bank', 'Vali banki']], [[0, 1, "pacs.008: o'tkazma", 'msg', "Mijoz to'lovi: asl pul shu xabar bilan ketgan."], [0, 1, "camt.056: qaytarish so'rovi", 'msg', "Yuborgan bank: «shu to'lovni bekor qiling, iltimos»."], [1, 0, 'pacs.004: ha, qaytardik', 'msg', 'Oluvchi bank pulni qaytaradi. Bu yangi pul harakati.'], [1, 0, "camt.029: yo'q", 'rej', 'Oluvchi bank rad etadi va sababini yozadi.']], { dev: true }),
      code('Qisman qaytarish', "Qaytarilgan summalar jami asl to'lovdan oshmasin.", `SELECT amount, refunded FROM payments
 WHERE id = :id FOR UPDATE;

UPDATE payments
   SET refunded = refunded + :sum
 WHERE id = :id
   AND status = 'SUCCESS'
   AND refunded + :sum <= amount;

INSERT INTO refunds (payment_id, amount, reference)
VALUES (:id, :sum, :key);`, [[1, 2, "To'lovni qulflaymiz: ikki operator birga qaytarishi mumkin."], [4, 8, "100 000 dan 60 000 qaytgan bo'lsa, yana faqat 40 000 qaytadi. 0 qator o'zgarsa, rad etamiz."], [10, 11, "Har qaytarish alohida yozuv. reference takrorlanmas, shunda tugma ikki marta bosilsa ham bitta qaytarish bo'ladi."]]),
      graph('Saga: orqaga qadamlar', 'Uchinchi qadam yiqildi. Bajarilganlari teskari tartibda bekor qilinadi.', [['a', 0, 0, '1. Pul band', 'bajarildi', 'ok'], ['b', 1, 0, '2. Chipta band', 'bajarildi', 'ok'], ['c', 2, 0, "3. Sug'urta", 'xato', 'no'], ['d', 1, 1, 'Chipta bekor', '2 ni qaytarish', 'wait'], ['e', 0, 1, "Pul bo'shaydi", '1 ni qaytarish', 'wait']], [['a', 'b'], ['b', 'c'], ['c', 'd', '', 'no'], ['d', 'e', '', 'no']], { dev: true, more: "Orqaga qadam <b>kompensatsiya</b> deyiladi. U ham yiqilishi mumkin, shuning uchun u takrorga chidamli bo'lsin va oxirigacha qayta urinilsin. Qaytarib bo'lmaydigan ishni, masalan SMS yuborishni, eng oxiriga qo'ying." }),
    ] },
    instant,
    uzqr,
    { id: 'm9-l3', title: 'ISO 8583: karta tili', img: 'pos', cards: [
      ruler('Xabarning tuzilishi', 'Terminal va banklar JSON emas, shunday ixcham xabar yuboradi.', [['0100', 'Xabar turi', 'MTI: bu xabar nima haqida ekanini aytadi.'], ['7020…8000', "Maydonlar ro'yxati", "Bitmap: qaysi maydonlar borligini ko'rsatadigan belgilar."], ['8600… 000000 …', 'Maydonlar', 'Qiymatlar raqam tartibida ketma-ket keladi: karta, amal turi, summa va hokazo.']], { dev: true }),
      seq("Xabar turi to'rt raqamda", "Uchinchi raqam 0 bo'lsa so'rov, 1 bo'lsa javob.", [['pos', 'Terminal'], ['bank', 'Bank']], [[0, 1, '0100: ruxsat bering', 'msg', "Ruxsat so'rash va javobi. Pul band qilinadi."], [1, 0, '0110', 'resp'], [0, 1, '0200: ruxsat va yechish', 'msg', 'Moliyaviy amal: ruxsat va yechish birga. Masalan, bankomat.'], [1, 0, '0210', 'resp'], [0, 1, '0400: bekor qiling', 'msg', 'Bekor qilish (reversal). Javob kelmaganda yuboriladi.'], [1, 0, '0410', 'resp'], [0, 1, '0800: aloqa bormi', 'msg', "Aloqani tekshirish: «eshityapsanmi» degan xabar, pulga aloqasi yo'q."], [1, 0, '0810', 'resp']], { dev: true }),
      lab('bitmap', 'Bitmap yasab ko\'ring', "Maydonlarni belgilang va o'n oltilik yozuv qanday o'zgarishini kuzating.", { dev: true }),
      term('Eng kerakli maydonlar', 'Loglarda aynan shularni qidirasiz.', [['4', 'Summa: 000015000000', '', 'Summa', "12 xonali, mayda birlikda. 150 000 so'm: 000015000000."], ['11', 'STAN: 004521', '', 'STAN', "Xabarning tartib raqami. So'rov va javobni bir-biriga bog'laydi."], ['37', 'RRN: 612345004521', '', 'RRN', 'Amalning 12 belgili raqami. Nizo va solishtirishda shu bilan topiladi.'], ['39', 'Javob kodi: 00', '', 'Javob kodi', '00 ruxsat, 51 pul yetmaydi, 91 bank javob bermayapti.'], ['49', 'Valyuta: 860', '', 'Valyuta', "Raqamli kod: 860 so'm, 840 dollar."], ['52', 'PIN blok: ••••••••', '', 'PIN blok', 'Shifrlangan PIN. Logga hech qachon yozilmaydi.']], { dev: true }),
      seq('Javob kelmasa, 0400 yuboriladi', "Bank pulni band qilgan bo'lishi mumkin, shuning uchun bekor qilamiz.", [['pos', 'Terminal'], ['bank', 'Bank']], [[0, 1, '0100: ruxsat bering'], [1, 1, 'Pulni band qildi'], [1, 0, "0110 yo'qoldi", 'no'], [0, 1, '0400: bekor qiling'], [0, 0, "Javob yo'q, yana yuboradi"], [0, 1, '0400: bekor qiling'], [1, 0, "0410: pul bo'shadi", 'resp']], { dev: true, more: "0400 ham yetib bormasligi mumkin. Uni navbatga qo'yib, javob kelguncha qayta yuborasiz. Asl amalni topish uchun ichida eski xabarning STAN, vaqt va boshqa belgilari bo'ladi (90-maydon). Maydonlar tarkibi har bir tizimda biroz farq qiladi." }),
    ] },
    { id: 'm9-l4', title: 'Payme ulash', img: 'phone', cards: [
      graph('Kim kimga murojaat qiladi', 'Merchant API da Payme sizning serveringizni chaqiradi.', [['m', 0, 0, 'Mijoz', '', '', null, 'person'], ['p', 1, 0, 'Payme', 'kartadan yechadi', '', null, 'phone'], ['s', 1, 1, 'Sizning server', 'buyurtmani tekshiradi', '', null, 'server']], [['m', 'p', "to'laydi"], ['p', 's', "so'rov"], ['s', 'p', 'javob']], { dev: true, more: "So'rovlar bitta manzilga POST bilan, <b>JSON-RPC 2.0</b> ko'rinishida keladi. Javob xato bo'lsa ham HTTP holati 200 bo'ladi, xato JSON ichida yoziladi. Payme o'zini Basic Auth bilan tanitadi: login va kalitni har so'rovda tekshiring." }),
      seq("To'lovning uch chaqiruvi", 'Ruxsat, yaratish, yakunlash. Pul ikkinchi va uchinchi qadam orasida yechiladi.', [['phone', 'Payme'], ['server', 'Serveringiz'], ['card', 'Mijoz kartasi']], [[0, 1, 'CheckPerform'], [1, 0, "To'lash mumkin", 'resp'], [0, 1, 'Create'], [1, 0, 'Holat 1: band', 'resp'], [2, 0, 'Pul yechiladi', 'money'], [0, 1, 'Perform'], [1, 0, 'Holat 2: bajarildi', 'resp']], { dev: true, more: "To'liq nomlari: CheckPerformTransaction, CreateTransaction, PerformTransaction. Yana uchtasi bor: CancelTransaction bekor qiladi, CheckTransaction holatni so'raydi, GetStatement davr bo'yicha ro'yxat oladi." }),
      graph('Tranzaksiya holatlari', 'Manfiy son bekor qilinganini bildiradi.', [['a', 0, 0, '1: Yaratildi', '', 'wait', "Buyurtma band, to'lov kutilyapti."], ['b', 1, 0, '2: Bajarildi', '', 'ok', 'Pul yechildi, buyurtmani bering.'], ['c', 0, 1, '−1: Bekor qilindi', '', 'no', "Yakunlanmasdan bekor bo'ldi."], ['d', 1, 1, '−2: Qaytarildi', '', 'no', 'Yakunlangandan keyin bekor qilindi, pul mijozga qaytadi.']], [['a', 'b', 'Perform'], ['a', 'c', 'Cancel', 'no'], ['b', 'd', 'Cancel', 'no']], { dev: true, more: "Holati 1 bo'lgan tranzaksiya <b>12 soatda</b> yakunlanmasa, uni −1 ga o'tkazasiz, sababi 4 (vaqt tugadi)." }),
      code('CreateTransaction', "Payme javobni olmasa, shu so'rovni aynan qayta yuboradi.", `async def create_transaction(p):
    order = await orders.lock(p["account"].get("order_id"))
    if order is None:
        raise RpcError(-31050, "Buyurtma topilmadi")
    if p["amount"] != order.total_tiyin:
        raise RpcError(-31001, "Summa noto'g'ri")

    tx = await payments.by_payme_id(p["id"])
    if tx is None:
        if await payments.has_active(order.id):
            raise RpcError(-31051, "Buyurtma band")
        tx = await payments.insert(p["id"], order.id, p["time"], state=1)
    if tx.state != 1:
        raise RpcError(-31008, "Amalni bajarib bo'lmaydi")

    return {"create_time": tx.created_ms, "transaction": str(tx.id), "state": 1}`, [[2, 6, "account ichida nima bo'lishini siz tanlaysiz, bu yerda order_id. Summa tiyinda keladi va buyurtma bilan solishtiriladi."], [8, 12, "Shu id avval kelgan bo'lsa, yangisini yaratmaymiz. Boshqa id bilan ikkinchi to'lov boshlansa, rad etamiz."], [13, 14, "Bekor qilingan yoki yakunlangan tranzaksiyani qayta yaratib bo'lmaydi."], [16, 16, "Takroriy so'rovga ham aynan birinchi javob qaytadi: vaqti ham o'sha."]], { more: "−31050 dan −31099 gacha kodlar account xatolari uchun ajratilgan. Ularda foydalanuvchiga ko'rsatiladigan xabar bo'lishi kerak. Misol soddalashtirilgan: 12 soatlik muddat tekshiruvi alohida." }),
      fix('Topshirishdan oldin tekshiring', "Test muhitida shu holatlarni birma-bir o'tkazing.", ['Sinov', 'Kutilgan natija'], [['key', "Noto'g'ri kalit", 'Hech narsa bajarilmaydi', 'Basic Auth xato: hech narsa bajarilmaydi, xato qaytadi.'], ['coins', "Noto'g'ri summa", 'Xato −31001', '−31001 qaytadi. Narxni mijoz emas, server biladi.'], ['swap', 'Takroriy Perform', "Javob o'sha, buyurtma bitta", "Buyurtma ikki marta berilmaydi, javob o'sha."], ['no', 'Berilgan tovarni bekor qilish', 'Xato −31007', "Tovar berilgan va qaytarib bo'lmasa, −31007 qaytadi."]], { dev: true }),
    ] },
    { id: 'm9-l5', title: 'Click ulash', img: 'laptop', cards: [
      seq('Ikki bosqich: Prepare va Complete', "Avval «tayyormisiz», keyin «to'landi».", [['laptop', 'Click'], ['server', 'Serveringiz']], [[0, 1, 'Prepare: action = 0'], [1, 1, 'Buyurtma va summani tekshiradi'], [1, 0, 'merchant_prepare_id = 17', 'resp'], [0, 0, 'Mijozdan pul yechadi'], [0, 1, 'Complete: action = 1'], [1, 0, "error = 0: qabul qilindi", 'resp']], { dev: true, more: "Prepare da buyurtma va summani tekshirib, o'z raqamingizni (<b>merchant_prepare_id</b>) qaytarasiz. Complete shu raqam bilan keladi va buyurtma to'langan deb belgilanadi." }),
      code('Imzoni tekshirish', "So'rov haqiqatan Clickdan kelganini sign_string isbotlaydi.", `def click_sign(p: dict, secret: str) -> str:
    parts = [p["click_trans_id"], p["service_id"],
             secret, p["merchant_trans_id"]]
    if p["action"] == "1":
        parts.append(p["merchant_prepare_id"])
    parts += [p["amount"], p["action"], p["sign_time"]]
    return md5("".join(parts).encode()).hexdigest()

if not hmac.compare_digest(click_sign(p, SECRET), p["sign_string"]):
    return {"error": -1, "error_note": "SIGN CHECK FAILED!"}`, [[2, 3, "Tartibni o'zgartirmang. secret faqat sizda va Clickda bor, so'rovning o'zida kelmaydi."], [4, 5, "Complete da imzoga merchant_prepare_id ham qo'shiladi."], [6, 7, "amount ni qanday kelgan bo'lsa, shunday matn holida oling. Songa aylantirsangiz, 1000.00 o'zgarib, imzo mos kelmaydi."], [9, 10, "Mos kelmasa, −1 qaytaramiz va buyurtmaga tegmaymiz."]]),
      term('Javobdagi xato kodlari', '0 yaxshi, qolgani manfiy.', [['0', 'Yaxshi', 'ok', 'Yaxshi', 'Hammasi joyida.'], ['-1', 'Imzo xato', 'no', 'Imzo xato', "So'rov soxta yoki kalit noto'g'ri."], ['-2', 'Summa xato', 'no', 'Summa xato', 'Buyurtma summasi bilan mos emas.'], ['-4', "To'langan", 'no', "To'langan", "Bu buyurtma avval to'langan."], ['-9', 'Bekor', 'no', 'Bekor', 'Tranzaksiya avval bekor qilingan.']], { dev: true, more: "Complete so'rovida Clickning o'zi ham <b>error</b> maydonini yuboradi. U manfiy bo'lsa, pul yechilmagan: buyurtmani to'langan qilmang, bekor qiling." }),
      panes('Payme va Click farqi', "G'oya bir xil, tafsiloti boshqa.", [['Payme', 'POST /payme\nAuthorization: Basic …\n\n{ "method":\n    "CheckPerformTransaction",\n  "params":\n    { "amount": 4500000 } }', 'JSON-RPC, bitta manzil. Summa tiyinda'], ['Click', 'POST /click/prepare\n\naction=0\namount=45000.00\nsign_string=9b1c…', "Prepare va Complete, MD5 imzo. Summa so'mda"]], { dev: true, more: "Ichkarida ikkalasini bitta <b>payments</b> jadvaliga keltiring: provayder nomi, uning raqami, summa tiyinda va holat. Shunda uchinchi tizimni qo'shish oson bo'ladi. Ulashdan oldin rasmiy hujjatning yangi nusxasini o'qing." }),
    ] },
    { id: 'm9-l6', title: 'Fiskal chek', img: 'doc', cards: [
      seq("Chekning yo'li", "To'lov cheki bilan fiskal chek boshqa-boshqa hujjat.", [['server', 'Serveringiz'], ['safe', 'Fiskal modul'], ['central', 'Soliq tizimi'], ['phone', 'Xaridor']], [[0, 0, "To'lov o'tdi"], [0, 1, 'Buyurtma'], [1, 1, 'Imzolaydi'], [1, 2, "Ro'yxatga"], [1, 0, 'Fiskal belgi', 'resp'], [0, 3, 'QR kodli chek']], { more: "To'lov cheki pul yechilganini aytadi. Fiskal chek esa savdo soliq tizimida qayd etilganini isbotlaydi. Xaridor uni QR kod orqali tekshiradi." }),
      slip('Chekdagi bitta tovar', 'Tovar nomi yetmaydi: davlat katalogidagi kodi ham kerak.', 'FISKAL CHEK', [['Yashil choy, 100 g', ''], ['MXIK', 'katalogdagi kod', 'Tovar kodi', 'Tovar yoki xizmatning yagona katalogdagi kodi. tasnif.soliq.uz dan topiladi.'], ["O'ram", 'dona', "O'lchov kodi", 'Dona, quti yoki kilogramm: qanday birlikda sotilgani.'], ['2 × 45 000', '90 000', 'Soni va narxi', "Narx bir dona uchun. Tiyinda yoki so'mda ekanini hujjatdan tekshiring."], ['QQS', 'tovar stavkasi', 'Soliq foizi', 'Tovarga tegishli stavka. Kodga qattiq yozmang, tovar bilan birga saqlang.']], { dev: true }),
      code('Fiskal natijani saqlash', "Payme chek ro'yxatdan o'tgach, SetFiscalData bilan ma'lumotini yuboradi.", `{ "method": "SetFiscalData",
  "params": {
    "id": "61396aaed8b87a4c215ae556",
    "type": "PERFORM",
    "fiscal_data": {
      "receipt_id": 121,
      "status_code": 0,
      "terminal_id": "EP000000000025",
      "fiscal_sign": "800031554082",
      "qr_code_url": "https://…",
      "date": "20220706221021"
    } } }`, [[3, 4, "id qaysi to'lov ekanini aytadi. type: PERFORM to'lov cheki, CANCEL qaytarish cheki."], [6, 7, "Chek raqami va holati. status_code 0 bo'lmasa, chek ro'yxatdan o'tmagan."], [8, 9, "Virtual fiskal modul raqami va fiskal belgi. Tekshiruvda shular so'raladi."], [10, 11, "Xaridorga shu havolani QR kod qilib ko'rsatasiz."]]),
      fix('Dasturchi uchun qoidalar', "Fiskal chek to'lovni to'xtatib qo'ymasin, lekin unutilmasin ham.", ['Holat', 'Qoida'], [['queue', 'Fiskal tizim jim', 'Navbat va qayta yuborish', "Fiskal tizim javob bermasa, to'lov bekor bo'lmaydi. Chekni navbatga qo'yib, qayta yuborasiz."], ['swap', "Pul qaytarildi", 'Ikkinchi chek', "Birinchi chek o'chirilmaydi. Qaytarish uchun alohida chek chiqadi, ikkalasi ham saqlanadi."], ['scales', 'Chek chiqmay qoldi', 'Har kuni solishtirish', "To'langan buyurtmalar soni va fiskal cheklar soni mos bo'lsin. Cheksiz qolgan to'lovni darhol toping."]], { dev: true }),
      check('Qoidani buxgalter bilan tekshiring', "Talablar va stavkalar o'zgarib turadi.", [['Kim chek berishi kerak'], ['Qachon va qanday chek'], ['Hozirgi soliq stavkasi'], ['Amaldagi talab: soliq.uz, lex.uz']], { more: "Kim, qachon va qanday chek berishi kerakligi faoliyat turiga bog'liq. Bu dars texnik tomonini tushuntiradi, soliq maslahati emas. Amaldagi talabni soliq.uz va lex.uz dan ko'ring." }),
    ] },
    wallet,
  ],
};
