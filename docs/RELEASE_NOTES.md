## NeoFin v0.2.0 — yengilroq, telefonda ham

### Yangi
- 📱 **Android ilovasi (APK)** — endi telefon va planshetda ham ishlaydi.
- 🕹 **Telefon boshqaruvi**: chapda joystik, 🏃 yugurish tugmasi, ikki barmoq bilan yaqinlashtirish, ⏸ pauza tugmasi.
- 📐 **Kichik ekranlarga moslashuv**: yon panel ☰ menyuga aylanadi, o'yin paneli ixcham, darsdagi 3D sahna tepada, tushuntirish pastda.

### Qulayroq va tushunarliroq
- 🏠 Bosh sahifa soddalashtirildi: bitta asosiy tugma (**O'yinni boshlash / Davom etish**), "qanday ishlaydi" 3 qadami va progress (bob, dars, bilim kartalari).
- ⏸ O'yinda pauza tugmasi (Esc ni bilmaganlar uchun ham).
- 🐞 Tuzatildi: yashirin pauza oynasi ba'zan ekranni qoplab, tugmalarni bosishga xalaqit berardi.

### Yengilroq
- ⚡ Ilova 4 barobar tezroq ochiladi: boshlang'ich yuklama ~856 KB → ~195 KB. 3D dvigatel faqat o'yin yoki 3D dars ochilganda yuklanadi.
- 🔋 Telefonda grafika boshidan "past" rejimda (soyasiz), batareyani kamroq yeydi.

### Qaysi faylni yuklab olish kerak?
| Tizim | Fayl |
|---|---|
| Windows 10/11 | `NeoFin_0.2.0_x64-setup.exe` (yoki `.msi`) |
| macOS (M1/M2/M3…) | `NeoFin_0.2.0_aarch64.dmg` |
| macOS (Intel) | `NeoFin_0.2.0_x64.dmg` |
| Linux | `.AppImage`, `.deb` yoki `.rpm` |
| Android 7+ | `NeoFin_0.2.0_android.apk` |

**Android:** APK ni telefonda oching. "Noma'lum manbalardan o'rnatish" so'ralsa, brauzerga ruxsat bering.

### Xavfsizlik
- Kompyuter o'rnatuvchilarining yonida `.sig` imzo bor; ilova avtomatik yangilanishda imzoni tekshiradi.
- `SHA256SUMS.txt` — yuklangan fayl buzilmaganini tekshirish uchun:
  - Windows: `Get-FileHash .\NeoFin_*_x64-setup.exe -Algorithm SHA256`
  - macOS/Linux/Android (Termux): `sha256sum -c SHA256SUMS.txt --ignore-missing`

> Windows SmartScreen "Noma'lum nashriyotchi" deb ogohlantirishi mumkin (Authenticode sertifikati hali yo'q): **Batafsil → Baribir ishga tushirish**.
