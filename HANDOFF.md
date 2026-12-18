# HANDOFF — NeoFin

Keyingi sessiya (inson yoki AI) shu fayldan boshlasin. Oxirgi yangilanish: **2026-12-18**.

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

## 2. Hozirgi holat

| Qism | Holat |
|---|---|
| Ilova karkasi (sidebar, router, progress/XP, qulflash, sozlamalar) | ✅ tayyor, brauzerda tekshirilgan |
| 3D dvigatel `FlowScene` (yo'llar, paketlar, iz, balanslar, kamera auto-fit, to'liq ekran, klaviatura) | ✅ |
| 9 ta 3D ssenariy (`same-bank`, `p2p`, `p2p-declined`, `pos`, `ecom3ds`, `swift`, `backend`, `backend-retry`, `atm`) | ✅ hammasi oxirigacha o'ynatib tekshirildi; P2P yakuniy balanslari to'g'ri |
| 7 modul, 26 dars, 76 test savoli | ✅ `npm run check` o'tadi |
| 10 vidjet (luhn, ledger, idempotency, race, loan, deposit, multiplier, fx, fraud, netting) | ✅ ledger/race/test mantiqi brauzerda tekshirildi |
| Tauri qobig'i (Rust), ikonkalar, updater + process plaginlari | ✅ debug build o'tdi |
| Updater imzo kaliti | ✅ yaratilgan (pastga qarang) |
| Lokal imzolangan release build | qarang: §6 (natija shu yerga yozilishi kerak) |
| GitHub repo `xudikk/NeoFin`, secrets, birinchi teg | ❌ **hali yo'q** — foydalanuvchi ruxsati kerak |
| Windows Authenticode sertifikati | ❌ yo'q (pullik sertifikat kerak) |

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

### macOS

Apple Developer ID bo'lmasa `.dmg` imzosiz chiqadi: foydalanuvchi o'ng tugma → Open qiladi. Notarizatsiya uchun
`APPLE_CERTIFICATE`, `APPLE_ID`, `APPLE_PASSWORD`, `APPLE_TEAM_ID` secrets va tauri-action env'lari kerak.

## 5. Reliz jarayoni

1. `package.json`, `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` dagi versiyani bir xil oshiring.
2. `docs/RELEASE_NOTES.md` ni yangilang.
3. `git tag vX.Y.Z && git push origin vX.Y.Z` → `.github/workflows/release.yml`:
   draft reliz → 4 platforma build (imzolangan, `latest.json` bilan) → `SHA256SUMS.txt` → reliz e'lon qilinadi.

## 6. Tekshiruv natijalari (2026-12-18)

- `npm run check` → 7 modul, 26 dars, 9 ssenariy, 76 savol, xato yo'q.
- `vite build` → o'tdi (bundle ~770 KB, gzip ~210 KB).
- Brauzer (Vite dev): barcha 26 darsning barcha bosqichlari ochildi, konsolda xato yo'q; 9 ssenariy oxirigacha o'ynaldi;
  qulflash, XP, test majburiyligi, ledger buzilish holati, race condition (oddiy/atomar) to'g'ri ishladi.
- `cargo build` (debug) → o'tdi.
- `tauri build` (release, imzolangan) → *quyida natija*.

## 7. Ma'lum muammolar va eslatmalar

- Claude desktop ilovasining yashirin Browser panelida `requestAnimationFrame` ishlamaydi → 3D sahna "qotgandek" ko'rinadi. Bu ilova xatosi emas.
  Test uchun konsolda: `window.requestAnimationFrame = cb => setTimeout(() => cb(performance.now()), 16); __scenes[0].loop()`
  (`window.__scenes` faqat dev rejimda mavjud).
- Kod blokidagi sintaksis ranglash juda oddiy (regex) — `lesson.js → highlight`.
- Uzbek hisob raqami tuzilishi (4.1-dars) soddalashtirilgan; real MFO/hisob formati bilan tekshirib chiqish foydali.
- Real kompaniya nomlari (Uzcard, Humo, Visa, Payme, Click…) faqat matnda misol sifatida; 3D sahnalarda umumiy nomlar ishlatilgan. Logolar ishlatilmasin.

## 8. Keyingi qadamlar (taklif)

1. Foydalanuvchi ruxsati bilan: GitHub repo yaratish, secrets o'rnatish, `v0.1.0` teg → birinchi reliz.
2. O'qituvchi bilan kontentni ko'rib chiqish (atamalar, mahalliy amaliyot, misollar).
3. Qo'shimcha 3D ssenariylar: refund/chargeback, QR-to'lov, Open Banking (OAuth rozilik), ish haqi (hisob raqam → RTGS), kliring kuni (ko'p bank netting animatsiyasi).
4. "Sandbox" rejimi: o'quvchi o'zi tugun va yo'l chizib, o'z ssenariysini yaratishi.
5. Rus tili (i18n) — kontent `content/` da, interfeys matnlari `main.js`/`FlowScene.js` da.
6. Windows Authenticode va macOS notarizatsiya (sertifikatlar olingach).
7. E2E test (Playwright) — darslar ochilishi va ssenariylar oxirigacha o'ynashi.
