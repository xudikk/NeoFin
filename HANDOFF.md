# HANDOFF — NeoFin

Keyingi sessiya (inson yoki AI) shu fayldan boshlasin. Oxirgi yangilanish: **2026-12-24** (v0.4.0, reliz hali chiqarilmagan).

## 0. Shu yerdan boshlang

**Tayyor (2026-12-22, hammasi `main` da va saytda):** ko'rgazma, darslik, doim ochiq Izoh oynasi, lug'at. Foydalanuvchi ko'rib chiqdi: "hozircha hammasi yaxshi". O'zi so'ramaguncha ko'rinish va matnlarni qayta qurmang.

**Ovoz qo'shildi (2026-12-24):** ko'rgazmani Edge jonli o'qiydi, tafsiloti 5.1-bo'limda. Keyingi ish: talaffuz bo'yicha foydalanuvchi fikri, keyin Android imzo kaliti va v0.4.0 relizi.

## 1. Loyiha maqsadi

Fintechhub o'quv markazi (backend o'qituvchisi) uchun **"Fintech qanday ishlaydi"** mavzusidagi desktop darslik.
Talablar (foydalanuvchidan):
- GitHub'da **reliz** sifatida chiqadi, istagan odam yuklab oladi.
- Mavzular **aniq ketma-ketlikda, to'liq va vizual**; **3D ko'rgazma ko'rinishida** (dastlab o'yin so'ralgan edi, 1.1 ga qarang; masalan, kartadan kartaga pul qanday o'tishi, yo'llari ko'ringan holda).
- Boshlang'ich o'quvchilar uchun: endpoint/POST/GET tushuntirishdan oldin real jarayonni ko'rsatish.
- **Tauri + Rust** tanlandi (foydalanuvchi so'radi: tezroq va silliqroq bo'lsa). Electron'dan voz kechildi.
- **Relizlar kalit bilan imzolanishi** shart.
- Interfeys tili — **o'zbek (lotin)**.
- README va HANDOFF doim yangilanib borilsin.

## 1.1 Hozirgi yo'nalish (2026-12-22): ko'rgazmali qo'llanma, O'YIN EMAS

Foydalanuvchi: "o'zi o'ynab ko'rishi zerikarli va tushunarsiz"; "pul A nuqtadan B nuqtaga borayotgani ketma-ketlikda ko'rinsin, kamroq yozuv orqali ko'proq ma'lumot bersin, ko'proq bilish uchun Batafsil tugmasi bo'lsin".
Qoidalar:
- **Izoh oynasi DOIM ochiq** (`src/panel.js`): o'ngda, telefonda pastda. Yashirin "Batafsil" tugmasi yo'q. Foydalanuvchi (2026-12-22): "yozuvlar haddan ziyod kamayib ketgani uchun tushunarsiz", "savol qayerda izoh qayerda bilib bo'lmayapti".
- Muvozanat: sarlavha va asosiy gap qisqa, lekin har qadamda oddiy tilda 2–4 gaplik izoh bor (`izoh.js`, kamida 150 belgi, tekshiriladi).
- So'roq belgisi faqat haqiqiy savolda. Savol sariq rangda, sahnada; javob izohi Izoh oynasida.
- Yuklar birin-ketin yuradi. Xabar va pul doim ajratiladi: ko'k konvert / pul dastasi / qizil rad.
- Kamera faqat qadamda qatnashayotgan binolarni ko'rsatadi. Balans ham faqat o'shalarda.
- Qulf, XP, daraja, ball yo'q. Hamma narsa ochiq.

Tarix: v0.1 kuryer o'yini va v0.3 "Fintech quruvchi" sinovda tushunarsiz deb topildi va v0.4.0 da olib tashlandi. Kodi git tarixida: `436876f`.

## 2. Hozirgi holat

