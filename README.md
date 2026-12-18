<div align="center">

<img src="src-tauri/icons/128x128.png" width="96" alt="NeoFin">

# NeoFin — Fintech qanday ishlaydi

**3D kuryer o'yini + darslik: pul kartadan kartaga qanday o'tishini o'zingiz olib borib o'rganasiz.**

Fintechhub o'quv markazi uchun · Windows · macOS · Linux · Oflayn ishlaydi · Bepul (MIT)

</div>

---

## Bu nima?

Boshlang'ich o'quvchiga doskada "POST /transfers" chizib, pul kartadan kartaga qanday o'tishini tushuntirish qiyin. NeoFin'da o'quvchi **o'zi to'lov kuryeri bo'ladi**:

- 🏙 **3D shahar**: telefonlar, banklar, protsessing markazi, Markaziy bank, SWIFT, HSM seyflari — binolar orasida haqiqiy **yo'llar**.
- 🏃 **Uchinchi shaxs boshqaruvi**: WASD/strelkalar bilan yurish, Shift bilan yugurish, sichqoncha bilan kamerani aylantirish.
- 📦 **Paket tashish**: har bir qadamda so'rov, javob yoki haqiqiy pulni (oltin tanga) bir binodan olib, keyingisiga yetkazasiz. Paketning ichi (JSON, ISO 8583, SQL, SWIFT MT103) ekranda ko'rinadi.
- 🧭 **Dispetcher savollari**: "Bu paketni qayerga olib borasiz?" To'g'ri javob — ball, xato — tushuntirish.
- ⏱ **Timeout**: kechiksangiz "91 — timeout" bo'ladi (backend darsi uchun muhim holat).
- 🕵️ **Firibgarlar**: shahar ko'chalarida "bank xodimi" sizdan kod yoki paketni so'raydi. Aldanmaslik kerak!
- 💰 **Balanslar paneli**: qaysi qadamda pul bloklanishi (hold), qachon haqiqatan ko'chishi (settlement) ko'rinadi.
- ⭐ **Yulduzlar va XP**, minikarta, kompas.

Har bir missiyadan keyin shu mavzudagi **dars** ochiladi (matn, 3D sxemalar, laboratoriyalar, testlar).

### Missiyalar

| # | Missiya | Nimani o'rgatadi |
|---|---|---|
| 1 | 🏦 Birinchi ish kuni | Bir bank ichida o'tkazma, ledger |
| 2 | 🔀 Kartadan kartaga | P2P: ilova → protsessing → Bank A (hold) → Bank B → kliring → Markaziy bank |
| 3 | ⛔ Mablag' yetarli emas | Rad etish (kod 51) qayerda sodir bo'ladi |
| 4 | 🏪 Do'kondagi xarid | POS, 4 tomonlama model, interchange, MDR |
| 5 | 🌐 Internet-do'kon va 3-D Secure | PSP, tokenlash, 3DS, webhook, fishing |
| 6 | 🏧 Bankomat va PIN seyfi | PIN-blok, HSM |
| 7 | 🛰 Xalqaro o'tkazma | SWIFT, nostro/vostro |
| 8 | ⚙️ Backend ichida | Gateway, Redis, PostgreSQL, outbox, Kafka |
| 9 | 🔁 Takroriy so'rov | Idempotency-Key |

## Kurs dasturi (7 modul, 26 dars)

| # | Modul | Darslar | Interaktiv |
|---|---|---|---|
| 1 | 💰 Pul va bank asoslari | Pul nima · Bank qanday pul topadi · Ledger | 3D: bir bank ichida o'tkazma · ledger simulyatori · pul multiplikatori · valyuta spredi |
| 2 | 💳 Kartalar va kartadan kartaga o'tkazma | Karta anatomiyasi · Ekotizim · **P2P (3D)** · Avtorizatsiya/kliring/settlement | 3D: P2P (muvaffaqiyatli + rad etilgan) · Luhn laboratoriyasi · netting o'yini |
| 3 | 🛒 Do'kon va internet to'lovlari | POS 4 tomonlama model · Online + 3-D Secure · Refund/chargeback | 3D: POS · 3DS · webhook kod namunasi |
| 4 | 🌍 Banklararo va xalqaro to'lovlar | RTGS va hisob raqamlar · SWIFT, nostro/vostro · Valyuta | 3D: SWIFT · valyuta kalkulyatori |
| 5 | 🔐 Xavfsizlik va qonunchilik | Shifrlash, PIN, HSM · PCI DSS, token, 2FA · Antifrod · KYC/AML | 3D: bankomat + HSM · antifrod o'yini |
| 6 | ⚙️ Backend dasturchi uchun fintech | Pul va ledger dizayni · Idempotency · Konkurentlik · Arxitektura · API + amaliy loyiha | 3D: backend ichki oqimi + takroriy so'rov · idempotency va race condition laboratoriyalari |
| 7 | 🚀 Kredit, depozit, zamonaviy fintech | Kredit/depozit matematikasi · Open Banking, BNPL · Blokcheyn · Yakuniy imtihon | kredit va depozit kalkulyatorlari |

