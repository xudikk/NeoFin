<div align="center">

<img src="src-tauri/icons/128x128.png" width="96" alt="NeoFin">

# NeoFin — Fintech qanday ishlaydi

**Pul bank, karta va do'konlar orasida qanday yurishini 3D maketda qadam-baqadam ko'rsatadigan o'quv qo'llanma. Har qadamda harakat va oddiy tildagi izoh.**

**▶ [Saytda ko'rish: neofin-uz.netlify.app](https://neofin-uz.netlify.app)**

Fintechhub o'quv markazi uchun · Brauzer (sayt) · Windows · macOS · Linux · **Android** · Oflayn ishlaydi · Bepul (MIT)

</div>

---

## Qanday ishlaydi?

1. Saytni oching yoki [Releases](../../releases/latest) sahifasidan ilovani yuklab oling.
2. **Ko'rishni boshlash** ni bosing. Maketda yuk (xabar yoki pul) bir binodan ikkinchisiga ketma-ket boradi.
3. Yonidagi **Izoh** oynasi doim ochiq: nima bo'layotgani oddiy tilda, yangi atama va dasturchilar uchun namuna shu yerda.
4. **Savol** sariq rangda chiqadi. Javobdan keyin izohi o'sha Izoh oynasida ko'rinadi.

Ranglar doim bir xil ma'noda: **ko'k konvert** — xabar, **oltin yozuvli pul dastasi** — haqiqiy pul, **qizil** — rad javobi.

## Ko'rgazma: 15 ta bekat

| Qism | Bekatlar |
|---|---|
| Pul va bank | Pul qayerdan keladi? · Bank qanday pul topadi? · Bir bank ichida o'tkazma |
| Karta | Karta ortida kimlar bor? · Kartadan kartaga · Pul yetmasa nima bo'ladi? |
| To'lovlar | Do'konda karta bilan to'lash · Internetda to'lash · Bankomat va PIN · Firibgarni qanday tanish mumkin? |
| Katta pul | Chet elga pul yuborish · Bankning bir yili · Aksiya nima? |
| Dasturchi uchun | To'lov server ichida · Internet uzilib qolsa |

Har bekat bitta savolga javob beradi va 3 ta gaplik xulosa bilan tugaydi. **Lug'at** sahifasida 50 ta atama bor: bosilsa, u uchragan qadam ochiladi.

## Darslik: 45 dars, slaydlarda

Har slaydda bitta fikr va mavzuning o'ziga mos ko'rgazma: ketma-ketlik chizmasi, vaqt o'qi, daftar sahifasi, telefon ekrani, chek, holatlar chizmasi, tarozi, ajratish mashqi va boshqalar. Yonida doim ochiq **Izoh**. Savollar bittadan, boshqa rangda chiqadi.

| Bo'lim | Darslar |
|---|---|
| Pul va bank | Pul nima? · Bank qanday pul topadi? · Bankning daftari |
| Karta va o'tkazmalar | Karta nimadan iborat? (Luhn) · To'lovda kim nima qiladi? · Kartadan kartaga · Banklar qanday hisoblashadi? |
| Do'kon va internet to'lovlari | Do'konda to'lash · Internetda to'lash · Pulni qaytarish |
| Banklararo va xalqaro to'lovlar | Kompaniyalar qanday to'laydi? · SWIFT · Valyuta |
| Xavfsizlik | PIN va shifrlash · Karta ma'lumotini himoyalash · Firibgarlik va antifrod · Mijozni tanish |
| Backend dasturchi uchun | Pulni kodda saqlash · Hisoblar modeli · Balans va invariantlar · Pulni ikki marta yechmaslik · Ikki so'rov bir vaqtda · Arxitektura · Asinxron navbat · Pul oqimini testlash · MiniPay loyihasi |
| Bank hisob-kitobi chuqurroq | Tiyinni yo'qotmaslik · Izolyatsiya darajalari · T-hisob va aylanma · Valyuta daftarda · Bank kuni va muntazam to'lov |
| O'tkazma va integratsiya | Narx, limit, chek · Qaytarib olish va saga · Tezkor to'lovlar (IPS) · UzQR · ISO 8583 · Payme ulash · Click ulash · Fiskal chek · Elektron hamyon |
| Kredit va zamonaviy fintech | Kredit va omonat hisobi · Zamonaviy xizmatlar · Blokcheyn · Aksiyalar · Yakuniy imtihon |

127 ta savol bor, hamma dars ochiq, qayta ishlash mumkin (eng yaxshi natija saqlanadi). Yakuniy imtihondan 80% olgan o'quvchiga "Fintech arxitektori" nishoni beriladi.

## Yuklab olish

[**Releases**](../../releases/latest) sahifasidan o'z tizimingiz uchun faylni oling:

| Tizim | Fayl |
|---|---|
| Windows 10/11 | `NeoFin_x.y.z_x64-setup.exe` |
| macOS Apple Silicon / Intel | `NeoFin_x.y.z_aarch64.dmg` / `NeoFin_x.y.z_x64.dmg` |
| Linux | `.AppImage`, `.deb`, `.rpm` |
| Android 7+ (telefon, planshet) | `NeoFin_x.y.z_android.apk` |

Kompyuterdagi ilova yangi versiya chiqqanini o'zi tekshiradi va bir tugma bilan yangilanadi. Android'da yangi APK ni shu sahifadan olib, ustidan o'rnatasiz.

**Android'ga o'rnatish:** APK ni telefonda yuklab oling va oching. Telefon "noma'lum manbalardan o'rnatish"ga ruxsat so'rasa, brauzerga (yoki fayl menejeriga) ruxsat bering. Play Market orqali emas, shuning uchun bu oddiy holat.

### Relizlar imzolangan

- Har bir o'rnatuvchi **Tauri updater kaliti** (minisign, Ed25519) bilan imzolanadi (`.sig` fayllar). Ilova ichida ochiq kalit bor: yangilanish imzosi mos kelmasa, o'rnatilmaydi.
- Har bir relizda `SHA256SUMS.txt` bor:
  ```powershell
  Get-FileHash .\NeoFin_0.1.0_x64-setup.exe -Algorithm SHA256
  ```
- Windows Authenticode sertifikati hali yo'q, shuning uchun SmartScreen "Noma'lum nashriyotchi" deyishi mumkin: **Batafsil → Baribir ishga tushirish**. Sertifikat qo'shish: [HANDOFF.md](HANDOFF.md#windows-authenticode).

### Android kaliti (bir marta sozlanadi)

APK har relizda bir xil kalit bilan imzolansa, telefondagi eski versiya ustidan yangisini o'rnatish mumkin. Buning uchun repoga 3 ta secret qo'shing (bir marta):

```bash
keytool -genkeypair -keystore neofin-android.jks -alias neofin -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=NeoFin, O=Fintechhub, C=UZ"
gh secret set ANDROID_KEYSTORE_BASE64 -R xudikk/NeoFin --body "$(base64 -w0 neofin-android.jks)"   # macOS: base64 -i neofin-android.jks
gh secret set ANDROID_KEYSTORE_PASSWORD -R xudikk/NeoFin      # keytool'da kiritgan parol
gh secret set ANDROID_KEY_ALIAS -R xudikk/NeoFin --body neofin
```

`neofin-android.jks` faylini va parolni xavfsiz joyda saqlang (repoga qo'shmang). Secretlar bo'lmasa ham APK chiqadi, lekin har relizda yangi bir martalik kalit bilan imzolanadi: unda yangi versiyani o'rnatishdan oldin eskisini o'chirish kerak bo'ladi.

### Sayt versiyasi (Netlify)

NeoFin brauzerda ham to'liq ishlaydi (o'rnatmasdan, telefonda ham): **https://neofin-uz.netlify.app** (Netlify loyihasi `neofin-uz`, `main` ga har push'da o'zi yangilanadi). Yangidan joylash kerak bo'lsa:
1. [app.netlify.com](https://app.netlify.com) → **Add new site → Import an existing project** → GitHub → `xudikk/NeoFin`, branch `main`.
2. Sozlamalar `netlify.toml` dan avtomatik olinadi (`npm run build`, papka `dist`, Node 22) — **Deploy** ni bosing.

Har `main` ga push qilinganda sayt o'zi yangilanadi. Saytda natijalar o'sha brauzerda saqlanadi; telefonda "Bosh ekranga qo'shish" orqali ilovadek ochiladi.
Sayt bilan ilovaning yagona farqi: saytda avto-yangilanish o'rniga "📥 Ilovani yuklab olish" havolasi chiqadi.

## O'qituvchi uchun

- **F** — to'liq ekran, **← →** — qadamlar, **Space** — o'zi davom etadi, **R** — qadamni qayta ko'rsatish.
- Har qadamdan oldin so'rang: "Endi pul qayerga boradi?"
- Orqa qatorlar uchun: Sozlamalar → **Katta yozuv**. Kompyuter sekin bo'lsa: **Grafika sifati → Past**.
- 6.9-darsda o'quvchilar uchun **"MiniPay"** amaliy loyihasi bor (ledger, idempotency, race condition, reconciliation).

## Dasturchilar uchun

**Texnologiyalar:** [Tauri 2](https://tauri.app) (Rust qobig'i, tizim WebView'i, o'rnatuvchi ~5–10 MB) · [Three.js](https://threejs.org) (3D) · Vite · sof JavaScript (freymvork yo'q).

```powershell
npm install
npm run dev          # brauzerda: http://localhost:1420
npm run app:dev      # desktop oynada (Rust kerak)
npm run check        # kontent tekshiruvi (darslar, sahnalar, testlar)
npm run app:build    # o'rnatuvchilar: src-tauri/target/release/bundle/
```

Talablar: Node.js 20+, Rust (stable), Windows'da MSVC Build Tools + WebView2 (Windows 11 da bor).

Android APK ni lokal yig'ish (ixtiyoriy, odatda buni GitHub Actions qiladi): Android Studio (SDK + NDK), JDK 17, so'ng `npx tauri android init` va `npx tauri android build --apk`.

**Yengillik:** three.js faqat 3D kerak bo'lganda yuklanadi. Har bir bino 3 ta mesh'ga birlashtirilgan. Telefonda grafika boshidan "past".

### Tuzilma

```
src/
  main.js              sahifalar: bosh sahifa, bekat, darslik, lug'at, sozlamalar
  guide/chapters.js    KO'RGAZMA MATNI: 15 bekat, qadamlar, atamalar, balanslar
  guide/izoh.js        ko'rgazma qadamlarining to'liq izohlari
  guide/Player.js      ko'rgazma ekrani: qadamlar, savol, avtomatik namoyish
  panel.js             umumiy qolip: doim ochiq Izoh oynasi va savol ko'rinishi
  guide/Stage.js       3D sahna: maket, kamera, yuklar harakati, yozuvlar
  guide/models.js      3D modellar (hammasi kodda yasaladi)
  content/m1…m7        DARSLIK SLAYDLARI (yordamchilar: content/cards.js), izohlar: content/izoh.js, savollar: content/quiz.js
  content/views.js     mavzuga mos ko'rgazmalar (uslubi: views.css)
  content/Deck.js      dars ekrani: slayd turlari, savollar, natija
  widgets/             laboratoriyalar (Luhn, ledger, idempotency, race, navbat, testlar, aylanma, bitmap, QR, kalkulyatorlar)
  state.js             natijalar (localStorage)
  updater.js           ilovaning avtomatik yangilanishi
scripts/check-content.mjs   kontent tekshiruvi (npm run check)
src-tauri/             ilova qobig'i (Rust)
```

### Yangi dars qo'shish

`src/content/m*.js` dagi `lessons` ga slaydlar bilan dars qo'shing, izohlarini `izoh.js` ga, savollarini `quiz.js` ga yozing:

```js
{ id: 'm1-l4', title: 'Yangi dars', img: 'coins', cards: [
  duel('Sarlavha', 'Bitta qisqa gap.', ['cash', 'Naqd'], ['card', 'Karta'], [['Qayerda', "qo'lingizda", 'bankda']]),
  check('Uch qoida', 'Bosib ko\'ring.', [['Birinchi qoida', 'izoh'], ['Ikkinchi qoida', 'izoh']]),
  lab('luhn', 'Sinab ko\'ring', 'Raqamni o\'zgartiring.'),
] }
```

Slayd turlari `src/content/cards.js` da. Avval mavzuga mosini tanlang: `seq` (kim kimga nima yuboradi), `time` (vaqt o'qi), `book` (daftar), `stack` va `bars` (ulush va taqqoslash), `graph` (holatlar), `lanes` (ikki ish bir vaqtda), `phone`, `slip` (chek), `term` (kodlar), `sort` (ajratish mashqi), `fix` (muammo va yechim), `duel` (ikki narsani taqqoslash), `panes` (yonma-yon kod), `check` (ro'yxat), `stairs` (bosqichlar), `rings` (himoya qatlamlari), `meter` (limit), `ruler` (raqam bo'laklari), `minis`, `axis`, `scale`, `nets`, `tacc`, `share`, `code`, `lab`, `show`. Bir darsda ketma-ket ikki slayd bir xil turda bo'lmasin, `npm run check` buni tekshiradi. Rasmlar `public/img` da, ular 3D modellardan `scripts/thumbs.mjs` bilan yasaladi.

### Yangi bekat qo'shish

`src/guide/chapters.js` da binolar (`nodes`) va qadamlarni (`steps`) yozing, `CHAPTERS` ro'yxatiga qo'shing. Format fayl boshida izohlangan. Keyin `npm run check`: u har qadamda to'liq izoh borligini, so'roq belgisi faqat savolda ishlatilganini, balanslar manfiy bo'lmasligini, taqsimot yig'indisini va binolar orasidagi masofani tekshiradi.

## Litsenziya

MIT — [LICENSE](LICENSE). Matnlarda tilga olingan real kompaniya va tizim nomlari faqat ta'limiy misol sifatida ishlatilgan; jarayonlar soddalashtirilgan.