| Qism | Holat |
|---|---|
| Ko'rgazma: 15 bekat, 122 qadam, 50 atama (`src/guide/`) | ✅ 152 slayd avtomatik o'tkazildi: 1360×820, 1080×680 (oddiy va katta yozuv), 375×760 |
| Darslik: 9 modul, 45 dars, 198 slayd + 127 savol, 16 laboratoriya (`src/content/`) | ✅ hamma slayd avtomatik o'tkazildi: 1360×820, 1080×680, 375×760 |
| Doim ochiq Izoh oynasi: 107 qadam va 198 slaydga to'liq izoh | ✅ foydalanuvchi ma'qulladi |
| Jonli sayt https://neofin-uz.netlify.app | ✅ v0.4.0 kodi (`main` ga push qilinsa, o'zi yangilanadi) |
| Ovoz (`src/guide/speech.js`) | ✅ Edge'da ishlaydi. ⚠️ Chrome va Tauri ilovada o'zbekcha ovoz yo'q, u yerda ovozsiz (5.1) |
| Lug'at, sozlamalar, katta yozuv | ✅ |
| Yangilanish paneli (`#banner`, sahifa almashsa ham qoladi, xatoda "Qayta urinish") | ⚠️ kod yozilgan, haqiqiy yangilanishda sinalmagan |
| Tauri ilova va Android APK (v0.4.0) | ⚠️ hali yig'ilmagan (Rust kodi o'zgarmagan, faqat versiya) |
| v0.1.0 va v0.2.0 relizlari | ✅ chiqqan. v0.3.0 relizi chiqarilmagan |
| Windows Authenticode sertifikati | ❌ yo'q |

## 3. Arxitektura