O'yin elementlari: XP, darajalar ("Yangi mijoz" → "Markaziy bank raisi"), modul nishonlari, 76 ta test savoli. Darslar ketma-ket ochiladi; o'qituvchi **⚙ Sozlamalar → Barcha darslarni ochish** bilan qulflarni olib tashlay oladi.

## Yuklab olish

[**Releases**](../../releases/latest) sahifasidan o'z tizimingiz uchun faylni oling:

| Tizim | Fayl |
|---|---|
| Windows 10/11 | `NeoFin_x.y.z_x64-setup.exe` |
| macOS Apple Silicon / Intel | `NeoFin_x.y.z_aarch64.dmg` / `NeoFin_x.y.z_x64.dmg` |
| Linux | `.AppImage`, `.deb`, `.rpm` |

Ilova yangi versiya chiqqanini o'zi tekshiradi va bir tugma bilan yangilanadi.

### Relizlar imzolangan

- Har bir o'rnatuvchi **Tauri updater kaliti** (minisign, Ed25519) bilan imzolanadi (`.sig` fayllar). Ilova ichida ochiq kalit bor: yangilanish imzosi mos kelmasa, o'rnatilmaydi.
- Har bir relizda `SHA256SUMS.txt` bor:
  ```powershell
  Get-FileHash .\NeoFin_0.1.0_x64-setup.exe -Algorithm SHA256
  ```
- Windows Authenticode sertifikati hali yo'q, shuning uchun SmartScreen "Noma'lum nashriyotchi" deyishi mumkin: **Batafsil → Baribir ishga tushirish**. Sertifikat qo'shish: [HANDOFF.md](HANDOFF.md#windows-authenticode).

## O'qituvchi uchun

- O'yinni proyektorda ko'rsating: bitta o'quvchi boshqaradi, qolganlar dispetcher savollariga javob beradi.
- Darslikdagi 3D sxemani **⛶** tugmasi bilan to'liq ekranga chiqaring (proyektor uchun). **Space** — ijro/pauza, **← →** — qadamlar, **Esc** — chiqish.
- Pastdagi slayder bilan tezlikni sekinlashtiring va har qadamda "keyin nima bo'ladi?" deb so'rang.
- Darslar orasida **PageDown / PageUp** bilan yurish mumkin.
- 6.5-darsda o'quvchilar uchun **"MiniPay"** amaliy loyihasi bor (ledger, idempotency, race condition, reconciliation).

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

### Tuzilma

```
src/
  main.js              marshrutlash, yon panel, bosh sahifa, dars sahifasi, sozlamalar
  lesson.js            bloklarni chizish (matn, jadval, test, 3D sahna, vidjet)
  state.js             progress, XP, darajalar (localStorage)
  updater.js           avto-yangilanish (imzo tekshiruvi bilan)
  game/Game.js         KURYER O'YINI: kamera, boshqaruv, missiya mantig'i, dialoglar, HUD, minikarta, firibgarlar
  game/city.js         shahar: binolar, yo'llar, bezak uylar, daraxtlar, mashinalar
  game/player.js       personaj (odamcha) va yurish animatsiyasi
  game/missions.js     missiyalar ro'yxati va firibgar dialoglari
  content/             DARSLAR: m1-money.js … m7-modern.js, blocks.js (yordamchilar)
  scene/FlowScene.js   3D dvigatel: tugunlar, yo'llar, paketlar, balanslar, boshqaruv
  scene/models.js      3D modellar (bank, telefon, protsessing, HSM, bankomat…) — faqat primitivlar
  scene/scenarios.js   3D SSENARIYLAR: tugunlar + qadamlar ro'yxati
  widgets/             laboratoriyalar va o'yinlar
src-tauri/             Rust qobig'i, tauri.conf.json, ikonkalar
scripts/check-content.mjs  kontent validatori
.github/workflows/release.yml  teg → imzolangan reliz (Win/macOS/Linux)
```

### Yangi dars qo'shish

```js
// src/content/m2-cards.js → lessons massiviga:
{
  id: 'm2-l5', title: 'Yangi dars', icon: '🧾', minutes: 10,
  steps: [
    { title: 'Kirish', blocks: [
      p('<h2>Sarlavha</h2><p>Matn…</p>'),
      callout('tip', '<p>Maslahat</p>'),
      scene('p2p'),                      // scenarios.js dagi id
      widget('luhn'),                    // widgets/index.js dagi nom
      quiz([{ q: 'Savol?', opts: ['A', 'B'], a: 1, why: 'Izoh' }]),
    ] },
  ],
}
```

### Yangi ssenariy va missiya qo'shish

1. `src/scene/scenarios.js` da tugunlar va qadamlarni yozing (formati fayl boshida izohlangan) va `SCENARIOS` ro'yxatiga qo'shing. Bitta ssenariy ham darslikdagi 3D sxemada, ham o'yin shahrida ishlaydi.
2. `src/game/missions.js` ga `{ id, scenario, title, icon, lesson, brief, quizEvery, fraud, timeLimit }` qo'shing.
3. `npm run check`.

## Litsenziya

MIT — [LICENSE](LICENSE). Matnlarda tilga olingan real kompaniya va tizim nomlari faqat ta'limiy misol sifatida ishlatilgan; jarayonlar soddalashtirilgan.
