# HANDOFF — NeoFin

Keyingi sessiya (inson yoki AI) shu fayldan boshlasin. Oxirgi yangilanish: **2026-12-19** (v0.3.0, reliz hali chiqarilmagan).

## 1. Loyiha maqsadi

Fintechhub o'quv markazi (backend o'qituvchisi) uchun **"Fintech qanday ishlaydi"** mavzusidagi desktop darslik.
Talablar (foydalanuvchidan):
- GitHub'da **reliz** sifatida chiqadi, istagan odam yuklab oladi.
- Mavzular **aniq ketma-ketlikda, to'liq va vizual**; iloji boricha **o'yin ko'rinishida, 3D** (masalan, kartadan kartaga pul qanday o'tishi, yo'llari ko'ringan holda).
- Boshlang'ich o'quvchilar uchun: endpoint/POST/GET tushuntirishdan oldin real jarayonni ko'rsatish.
- **Tauri + Rust** tanlandi (foydalanuvchi so'radi: tezroq va silliqroq bo'lsa). Electron'dan voz kechildi.
- **Relizlar kalit bilan imzolanishi** shart.
- Interfeys tili — **o'zbek (lotin)**.
- README va HANDOFF doim yangilanib borilsin.

## 1.1 Muhim burilish (2026-12-18)

Birinchi versiyada 3D qism "tepadan qaraladigan jonli sxema" edi. Foydalanuvchi: **"yoqmadi, 3D o'yinga o'xshamagan"**.
U tanladi: **kuryer o'yini** (uchinchi shaxs, shaharda paket tashish, missiyalar, firibgarlar) + **darslik ma'lumotnoma sifatida qoladi**.
Shuning uchun bosh sahifa va yon panel endi o'yinni birinchi o'ringa qo'yadi (`#/game`, `#/play/<id>`).
Keyingi ishlarda "o'yinga o'xshashlik" asosiy mezon: sxemaga emas, o'yinchi boshqaradigan narsaga e'tibor bering.

## 1.2 Ikkinchi burilish (2026-12-18): "Pulning yo'li" kampaniyasi

Foydalanuvchi: o'yin faqat A dan B ga paket tashish bo'lmasin — o'yinchi **pul qayerdan paydo bo'ladi, kim foyda oladi,
komissiya qanday ishlaydi, Markaziy bank va emitent nima, bank foydasi qayerdan, aksiyalar (oddiy/imtiyozli)** kabi
savollarni **ketma-ket** tushunib borishi kerak; **ham o'yin rejimi, ham 3D pul harakati** bo'lsin.
Natija: missiyalar → 13 boblik kampaniya, har bob beat'lardan iborat (suhbat + bilim kartasi, yetkazish, 3D pul oqimi,
"kim qancha oldi" diagrammasi, savol). Kontent `src/game/missions.js` da; validator uni ham tekshiradi.
Keyingi kontent g'oyalari: obligatsiyalar, sug'urta, kredit karta va imtiyozli davr, ipoteka, inflyatsiya o'yini, soliqlar,
valyuta kursi qanday shakllanadi, banklar bankrotligi va omonatlarni kafolatlash fondi.

## 1.3 Uchinchi burilish (2026-12-18): yengil, qulay, telefonda ham (v0.2.0)

Foydalanuvchi: "ishlatishga qulay, yengil va tushunish oson" qilish + relizga **APK** qo'shish.
Qilingan: three.js lazy-load (boshlang'ich JS 856 KB → 195 KB), telefon uchun moslashuv (☰ menyu, ixcham HUD,
joystik, yugurish, ikki barmoq zoom, ⏸ tugmasi, balanslar tugma bilan ochiladi), soddaroq bosh sahifa,
`[hidden]` xatosi tuzatildi (pauza oynasi doim ustida turib bosishga xalaqit berardi), Android CI job.

## 2. Hozirgi holat