- **Frontend**: sof JS + Vite (`index.html`, `src/`). Freymvork yo'q — oddiy saqlash uchun.
- **3D**: Three.js. Modellar kodda yasaladi (`guide/models.js`, `Kit` detallarni 3 ta mesh'ga birlashtiradi), tashqi asset yo'q → oflayn ishlaydi. Yozuvlar `CSS2DRenderer`; `Stage.placeTags()` ularni kadr ichida va bir-biridan alohida ushlaydi.
- **Bekat formati** (`src/guide/chapters.js`): fayl boshidagi izohga qarang. Balanslar `d` da **o'zgarish** (delta) sifatida yoziladi, `balancesAt()` hisoblaydi.
- **Darslik** (`src/content/`): `m*.js` — slaydlar (yordamchilar `cards.js` da), `quiz.js` — savollar, `Deck.js` — ekran. `izoh.js` — izohlar. Har slaydda bitta fikr. Eski uzun matn va jadvallar foydalanuvchi talabi bilan olib tashlandi (2026-12-22: "chalkash yozuvlardan iborat"), ularni qaytarmang.
- **Ko'rgazma turlari** (2026-12-22): foydalanuvchi "darslarda ko'pi bir xil shablon bo'lib qolgan" dedi, keyin qolganlarini ham o'tkazishni so'radi. Eski qoliplar (`big`, `tiles`, `vs`, `path`, `parts`, jami 141 slayd) 24 ta mavzuga mos turga almashtirildi va koddan olib tashlandi: ularni qaytarmang. Chizilishi `content/views.js` va `views.css` da, yordamchilari `cards.js` da. Ketma-ket ikki slayd bir xil turda bo'lsa (kod va laboratoriyadan tashqari), `npm run check` xato beradi. Bosiladigan joylar `data-t` orqali Izoh bilan bog'lanadi. Klass nomlari `styles.css` bilan to'qnashmasin (`.back`, `.sum`, `.no` u yerda ham bor).
- **6-modul** (2026-12-22): to'rt yangi dars `m6-ledger.js` da (`m6-l6` hisoblar, `m6-l7` balans, `m6-l8` navbat, `m6-l9` testlash). Ekrandagi tartib `m6-backend.js` dagi ro'yxatdan olinadi, id raqamidan emas: progress id bilan saqlanadi, eski id larni o'zgartirmang. Mavzular fintechhubuz-courses.netlify.app rejasi bilan solishtirib tanlangan, matn o'zimizniki. Payme/Click ulash, fiskal chek, ISO 8583, recall, izolyatsiya, T-hisob ham qo'shildi (keyingi band).
- **8- va 9-modul** (2026-12-22): `m8-bank.js` (yaxlitlash, izolyatsiya, T-hisob, valyuta, bank kuni) va `m9-integration.js` (quote/limit, recall/saga, ISO 8583, Payme, Click, fiskal chek). Ekranda 6- va 7-modul orasida turadi, yakuniy imtihon oxirida qoladi. ⚠️ Payme ma'lumoti rasmiy hujjatdan, Click niki bilvosita manbalardan tekshirilgan (docs.click.uz avtomatik o'qishni rad etadi): darsdan oldin rasmiy sahifa bilan solishtiring. Slaydlardagi SQL/Python haqiqiy bazada ishga tushirilmagan.
- **IPS, UzQR, elektron hamyon** (2026-12-22): `m9-fast.js`. Qoidalar tez o'zgaradi (AV 3930, 3817, 3231; 0,65% taqsimoti matbuotdan, manbalar fayl boshida). QR laboratoriyasi xalqaro EMV tuzilishida, UzQR ning aniq formati tasdiqlanmagan. BHM limitlari ataylab raqamsiz yozilgan.
- **Rasmlar** (`public/img/*.webp`): 3D modellardan olinadi. `node scripts/thumbs.mjs`, keyin dev sahifa konsolida `(await import('/src/guide/thumbs.js')).run()`.
- **Progress**: `localStorage['neofin.progress.v1']` (Tauri WebView'da diskda saqlanadi).
- **Rust** (`src-tauri/src/lib.rs`): faqat oyna + plaginlar (opener, updater, process). Biznes mantiq yo'q.
  updater/process faqat desktop'da (`Cargo.toml` target-gate + `capabilities/desktop.json` → `platforms`). Android uchun `capabilities/default.json` faqat core + opener.
- **Yuklash**: `Stage.js` (three.js bilan) faqat `import()` orqali yuklanadi. Uni statik import qilmang.
- **Telefon**: `@media (max-width: 900px)` bloki `styles.css` oxirida.
- **Updater**: `tauri.conf.json → plugins.updater.endpoints` = `https://github.com/xudikk/NeoFin/releases/latest/download/latest.json`.
  ⚠️ Repo nomi boshqacha bo'lsa — shu URL'ni o'zgartiring.

## 4. Imzolash (MUHIM)

- Updater kalit juftligi **repo tashqarisida**: `C:\Users\user\.tauri\neofin.key` (yopiq), `neofin.key.password` (parol), `neofin.key.pub` (ochiq).
- Ochiq kalit `src-tauri/tauri.conf.json → plugins.updater.pubkey` ga yozilgan.
- **Yopiq kalitni yo'qotish = mavjud foydalanuvchilarga yangilanish yuborib bo'lmaydi.** Uni zaxiralang (parol menejeri).
- `.gitignore` da `*.key`, `*.key.password` bor. Hech qachon commit qilmang.
- GitHub Secrets (repo yaratilgandan keyin):
  ```powershell
  gh secret set TAURI_SIGNING_PRIVATE_KEY -R xudikk/NeoFin < $HOME\.tauri\neofin.key
  gh secret set TAURI_SIGNING_PRIVATE_KEY_PASSWORD -R xudikk/NeoFin < $HOME\.tauri\neofin.key.password
  ```
- Lokal imzolangan build:
  ```bash
  export TAURI_SIGNING_PRIVATE_KEY="$(cat ~/.tauri/neofin.key)" TAURI_SIGNING_PRIVATE_KEY_PASSWORD="$(cat ~/.tauri/neofin.key.password)"
  npx tauri build
  ```

### Windows Authenticode

SmartScreen ogohlantirishini yo'qotish uchun kod imzolash sertifikati kerak (OV/EV yoki Azure Trusted Signing).
Olingandan keyin: `tauri.conf.json → bundle.windows.certificateThumbprint` yoki `signCommand` (Azure) sozlanadi
va workflow'ga sertifikatni import qiluvchi qadam qo'shiladi. Hozircha qilinmagan.

### Android

- CI: `tauri android init --ci` → `tauri icon` → `tauri android build --apk --target aarch64 armv7` → `zipalign` + `apksigner`.
  `src-tauri/gen/android` repoga qo'shilmagan (har safar CI'da yaratiladi).
- Imzo: `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` secretlari bo'lsa — doimiy kalit.
  Bo'lmasa — har relizda bir martalik kalit (ogohlantirish chiqadi); unda telefonda eski versiyani o'chirib, yangisini o'rnatish kerak.
  Secretlarni qo'shish buyruqlari README → "Android kaliti". (2026-12-18 holatiga ko'ra secretlar hali qo'shilmagan.)
- Android'da avto-yangilanish yo'q (`updater.js` mobil'da o'tkazib yuboradi).

### macOS

Apple Developer ID bo'lmasa `.dmg` imzosiz chiqadi: foydalanuvchi o'ng tugma → Open qiladi. Notarizatsiya uchun
`APPLE_CERTIFICATE`, `APPLE_ID`, `APPLE_PASSWORD`, `APPLE_TEAM_ID` secrets va tauri-action env'lari kerak.

