// Payme: rasmiy hujjatdan (developer.help.paycom.uz, 2026-12). Click: docs.click.uz avtomatik o'qishni rad etdi, qidiruvdagi parchalar va ochiq PHP kutubxona bilan tekshirilgan.
import { big, tiles, vs, path, parts, lab, code } from './cards.js';
import { instant, uzqr, wallet } from './m9-fast.js';

export default {
  id: 'm9', title: "O'tkazma va integratsiya",
  lessons: [
    { id: 'm9-l1', title: "O'tkazma: narx, limit, chek", img: 'swap', cards: [
      path('Avval narx, keyin ijro', "Mijoz qancha yechilishini oldin ko'radi, keyin tasdiqlaydi.", 'msg', [['phone', 'Summa va karta', '100 000'], ['doc', 'Quote', 'jami 100 500'], ['finger', 'Tasdiq', 'mijoz rozi'], ['yes', 'Execute', 'pul yuradi']], { dev: true, more: "<b>Quote</b> narx taklifi: summa, komissiya, oluvchining ismi va amal qilish muddati. Execute faqat quote raqamini oladi, summani qayta so'ramaydi. Shunda ko'rsatilgan va yechilgan pul bir xil bo'ladi." }),
      big('person', "Oluvchi ismini ko'rsating", "«VALI A***» yozuvi noto'g'ri raqamga yuborishning oldini oladi.", { dev: true, more: "Ismni to'liq bermang: aks holda karta raqamlarini terib, odamlar ismini yig'ib olish mumkin. So'rovlar sonini ham cheklang." }),
      tiles('Limitlar', "Bir nechta chegara birga tekshiriladi.", [['coins', 'Bir martalik', "Bitta o'tkazmaning eng kichik va eng katta summasi."], ['calendar', 'Kunlik va oylik', "Kun Toshkent vaqti bilan boshlanadi. Server UTC da bo'lsa, kun 05:00 da almashib qoladi."], ['passport', 'Mijoz darajasi', "To'liq tanilgan mijozning chegarasi kattaroq."], ['clock', 'Kutilayotganlar', "Hali tugamagan o'tkazmalar ham limitga kiradi. Aks holda birdan o'nta yuborib, chegaradan o'tib ketadi."]], { dev: true }),
      code('Kunlik limitni tekshirish', "Avval hisob qulflanadi, keyin bugungi summa qo'shiladi.", `SELECT id FROM accounts WHERE id = :id FOR UPDATE;

SELECT COALESCE(SUM(amount), 0) AS used
  FROM transfers
 WHERE account_id = :id
   AND status IN ('PENDING', 'UNKNOWN', 'SUCCESS')
   AND created_at >= date_trunc('day',
         now() AT TIME ZONE 'Asia/Tashkent')
         AT TIME ZONE 'Asia/Tashkent';`, [[1, 1, "Qulf shart: aks holda ikki so'rov bir xil summani ko'rib, birga o'tib ketadi."], [3, 6, "Rad etilganlar kirmaydi. Natijasi noma'lumlari esa kiradi, chunki pul ketgan bo'lishi mumkin."], [7, 9, "Toshkentdagi bugungi kun boshlanishi. Keyin kodda: used + yangi summa limitdan oshmasin."]]),
      tiles('Chekda nima bo\'ladi', "Chek yozib qo'yilgan ma'lumotdan yasaladi, qayta hisoblanmaydi.", [['coins', 'Summalar', "O'tkazma, komissiya va jami alohida."], ['calendar', 'Vaqt va raqam', "Toshkent vaqti va o'tkazma raqami. Yordam xizmati shu raqam bilan topadi."], ['shield', 'Yashirilgan karta', '8600 •••• •••• 3456. Kartaning to\'liq raqami chekka chiqmaydi.'], ['yes', 'Holati', "Kutilayotgan o'tkazmaga «bajarildi» deb yozmang."]], { dev: true }),
    ] },
    { id: 'm9-l2', title: 'Qaytarib olish va saga', img: 'letter', cards: [
      path('Boshqa bankdan pulni so\'rash', "Pul ketib bo'lgan. Uni tortib olib bo'lmaydi, faqat so'rash mumkin.", 'msg', [['person', 'Ali', 'adashib yubordi'], ['bank', 'Ali banki', "so'rov yozadi"], ['bank', 'Vali banki', 'tekshiradi'], ['person', 'Vali', 'roziligi']], { more: "Bu <b>recall</b> deyiladi. Kafolat yo'q: pul sarflangan bo'lishi yoki oluvchi rozi bo'lmasligi mumkin. Qoida va muddatlar tizimga qarab farq qiladi." }),
      parts('ISO 20022 xabarlari', "Banklar bir-biriga shu nomli xabarlarni yuboradi.", [['pacs.008', "O'tkazma", "Mijoz to'lovi: asl pul shu xabar bilan ketgan."], ['camt.056', "Qaytarish so'rovi", 'Yuborgan bank: «shu to\'lovni bekor qiling, iltimos».'], ['pacs.004', 'Ha, qaytardik', "Oluvchi bank pulni qaytaradi. Bu yangi pul harakati."], ['camt.029', "Javob: yo'q", "Oluvchi bank rad etadi va sababini yozadi."]], { dev: true }),
      code('Qisman qaytarish', "Qaytarilgan summalar jami asl to'lovdan oshmasin.", `SELECT amount, refunded FROM payments
 WHERE id = :id FOR UPDATE;

UPDATE payments
   SET refunded = refunded + :sum
 WHERE id = :id
   AND status = 'SUCCESS'
   AND refunded + :sum <= amount;

INSERT INTO refunds (payment_id, amount, reference)
VALUES (:id, :sum, :key);`, [[1, 2, "To'lovni qulflaymiz: ikki operator birga qaytarishi mumkin."], [4, 8, "100 000 dan 60 000 qaytgan bo'lsa, yana faqat 40 000 qaytadi. 0 qator o'zgarsa, rad etamiz."], [10, 11, "Har qaytarish alohida yozuv. reference takrorlanmas, shunda tugma ikki marta bosilsa ham bitta qaytarish bo'ladi."]]),
      path('Saga: orqaga qadamlar', "Uchinchi qadam yiqildi. Bajarilganlari teskari tartibda bekor qilinadi.", null, [['yes', '1. Pul band', 'bajarildi'], ['yes', '2. Chipta band', 'bajarildi'], ['no', '3. Sug\'urta', 'xato'], ['swap', 'Chipta bekor', '2 ni qaytarish'], ['swap', "Pul bo'shaydi", '1 ni qaytarish']], { dev: true, more: "Orqaga qadam <b>kompensatsiya</b> deyiladi. U ham yiqilishi mumkin, shuning uchun u takrorga chidamli bo'lsin va oxirigacha qayta urinilsin. Qaytarib bo'lmaydigan ishni, masalan SMS yuborishni, eng oxiriga qo'ying." }),
    ] },
    instant,
    uzqr,
    { id: 'm9-l3', title: 'ISO 8583: karta tili', img: 'pos', cards: [
      parts('Xabarning tuzilishi', "Terminal va banklar JSON emas, shunday ixcham xabar yuboradi.", [['0100', 'Xabar turi', 'MTI: bu xabar nima haqida ekanini aytadi.'], ['7020…8000', "Maydonlar ro'yxati", "Bitmap: qaysi maydonlar borligini ko'rsatadigan belgilar."], ['8600… 000000 …', 'Maydonlar', "Qiymatlar raqam tartibida ketma-ket keladi: karta, amal turi, summa va hokazo."]], { dev: true }),
      tiles("Xabar turi to'rt raqamda", "Uchinchi raqam 0 bo'lsa so'rov, 1 bo'lsa javob.", [['=01', '0100 → 0110', "Ruxsat so'rash va javobi. Pul band qilinadi."], ['=02', '0200 → 0210', "Moliyaviy amal: ruxsat va yechish birga. Masalan, bankomat."], ['=04', '0400 → 0410', "Bekor qilish (reversal). Javob kelmaganda yuboriladi."], ['=08', '0800 → 0810', "Aloqani tekshirish: «eshityapsanmi» degan xabar, pulga aloqasi yo'q."]], { dev: true }),
      lab('bitmap', 'Bitmap yasab ko\'ring', "Maydonlarni belgilang va o'n oltilik yozuv qanday o'zgarishini kuzating.", { dev: true }),
      tiles('Eng kerakli maydonlar', "Loglarda aynan shularni qidirasiz.", [['=4', 'Summa', "12 xonali, mayda birlikda. 150 000 so'm: 000015000000."], ['=11', 'STAN', "Xabarning tartib raqami. So'rov va javobni bir-biriga bog'laydi."], ['=37', 'RRN', "Amalning 12 belgili raqami. Nizo va solishtirishda shu bilan topiladi."], ['=39', 'Javob kodi', "00 ruxsat, 51 pul yetmaydi, 91 bank javob bermayapti."], ['=49', 'Valyuta', "Raqamli kod: 860 so'm, 840 dollar."], ['=52', 'PIN blok', 'Shifrlangan PIN. Logga hech qachon yozilmaydi.']], { dev: true }),
      big('clock', "Javob kelmasa, 0400 yuboriladi", "Bank pulni band qilgan bo'lishi mumkin, shuning uchun bekor qilamiz.", { dev: true, more: "0400 ham yetib bormasligi mumkin. Uni navbatga qo'yib, javob kelguncha qayta yuborasiz. Asl amalni topish uchun ichida eski xabarning STAN, vaqt va boshqa belgilari bo'ladi (90-maydon). Maydonlar tarkibi har bir tizimda biroz farq qiladi." }),
    ] },
    { id: 'm9-l4', title: 'Payme ulash', img: 'phone', cards: [
      vs('Kim kimga murojaat qiladi', "Merchant API da Payme sizning serveringizni chaqiradi.", ['phone', 'Payme', ['Mijoz bilan ishlaydi', "Kartadan pul yechadi", "So'rov yuboradi"]], ['server', 'Sizning server', ['Buyurtmani tekshiradi', 'Holatni saqlaydi', 'Javob beradi']], { dev: true, more: "So'rovlar bitta manzilga POST bilan, <b>JSON-RPC 2.0</b> ko'rinishida keladi. Javob xato bo'lsa ham HTTP holati 200 bo'ladi, xato JSON ichida yoziladi. Payme o'zini Basic Auth bilan tanitadi: login va kalitni har so'rovda tekshiring." }),
      path("To'lovning uch chaqiruvi", "Ruxsat, yaratish, yakunlash. Pul ikkinchi va uchinchi qadam orasida yechiladi.", 'msg', [['doc', 'CheckPerform', "to'lash mumkin"], ['clock', 'Create', 'holat 1'], ['cash', 'Kartadan', 'pul yechiladi'], ['yes', 'Perform', 'holat 2']], { dev: true, more: "To'liq nomlari: CheckPerformTransaction, CreateTransaction, PerformTransaction. Yana uchtasi bor: CancelTransaction bekor qiladi, CheckTransaction holatni so'raydi, GetStatement davr bo'yicha ro'yxat oladi." }),
      parts('Tranzaksiya holatlari', "Manfiy son bekor qilinganini bildiradi.", [['1', 'Yaratildi', "Buyurtma band, to'lov kutilyapti."], ['2', 'Bajarildi', "Pul yechildi, buyurtmani bering."], ['-1', 'Bekor qilindi', "Yakunlanmasdan bekor bo'ldi."], ['-2', 'Qaytarildi', "Yakunlangandan keyin bekor qilindi, pul mijozga qaytadi."]], { dev: true, more: "Holati 1 bo'lgan tranzaksiya <b>12 soatda</b> yakunlanmasa, uni −1 ga o'tkazasiz, sababi 4 (vaqt tugadi)." }),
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
      tiles('Topshirishdan oldin tekshiring', "Test muhitida shu holatlarni birma-bir o'tkazing.", [['key', "Noto'g'ri kalit", 'Basic Auth xato: hech narsa bajarilmaydi, xato qaytadi.'], ['coins', "Noto'g'ri summa", '−31001 qaytadi. Narxni mijoz emas, server biladi.'], ['swap', 'Takroriy Perform', "Buyurtma ikki marta berilmaydi, javob o'sha."], ['no', 'Bekor qilish', "Tovar berilgan va qaytarib bo'lmasa, −31007 qaytadi."]], { dev: true }),
    ] },
    { id: 'm9-l5', title: 'Click ulash', img: 'laptop', cards: [
      path('Ikki bosqich: Prepare va Complete', "Avval «tayyormisiz», keyin «to'landi».", 'msg', [['laptop', 'Mijoz', "to'laydi"], ['doc', 'Prepare', 'action = 0'], ['cash', 'Click', 'pul yechadi'], ['yes', 'Complete', 'action = 1']], { dev: true, more: "Prepare da buyurtma va summani tekshirib, o'z raqamingizni (<b>merchant_prepare_id</b>) qaytarasiz. Complete shu raqam bilan keladi va buyurtma to'langan deb belgilanadi." }),
      code('Imzoni tekshirish', "So'rov haqiqatan Clickdan kelganini sign_string isbotlaydi.", `def click_sign(p: dict, secret: str) -> str:
    parts = [p["click_trans_id"], p["service_id"],
             secret, p["merchant_trans_id"]]
    if p["action"] == "1":
        parts.append(p["merchant_prepare_id"])
    parts += [p["amount"], p["action"], p["sign_time"]]
    return md5("".join(parts).encode()).hexdigest()

if not hmac.compare_digest(click_sign(p, SECRET), p["sign_string"]):
    return {"error": -1, "error_note": "SIGN CHECK FAILED!"}`, [[2, 3, "Tartibni o'zgartirmang. secret faqat sizda va Clickda bor, so'rovning o'zida kelmaydi."], [4, 5, "Complete da imzoga merchant_prepare_id ham qo'shiladi."], [6, 7, "amount ni qanday kelgan bo'lsa, shunday matn holida oling. Songa aylantirsangiz, 1000.00 o'zgarib, imzo mos kelmaydi."], [9, 10, "Mos kelmasa, −1 qaytaramiz va buyurtmaga tegmaymiz."]]),
      parts('Javobdagi xato kodlari', "0 yaxshi, qolgani manfiy.", [['0', 'Yaxshi', "Hammasi joyida."], ['-1', 'Imzo xato', "So'rov soxta yoki kalit noto'g'ri."], ['-2', 'Summa xato', "Buyurtma summasi bilan mos emas."], ['-4', "To'langan", "Bu buyurtma avval to'langan."], ['-9', 'Bekor', 'Tranzaksiya avval bekor qilingan.']], { dev: true, more: "Complete so'rovida Clickning o'zi ham <b>error</b> maydonini yuboradi. U manfiy bo'lsa, pul yechilmagan: buyurtmani to'langan qilmang, bekor qiling." }),
      vs('Payme va Click farqi', "G'oya bir xil, tafsiloti boshqa.", ['phone', 'Payme', ['JSON-RPC, bitta manzil', 'Summa tiyinda', 'Basic Auth']], ['laptop', 'Click', ['Prepare va Complete', "Summa so'mda", 'MD5 imzo']], { dev: true, more: "Ichkarida ikkalasini bitta <b>payments</b> jadvaliga keltiring: provayder nomi, uning raqami, summa tiyinda va holat. Shunda uchinchi tizimni qo'shish oson bo'ladi. Ulashdan oldin rasmiy hujjatning yangi nusxasini o'qing." }),
    ] },
    { id: 'm9-l6', title: 'Fiskal chek', img: 'doc', cards: [
      path("Chekning yo'li", "To'lov cheki bilan fiskal chek boshqa-boshqa hujjat.", 'msg', [['yes', "To'lov o'tdi", 'buyurtma'], ['server', 'Fiskal modul', 'imzo beradi'], ['central', 'Soliq tizimi', "ro'yxatga oladi"], ['phone', 'Xaridor', 'QR kodli chek']], { more: "To'lov cheki pul yechilganini aytadi. Fiskal chek esa savdo soliq tizimida qayd etilganini isbotlaydi. Xaridor uni QR kod orqali tekshiradi." }),
      parts('Chekdagi bitta tovar', "Tovar nomi yetmaydi: davlat katalogidagi kodi ham kerak.", [['MXIK', 'Tovar kodi', "Tovar yoki xizmatning yagona katalogdagi kodi. tasnif.soliq.uz dan topiladi."], ['O\'ram', "O'lchov kodi", "Dona, quti yoki kilogramm: qanday birlikda sotilgani."], ['2 × 45 000', 'Soni va narxi', "Narx bir dona uchun. Tiyinda yoki so'mda ekanini hujjatdan tekshiring."], ['QQS', 'Soliq foizi', "Tovarga tegishli stavka. Kodga qattiq yozmang, tovar bilan birga saqlang."]], { dev: true }),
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
      tiles("Dasturchi uchun qoidalar", "Fiskal chek to'lovni to'xtatib qo'ymasin, lekin unutilmasin ham.", [['queue', 'Navbat orqali', "Fiskal tizim javob bermasa, to'lov bekor bo'lmaydi. Chekni navbatga qo'yib, qayta yuborasiz."], ['swap', 'Qaytarishda ikkinchi chek', "Birinchi chek o'chirilmaydi. Qaytarish uchun alohida chek chiqadi, ikkalasi ham saqlanadi."], ['scales', 'Har kuni solishtirish', "To'langan buyurtmalar soni va fiskal cheklar soni mos bo'lsin. Cheksiz qolgan to'lovni darhol toping."]], { dev: true }),
      big('warning', "Qoidani buxgalter bilan tekshiring", "Talablar va stavkalar o'zgarib turadi.", { more: "Kim, qachon va qanday chek berishi kerakligi faoliyat turiga bog'liq. Bu dars texnik tomonini tushuntiradi, soliq maslahati emas. Amaldagi talabni soliq.uz va lex.uz dan ko'ring." }),
    ] },
    wallet,
  ],
};