| Qism | Holat |
|---|---|
| **"Pulning yo'li" kampaniyasi** (`src/game/`): 13 bob, beat turlari (suhbat, yetkazish, 3D pul oqimi `runFlow`, taqsimot `runSplit`, savol `runQuiz`), 34 bilim kartasi + "Bilim kitobi" sahifasi (`#/cards`), shahar, personaj, firibgarlar, HUD, minikarta | ✅ 13 bobning hammasi avtomatik oxirigacha o'tkazildi, 34 karta yig'ildi, xato yo'q |
| Ilova karkasi (sidebar, router, progress/XP, qulflash, sozlamalar) | ✅ tayyor, brauzerda tekshirilgan |
| 3D dvigatel `FlowScene` (yo'llar, paketlar, iz, balanslar, kamera auto-fit, to'liq ekran, klaviatura) | ✅ |
| 9 ta 3D ssenariy (`same-bank`, `p2p`, `p2p-declined`, `pos`, `ecom3ds`, `swift`, `backend`, `backend-retry`, `atm`) | ✅ hammasi oxirigacha o'ynatib tekshirildi; P2P yakuniy balanslari to'g'ri |
| 7 modul, 26 dars, 76 test savoli | ✅ `npm run check` o'tadi |
| 10 vidjet (luhn, ledger, idempotency, race, loan, deposit, multiplier, fx, fraud, netting) | ✅ ledger/race/test mantiqi brauzerda tekshirildi |
| Tauri qobig'i (Rust), ikonkalar, updater + process plaginlari | ✅ debug build o'tdi |
| Updater imzo kaliti | ✅ yaratilgan (pastga qarang) |
| Lokal imzolangan release build | ✅ NSIS 2,0 MB + MSI 2,7 MB, ikkalasining `.sig` imzosi bor (o'yindan oldingi versiya bilan) |
| GitHub repo [xudikk/NeoFin](https://github.com/xudikk/NeoFin) (public), signing secrets | ✅ |
| Birinchi reliz [v0.1.0](https://github.com/xudikk/NeoFin/releases/tag/v0.1.0) | ✅ chiqdi (2026-12-18): Windows exe/msi, macOS dmg (Apple Silicon + Intel), Linux AppImage/deb/rpm, `.sig` imzolar, `latest.json`, `SHA256SUMS.txt` |
| Windows Authenticode sertifikati | ❌ yo'q (pullik sertifikat kerak) |
| Telefon moslashuvi (≤900px) + sensorli boshqaruv | ✅ headless Chromium'da 390×844 da tekshirildi (joystik personajni yurgizadi, xato yo'q) |
| Android APK (`android` job, v0.2.0 dan) | ✅ CI'da yig'iladi, `apksigner` bilan imzolanadi; doimiy kalit secretlari hali yo'q (pastga qarang) |

## 3. Arxitektura

- **Frontend**: sof JS + Vite (`index.html`, `src/`). Freymvork yo'q — oddiy saqlash uchun.
- **3D**: Three.js. Modellar faqat primitivlardan (`src/scene/models.js`), tashqi asset yo'q → oflayn ishlaydi.
  Yozuvlar `CSS2DRenderer` bilan HTML (o'zbekcha matn aniq ko'rinadi).
- **Ssenariy formati** (`src/scene/scenarios.js`): `nodes[{id, kind, label, sub, pos:[x,z], color, balances}]`,
  `steps[{phase, from, to, type: req|res|money|err|info, label, title, text, payload, bal:{nodeId:{kalit: yangiQiymat}}}]`.
  `bal` — o'sha qadam tugagandagi qiymatlar (delta emas!). Kalit tugunning boshlang'ich `balances` ida bo'lishi shart (validator tekshiradi).
- **Kontent** (`src/content/m*.js`): blok yordamchilari `blocks.js` da (`p, callout, terms, analogy, flow, scene, widget, code, table, quiz`).
- **Progress**: `localStorage['neofin.progress.v1']` (Tauri WebView'da diskda saqlanadi).
- **Rust** (`src-tauri/src/lib.rs`): faqat oyna + plaginlar (opener, updater, process). Biznes mantiq yo'q.
  updater/process faqat desktop'da (`Cargo.toml` target-gate + `capabilities/desktop.json` → `platforms`). Android uchun `capabilities/default.json` faqat core + opener.
- **Yuklash**: `Game.js` va `FlowScene.js` (three.js bilan) `import()` orqali faqat kerak bo'lganda yuklanadi. Ularni `main.js`/`lesson.js` ga statik import qilmang — boshlang'ich yuklama yana og'irlashadi.
- **Telefon**: `util.js → isTouch` (pointer: coarse). CSS: `@media (max-width: 900px)` bloki `styles.css` oxirida. O'yinda joystik `input.ax/ay` (−1..1) beradi, `player.update` ularni klaviatura bilan birga qabul qiladi.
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

## 4.8 Fintech quruvchi (v0.3.0, 2026-12-19)

Foydalanuvchi fikri: birinchi sinaganlar 3D kuryer o'yinini salbiy baholadi → foydalanuvchi 3 g'oyadan "O'z fintechingni qur"ni tanladi va "Pul yo'li" animatsiyasini ham qo'shishni so'radi ("faqat o'yin bo'lib qolmasin").
- `src/sim/engine.js` — sof mantiq (DOM'siz): 24 oy, birliklar mln so'm; `endMonth`, `applyChoice`, `build`, `valuation`. Seed'li tasodif (`rnd`).
- `src/sim/events.js` — 15 hodisa: `cond`, `force`, `once`, `gap`, tanlovlar `do(c, r)` → `{text}`, `explain`, `lesson`, `flow`, `learn`.
- `src/sim/flows.js` — "Pul yo'li" 2D animatsiyasi (HTML tugunlar + uchuvchi xabar, 3D'siz). Yangi jarayon qo'shish: `flowList` ga tugun va qadamlar.
- `src/sim/ui.js` — ekran (`#/fintech`), saqlash `localStorage['neofin.sim.v1']`. O'yinda uchragan darslar `store.simLessons` orqali qulfsiz ochiladi.
- `npm run check` → `scripts/check-sim.mjs`: barcha dars/flow havolalari, 20 seed bo'yicha muvozanat (o'ylab o'ynagan ≥14/20 yakunlaydi, passiv o'yinchi katta natija olmaydi).
- Muvozanatni o'zgartirsangiz `check-sim` ni ishga tushiring.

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
   Teg push qilib bo'lmasa (masalan, Claude sessiyasidan): GitHub → Actions → Release → "Run workflow" (main) —
   teg `v` + `package.json` versiyasidan olinadi va reliz shu commitga bog'lanadi. v0.2.0 aynan shunday chiqarildi (run 50346411070).

## 6. Tekshiruv natijalari (2026-12-18)

- `npm run check` → 13 bob, 34 karta, 7 modul, 27 dars, 9 ssenariy, 80 savol, xato yo'q.
- `vite build` → o'tdi (bundle ~770 KB, gzip ~210 KB).
- Brauzer (Vite dev): barcha 26 darsning barcha bosqichlari ochildi, konsolda xato yo'q; 9 ssenariy oxirigacha o'ynaldi;
  qulflash, XP, test majburiyligi, ledger buzilish holati, race condition (oddiy/atomar) to'g'ri ishladi.
- `cargo build` (debug) → o'tdi.
- `tauri build` (release, imzolangan) → o'tdi: `NeoFin_0.1.0_x64-setup.exe` (2,0 MB) + `.msi` (2,7 MB) + `.sig`.
- Kampaniya: 13 bob avtomatik o'ynaldi (pul oqimi, taqsimot va savol ekranlari bilan). Avvalroq: 9 missiya avtomatik o'ynaldi (personaj nishonga ko'chirilib, dialoglar bosildi) — barchasi `done`, progress saqlandi;
  firibgar uchrashuvi, ball, timer va paket kartasi alohida tekshirildi.
- Avtomatik test usuli (dev konsolda): `window.__game` — joriy o'yin; rAF ni setTimeout bilan almashtirib `__game.loop()`.

## 7. Ma'lum muammolar va eslatmalar

- **Commit trailer:** foydalanuvchi talabi — har bir commit oxirida `Co-authored-by: Xudoyberdi Egamberdiyev <xudikk.1@gmail.com>`; Claude co-author **qo'shilmaydi**. (2026-12-18 da avvalgi commitlar shu talab bo'yicha qayta yozilgan va force-push qilingan.)
- **Reliz CI saboqlari (v0.1.0):** (1) yangi draft API ro'yxatida darhol ko'rinmadi → `release_id` bo'sh, tauri-action "skipping all uploads" deb hech narsa yuklamadi, lekin job yashil bo'ldi. Tuzatildi: ID qayta urinish bilan olinadi, bo'sh bo'lsa build yiqiladi, publish barcha platforma fayllarini tekshiradi. (2) macOS runner ba'zan 15 daqiqa navbatda turib bekor qilinadi — `gh run rerun <id> --failed` yetarli (v0.2.0 da Apple Silicon job uchinchi urinishda ishladi).
- `latest.json` dagi asosiy `windows-x86_64` yozuvi `.msi` ga ishora qiladi; NSIS (`-setup.exe`) o'rnatganlar `windows-x86_64-nsis` yozuvi orqali yangilanadi.

- Claude desktop ilovasining yashirin Browser panelida `requestAnimationFrame` ishlamaydi → 3D sahna "qotgandek" ko'rinadi. Bu ilova xatosi emas.
  Test uchun konsolda: `window.requestAnimationFrame = cb => setTimeout(() => cb(performance.now()), 16); __scenes[0].loop()`
  (`window.__scenes` faqat dev rejimda mavjud).
- Kod blokidagi sintaksis ranglash juda oddiy (regex) — `lesson.js → highlight`.
- Uzbek hisob raqami tuzilishi (4.1-dars) soddalashtirilgan; real MFO/hisob formati bilan tekshirib chiqish foydali.
- Real kompaniya nomlari (Uzcard, Humo, Visa, Payme, Click…) faqat matnda misol sifatida; 3D sahnalarda umumiy nomlar ishlatilgan. Logolar ishlatilmasin.

## 8. Keyingi qadamlar (taklif)

0. Android imzo secretlarini qo'shish (README → "Android kaliti") — keyingi APK eski ustidan o'rnatilishi uchun.

1. Keyingi relizlar: versiyani oshirib (`package.json`, `tauri.conf.json`, `Cargo.toml`) yangi teg — o'rnatilgan ilovalar avtomatik yangilanishni taklif qiladi.
2. O'yinni boyitish: tovush effektlari, kun/tun (kliring — kechqurun), kuryer uchun skuter/transport, yo'llarda svetoforlar,
   bino ichiga "kirish" animatsiyasi, mobil/sensor boshqaruv, o'yinchi ismi va reyting jadvali (sinf ichida musobaqa).
3. Missiya ichida qadamlar ko'p (P2P — 23 ta); kerak bo'lsa "tez rejim" (javob paketlarini avtomatik uchirish) qo'shish.
4. O'qituvchi bilan kontentni ko'rib chiqish (atamalar, mahalliy amaliyot, misollar).
5. Qo'shimcha ssenariy/missiyalar: refund/chargeback, QR-to'lov, Open Banking (OAuth rozilik), ish haqi (hisob raqam → RTGS), kliring kuni (ko'p bank netting animatsiyasi).
6. "Sandbox" rejimi: o'quvchi o'zi tugun va yo'l chizib, o'z ssenariysini yaratishi.
7. Rus tili (i18n) — kontent `content/` da, interfeys matnlari `main.js`/`FlowScene.js` da.
8. Windows Authenticode va macOS notarizatsiya (sertifikatlar olingach).
9. E2E test (Playwright) — darslar ochilishi va ssenariylar oxirigacha o'ynashi.