## 4.9 Sayt versiyasi (2026-12-19)

- `netlify.toml` (build `npm run build`, publish `dist`, Node 22, xavfsizlik headerlari, `/assets/*` uzoq kesh).
- Saytda (`!isTauri`, `src/util.js`) yon paneldagi versiya o'rniga va bosh sahifada relizlar sahifasiga havola chiqadi.
- `public/manifest.webmanifest` + ikonkalar: telefonda bosh ekranga qo'shish mumkin. Service worker yo'q (oflayn uchun ilova bor).
- Jonli sayt: https://neofin-uz.netlify.app (Netlify loyihasi `neofin-uz`, xudik8284's team, GitHub xudikk/NeoFin `main` dan avtomatik). 2026-12-19 da ulandi.

## 5. Reliz jarayoni

1. `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` dagi versiyani bir xil oshiring.
2. `docs/RELEASE_NOTES.md` ni yangilang.
3. `git tag vX.Y.Z && git push origin vX.Y.Z` → `.github/workflows/release.yml`:
   draft reliz → 4 desktop build (imzolangan, `latest.json` bilan) + Android APK → `SHA256SUMS.txt` → reliz e'lon qilinadi.
   Teg push qilib bo'lmasa (masalan, cheklangan muhitdan): GitHub → Actions → Release → "Run workflow" (main) —
   teg `v` + `package.json` versiyasidan olinadi va reliz shu commitga bog'lanadi. v0.2.0 aynan shunday chiqarildi (run 50346411070).

## 5.1 Ovoz: brauzer jonli o'qiydi (2026-12-24)

**Qaror (foydalanuvchi, 2026-12-24):** ovoz klonlash ham, tayyor audio fayllar ham bekor qilindi. Ko'rgazma `src/guide/ovoz.js` matnini brauzerning `speechSynthesis` i orqali jonli o'qiydi, Edge'dagi Sardor yoki Madina ovozida (uz-UZ). Audio fayl yasamang va repoga qo'shmang.

**Qayerda ishlaydi** (2026-12-24, shu kompyuterda, Windows 11, hammasi 159-versiya, `getVoices()` bilan tekshirildi):

| Muhit | O'zbekcha ovoz |
|---|---|
| Edge | ✅ Sardor va Madina (onlayn, internet kerak) |
| Chrome | ❌ yo'q |
| Tauri ilova (WebView2) | ❌ yo'q: Edge dvigateli bo'lsa ham, onlayn ovozlar berilmaydi. Foydalanuvchi aylanma yo'l qurmaslikni so'ragan |

Ovoz topilmasa yoki internet bo'lmasa, ko'rgazma ovozsiz yuradi va «Ovoz uchun Edge'da oching» yozuvi chiqadi. Telefon va macOS'da sinalmagan.

**Tuzilishi:**
- `src/guide/speech.js`: ovozni topish, `speak()`/`stop()`, `TALAFFUZ` ro'yxati (SMS, API Gateway, SWIFT, Visa, Uzcard). Atama xato eshitilsa, shu ro'yxatga qator qo'shing, `ovoz.js` va ekran matnini o'zgartirmang. `npm run check` ro'yxatda yo'q qisqartmani (PIN dan tashqari) xato deb ko'rsatadi.
- `src/guide/Player.js`: `say()` har slaydda o'z bo'lagini boshlaydi, slayd almashsa eskisi to'xtaydi. "O'zi yursin" harakat ham, gap ham tugashini kutadi (`wait()`, `talk`), ovoz bo'lmasa avvalgidek matn uzunligiga qarab yuradi. To'xtatilgan gap davom ettirilganda boshidan o'qiladi.
- Tanlov `store.settings` da: `voice` (boshida yoqiq), `speaker` (boshida `sardor`).
- Brauzer ovozni faqat birinchi bosishdan keyin chiqaradi: sahifa to'g'ridan-to'g'ri havola bilan ochilsa, birinchi slayd jim turadi.
- Savolning javob izohi o'qilmaydi, faqat savol o'qiladi. Darslik (`content/Deck.js`) ovozsiz.

**Matn:** `src/guide/ovoz.js`, 15 bekat, 152 bo'lak. Har bekat: kirish, har qadamga bitta bo'lak (savolda faqat savol), xulosa. Ekrandagi qisqa `say` gaplari ovozga yaramadi. Raqamlar so'z bilan yoziladi. O'qish uchun nusxa: `docs/ovoz-matni.md` (`node scripts/voice-script.mjs`).

