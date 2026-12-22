<div align="center">

<img src="src-tauri/icons/128x128.png" width="96" alt="NeoFin">

# NeoFin — Fintech qanday ishlaydi

**Pul bank, karta va do'konlar orasida qanday yurishini 3D maketda qadam-baqadam ko'rsatadigan o'quv qo'llanma. Kam yozuv, ko'p harakat.**

**▶ [Saytda ko'rish: neofin-uz.netlify.app](https://neofin-uz.netlify.app)**

Fintechhub o'quv markazi uchun · Brauzer (sayt) · Windows · macOS · Linux · **Android** · Oflayn ishlaydi · Bepul (MIT)

</div>

---

## Qanday ishlaydi?

1. Saytni oching yoki [Releases](../../releases/latest) sahifasidan ilovani yuklab oling.
2. **Ko'rishni boshlash** ni bosing. Yuk (xabar yoki pul) bir binodan ikkinchisiga ketma-ket boradi, ekranda bitta qisqa gap turadi.
3. Ko'proq bilmoqchi bo'lsangiz, **Batafsil** ni bosing: izoh, yangi atama va dasturchilar uchun namuna shu yerda.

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

## Darslik (7 modul, 27 dars)

| # | Modul | Darslar | Interaktiv |
|---|---|---|---|
| 1 | 💰 Pul va bank asoslari | Pul nima · Bank qanday pul topadi · Ledger | 3D: bir bank ichida o'tkazma · ledger simulyatori · pul multiplikatori · valyuta spredi |
| 2 | 💳 Kartalar va kartadan kartaga o'tkazma | Karta anatomiyasi · Ekotizim · **P2P (3D)** · Avtorizatsiya/kliring/settlement | 3D: P2P (muvaffaqiyatli + rad etilgan) · Luhn laboratoriyasi · netting o'yini |
| 3 | 🛒 Do'kon va internet to'lovlari | POS 4 tomonlama model · Online + 3-D Secure · Refund/chargeback | 3D: POS · 3DS · webhook kod namunasi |
| 4 | 🌍 Banklararo va xalqaro to'lovlar | RTGS va hisob raqamlar · SWIFT, nostro/vostro · Valyuta | 3D: SWIFT · valyuta kalkulyatori |
| 5 | 🔐 Xavfsizlik va qonunchilik | Shifrlash, PIN, HSM · PCI DSS, token, 2FA · Antifrod · KYC/AML | 3D: bankomat + HSM · antifrod o'yini |
| 6 | ⚙️ Backend dasturchi uchun fintech | Pul va ledger dizayni · Idempotency · Konkurentlik · Arxitektura · API + amaliy loyiha | 3D: backend ichki oqimi + takroriy so'rov · idempotency va race condition laboratoriyalari |
| 7 | 🚀 Kredit, depozit, zamonaviy fintech | Kredit/depozit matematikasi · Open Banking, BNPL · Blokcheyn · **Aksiyalar va fond bozori** · Yakuniy imtihon | kredit va depozit kalkulyatorlari |

80 ta test savoli bor. Hamma dars ochiq, testni qayta topshirish mumkin (eng yaxshi natija saqlanadi). Yakuniy imtihondan 80% olgan o'quvchiga "Fintech arxitektori" nishoni beriladi.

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

- **F** — to'liq ekran, **← →** — qadamlar, **Space** — o'zi davom etadi, **R** — qadamni qayta ko'rsatish, **B** — batafsil.
- Har qadamdan oldin so'rang: "Endi pul qayerga boradi?"
- Orqa qatorlar uchun: Sozlamalar → **Katta yozuv**. Kompyuter sekin bo'lsa: **Grafika sifati → Past**.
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

Android APK ni lokal yig'ish (ixtiyoriy, odatda buni GitHub Actions qiladi): Android Studio (SDK + NDK), JDK 17, so'ng `npx tauri android init` va `npx tauri android build --apk`.

**Yengillik:** three.js faqat 3D kerak bo'lganda yuklanadi. Har bir bino 3 ta mesh'ga birlashtirilgan. Telefonda grafika boshidan "past".

### Tuzilma

```
src/
  main.js              sahifalar: bosh sahifa, bekat, darslik, lug'at, sozlamalar
  guide/chapters.js    KO'RGAZMA MATNI: 15 bekat, qadamlar, atamalar, balanslar
  guide/Player.js      ko'rgazma ekrani: matn, tugmalar, Batafsil, savol, avtomatik namoyish
  guide/Stage.js       3D sahna: maket, kamera, yuklar harakati, yozuvlar
  guide/models.js      3D modellar (hammasi kodda yasaladi)
  content/             darslik: 7 modul
  lesson.js            dars bloklari
  widgets/             laboratoriyalar (Luhn, ledger, idempotency, race, kalkulyatorlar)
  state.js             natijalar (localStorage)
  updater.js           ilovaning avtomatik yangilanishi
scripts/check-content.mjs   kontent tekshiruvi (npm run check)
src-tauri/             ilova qobig'i (Rust)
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
      scene('p2p'),                      // guide/chapters.js dagi bekat id si
      widget('luhn'),                    // widgets/index.js dagi nom
      quiz([{ q: 'Savol?', opts: ['A', 'B'], a: 1, why: 'Izoh' }]),
    ] },
  ],
}
```

### Yangi bekat qo'shish

`src/guide/chapters.js` da binolar (`nodes`) va qadamlarni (`steps`) yozing, `CHAPTERS` ro'yxatiga qo'shing. Format fayl boshida izohlangan. Keyin `npm run check`: u gap uzunligini (110 belgigacha), balanslar manfiy bo'lmasligini, taqsimot yig'indisini va binolar orasidagi masofani tekshiradi.

## Litsenziya

MIT — [LICENSE](LICENSE). Matnlarda tilga olingan real kompaniya va tizim nomlari faqat ta'limiy misol sifatida ishlatilgan; jarayonlar soddalashtirilgan.
