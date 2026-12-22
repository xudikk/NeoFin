import { tiles, vs, path, code, lab, show, phone, term, sort, fix, scale } from './cards.js';

export default {
  id: 'm5', title: 'Xavfsizlik',
  lessons: [
    { id: 'm5-l1', title: 'PIN va shifrlash', img: 'safe', cards: [
      show('atm', 'PINni bank ham bilmaydi', 'U bankomatdan bankkacha shifrlangan holda boradi.'),
      term('Shifrlashning 3 xili', 'Har biri boshqa ish uchun.', [['AES', '4821 → 9f3c… → 4821', '', 'Bitta kalit', "Bir xil kalit bilan yopiladi va ochiladi. Tez. PIN va bazadagi ma'lumot uchun. (AES)"], ['RSA, ECC', 'ochiq kalit yopadi, yopiq kalit ochadi', '', 'Ikki kalit', 'Ochiq kalit bilan yopiladi, faqat yopiq kalit bilan ochiladi. HTTPS va imzolar uchun. (RSA, ECC)'], ['bcrypt, argon2', "4821 → 5e88…, orqaga yo'l yo'q", '', 'Iz (xesh)', "Orqaga qaytarib bo'lmaydi, faqat solishtirish mumkin. Parollar uchun. (bcrypt, argon2)"]]),
      tiles("Kalitlarni qo'riqlash", "Shifr kuchli bo'lsa ham, kalit o'g'irlansa foydasi yo'q.", [['safe', 'HSM', "Kalitlar ichidan chiqmaydigan seyf. Buzib ochmoqchi bo'lsa, kalitlarni o'zi o'chiradi."], ['shield', 'TLS', 'Ilova va server orasidagi hamma narsa shifrlanadi: https.'], ['swap', 'mTLS', "Ikkala server ham o'zini hujjat bilan isbotlaydi. Banklar orasida ishlatiladi."], ['people', 'Bo\'lingan kalit', "Bosh kalitni bir necha odam bo'lak-bo'lak kiritadi. Hech kim to'lig'ini bilmaydi."]]),
      sort("Parolni to'g'ri saqlash", "Parolning o'zini emas, izini saqlang.", ['Xato', "To'g'ri"], [['Parolni ochiq matnda yozish', 0, "Baza o'g'irlansa, hamma parol darhol ko'rinadi."], ['argon2 yoki bcrypt', 1, "Ataylab sekin ishlaydi, shuning uchun parolni terib topish juda uzoq cho'ziladi."], ['MD5 yoki oddiy SHA', 0, "Juda tez hisoblanadi: firibgar qisqa vaqtda milliardlab variantni sinab ko'radi."], ['Har parolga alohida tuz', 1, "Tuz tasodifiy qo'shimcha. Paroli bir xil ikki odamning izi ham har xil chiqadi."], ['Kalitni Gitga yozish', 0, "Repoga kirgan hamma uni ko'radi, tarixdan butunlay o'chirish esa qiyin."], ['Kalitlar secret managerda', 1, 'Kalit koddan alohida, himoyalangan joyda turadi.']], { dev: true }),
    ] },
    { id: 'm5-l2', title: "Karta ma'lumotini himoyalash", img: 'shield', cards: [
      sort('Saqlash mumkin va mumkin emas', "Qoida PCI DSS deyiladi. Har bir ma'lumotni o'z joyiga qo'ying.", ['Mumkin emas', 'Mumkin, shart bilan'], [['Karta raqami (PAN)', 1, 'Mumkin, lekin faqat shifrlangan holda. Ekranda: 8600 •••• •••• 3456.'], ['CVV: orqadagi kod', 0, "To'lovdan keyin hech qachon saqlanmaydi."], ['PIN kod', 0, "Hech qachon, hatto shifrlangan holda ham."], ['Karta muddati va egasining ismi', 1, 'Mumkin, himoyalangan holda.'], ["Chip va magnit tasma ma'lumoti", 0, "To'lovdan keyin hech qachon: undan soxta karta yasash mumkin."]], { more: 'PCI DSS yana talab qiladi: tarmoqni ajratish, kirishni cheklash, har bir harakatni yozib borish va muntazam tekshiruv.' }),
      vs('Token: garderobdagi jeton', "Jetonni o'g'irlagan odam boshqa joyda u bilan hech narsa qila olmaydi.", ['card', 'Karta raqami', ['8600 4954 …', 'Hamma joyda ishlaydi', "O'g'irlansa, xavfli"]], ['coins', 'Token', ['tok_8f21…', 'Faqat shu ilovada ishlaydi', "O'g'irlansa, foydasiz"]], { more: "Apple Pay va Google Pay ham telefonda karta raqamini emas, qurilma tokenini saqlaydi." }),
      tiles('Ikki bosqichli kirish', "Ikki xil isbot kerak: biri o'g'irlansa ham, ikkinchisi qoladi.", [['key', 'Bilasiz', 'Parol yoki PIN.'], ['phone', 'Sizda bor', 'Telefon: SMS-kod yoki ilovadagi kod.'], ['finger', "O'zingiz", "Barmoq izi yoki yuz. Telefon ichida tekshiriladi, serverga ketmaydi."]]),
      phone('SMS-kod eng zaif himoya', "Firibgar SIM-kartangizni almashtirishi yoki kodni so'rab olishi mumkin.", [['Bank SMS-kodi', [['them', 'Kod: 482913. Uni hech kimga aytmang.'], ['note', "Kod to'g'ri odamga keldi."]], 'Odatdagi holat'], ["Soxta qo'ng'iroq", [['them', "Bankdanman. Pulingiz xavf ostida, SMS-kodni yozing."], ['me', '482913'], ['no', 'Pul ketdi']], 'Kodni aldab olish'], ['Firibgar telefoni', [['note', "Raqamingiz boshqa SIM-kartaga o'tkazildi."], ['them', 'Kod: 482913'], ['no', 'Kod endi unga keladi']], 'SIM almashtirish']], { more: "Birinchisi <b>SIM-swap</b>, ikkinchisi <b>ijtimoiy muhandislik</b> deyiladi. Hech bir bank xodimi kodni so'ramaydi." }),
    ] },
    { id: 'm5-l3', title: 'Firibgarlik va antifrod', img: 'scammer', cards: [
      show('firibgar', 'Firibgar bankni emas, odamni aldaydi', "Qo'ng'iroqdan pul ketguncha: bosqichma-bosqich."),
      fix("Eng ko'p uchraydigan usullar", 'Bosing: qanday ishlaydi va nima himoya qiladi.', ['Hujum', 'Himoya'], [['letter', 'Fishing: soxta sayt', 'Manzilni tekshirish', 'Soxta sayt yoki xabar. Himoya: manzilni tekshirish, 3-D Secure.'], ['phone', "Soxta qo'ng'iroq", 'Kodni aytmaslik', '«Bank xodimiman, kodni ayting». Himoya: kodni hech kimga aytmaslik.'], ['coins', 'Kartani sinash', 'Tezlik chegarasi', "O'g'irlangan kartani mayda summa bilan tekshirish. Himoya: tezlik chegarasi."], ['atm', 'Kartani nusxalash', 'Chipli karta', 'Bankomatga yashirin qurilma. Himoya: chipli karta.'], ['user', "Akkauntni o'g'irlash", 'Yangi qurilmaga past limit', 'Himoya: yangi qurilmaga past limit.'], ['box', 'Soxta shikoyat', 'Dalillarni saqlash', "O'zi oladi, keyin «men olmadim» deydi. Himoya: dalillarni saqlash."]]),
      lab('fraud', 'Siz antifrod tahlilchisisiz', "Dilnoza Toshkentda yashaydi, doim bitta telefon ishlatadi. Shubhalilarini belgilang."),
      scale('Ikki xil xato bor', 'Yaxshi tizim ikkalasini ham kamaytiradi.', ['scammer', "Firibgar o'tib ketdi", "mijoz pulini yo'qotadi"], ['person', 'Halol mijoz bloklandi', 'mijoz ketib qoladi'], 0),
      code('Qoidalar kodda', 'Uchta oddiy qoida ko\'p firibgarlikni ushlaydi.', `if count(txns, card, last=60s) > 3:
    BLOCK

if distance(prev.geo, cur.geo) / dt > 900 km/h:
    REVIEW

if device.is_new and amount > 5_000_000:
    STEP_UP`, [[1, 2, "Bir daqiqada 3 tadan ko'p to'lov: kartani sinayotgan bo'lishi mumkin."], [4, 5, "Yarim soat oldin Toshkentda, endi Dubayda. Samolyotdan tez, demak karta nusxasi."], [7, 8, "Yangi qurilma va katta summa: qo'shimcha tasdiq so'raymiz."]]),
    ] },
    { id: 'm5-l4', title: 'Mijozni tanish', img: 'passport', cards: [
      path("Pasport so'rashning sababi", "Qonun bankdan mijozini bilishni talab qiladi.", null, [['user', 'Ariza'], ['passport', 'Hujjat va selfi'], ['shield', 'Tekshiruv'], ['yes', 'Hisob ochildi']], { more: "Bu <b>KYC</b> (Know Your Customer) deyiladi. Masofadan ham bo'ladi, masalan, MyID orqali." }),
      vs('Qancha bilsa, shuncha ruxsat', "To'liq tanilgan mijozning limiti katta.", ['person', 'Tanilmagan', ['Kichik limit', 'Ayrim xizmatlar yopiq']], ['passport', "To'liq tanilgan", ['Katta limit', 'Hamma xizmatlar']], { more: "<b>Dasturchiga:</b> limit har bir amalda KYC darajasiga qarab tekshirilsin. Pasport ma'lumoti alohida, shifrlangan joyda saqlansin va loglarga yozilmasin." }),
      tiles("Bank kuzatadigan belgilar", "Maqsad: jinoiy pulni to'xtatish. Bu AML deyiladi.", [['coins', "Bo'lib yuborish", "9,9 mln dan 10 marta: limitdan qochishga urinish. (Structuring)"], ['doc', "Taqiq ro'yxati", 'Har bir oluvchi sanksiya ro\'yxatlari bilan solishtiriladi.'], ['central', 'Mansabdorlar', "Siyosiy ta'siri bor shaxslar kuchliroq tekshiriladi. (PEP)"]]),
    ] },
  ],
};