**Qolgani:** foydalanuvchi atamalar talaffuzini tinglab baholashi kerak (ular faqat uzunligi bo'yicha solishtirilgan, quloq bilan tekshirilmagan).

## 6. Tekshirish usuli

- `npm run check` — izohlar to'liqligi, balanslar, havolalar, versiyalar bir xilligi. `npm run build`.
- Dev konsolda `__stage.advance(sekund)` vaqtni qo'lda yuritadi (yashirin oynada animatsiya to'xtaydi, bu ilova xatosi emas).

## 7. Ma'lum muammolar va eslatmalar

- **Commit trailer:** foydalanuvchi talabi — har bir commit oxirida `Co-authored-by: Xudoyberdi Egamberdiyev <xudikk.1@gmail.com>`; boshqa hech qanday co-author yoki vosita imzosi **qo'shilmaydi**. Tayyor ish to'g'ridan-to'g'ri `main` ga push qilinadi. Shu kompyuterda `.git/hooks/commit-msg` begona imzoni o'chiradi; repo qayta klonlansa, uni qayta qo'yish kerak. (2026-12-18 da avvalgi commitlar shu talab bo'yicha qayta yozilgan va force-push qilingan.)
- **Reliz CI saboqlari (v0.1.0):** (1) yangi draft API ro'yxatida darhol ko'rinmadi → `release_id` bo'sh, tauri-action "skipping all uploads" deb hech narsa yuklamadi, lekin job yashil bo'ldi. Tuzatildi: ID qayta urinish bilan olinadi, bo'sh bo'lsa build yiqiladi, publish barcha platforma fayllarini tekshiradi. (2) macOS runner ba'zan 15 daqiqa navbatda turib bekor qilinadi — `gh run rerun <id> --failed` yetarli (v0.2.0 da Apple Silicon job uchinchi urinishda ishladi).
- `latest.json` dagi asosiy `windows-x86_64` yozuvi `.msi` ga ishora qiladi; NSIS (`-setup.exe`) o'rnatganlar `windows-x86_64-nsis` yozuvi orqali yangilanadi.

- `git stash` da v0.1.0 davridagi eski mahalliy tuzatishlar turibdi, ularning keraklisi `main` da bor. Foydalanuvchidan so'ramasdan o'chirmang.
- Dev server ko'p fayl birdan yozilganda yarim nusxani eslab qolishi mumkin ("does not provide an export" xatosi, bo'sh sahifa): serverni o'chirib yoqing.
- Kod ranglash oddiy (regex): `content/Deck.js → paint`.
- Uzbek hisob raqami tuzilishi (4.1-dars) soddalashtirilgan; real MFO/hisob formati bilan tekshirib chiqish foydali.
- Real kompaniya nomlari (Uzcard, Humo, Visa, Payme, Click…) faqat matnda misol sifatida; 3D sahnalarda umumiy nomlar ishlatilgan. Logolar ishlatilmasin.

## 8. Keyingi qadamlar (taklif)

0. Android imzo secretlarini qo'shish (README → "Android kaliti") — keyingi APK eski ustidan o'rnatilishi uchun.

1. Keyingi relizlar: versiyani oshirib (`package.json`, `tauri.conf.json`, `Cargo.toml`) yangi teg — o'rnatilgan ilovalar avtomatik yangilanishni taklif qiladi.
2. Ovoz: atamalar talaffuzini tinglab, `TALAFFUZ` ro'yxatini to'g'rilash (5.1).
3. Sinfda sinab ko'rish: qaysi qadamda savol ko'p tug'ilsa, o'sha gapni soddalashtirish.
4. O'qituvchi bilan kontentni ko'rib chiqish (atamalar, mahalliy amaliyot, misollar).
5. Yangi bekatlar: refund/chargeback, QR-to'lov, Open Banking, kredit karta va imtiyozli davr, sug'urta, soliqlar.
6. Bekatni chop etiladigan tarqatma (PDF) qilib chiqarish.
7. Rus tili (i18n) — kontent `content/` da, interfeys matnlari `main.js` va `guide/` da.
8. Windows Authenticode va macOS notarizatsiya (sertifikatlar olingach).
9. E2E test (Playwright) — bekatlar va darslar ochilishi.
