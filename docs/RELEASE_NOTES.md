## NeoFin v0.3.0 — Fintech quruvchi

Birinchi sinaganlarning fikriga ko'ra NeoFin yangi g'oya atrofida qayta qurildi: endi asosiy o'yin — **o'z fintech kompaniyangizni qurish**, tushuntirish esa **"Pul yo'li"** animatsiyalarida.

### Yangi
- 🏢 **Fintech quruvchi**: 24 oy, 300 mln so'mdan boshlab to'lov xizmatini quring. Komissiya va marketing qarorlari, 10 ta tizim, 15 ta hodisa, oylik hisobot va yakuniy baholash.
- 📽 **Pul yo'li**: 6 ta qadam-baqadam animatsiya (kartadan kartaga, QR to'lov, antifrod, chargeback, idempotency, mijoz puli). Hodisalardan keyin va istalgan vaqtda ochiladi.
- 💡 Har qarordan keyin "Nega shunday?" izohi va o'yinda uchragan mavzu bo'yicha dars darslikda qulfsiz ochiladi.
- 🌐 **Sayt versiyasi** (Netlify uchun tayyor): brauzerda o'rnatmasdan ishlaydi, telefonda bosh ekranga qo'shish mumkin.

### Saqlanib qoldi
- 🎮 3D o'yin "Pulning yo'li" (13 bob) va 📖 darslik (7 modul, 27 dars) — bosh sahifadan va menyudan ochiladi.

### Qaysi faylni yuklab olish kerak?
| Tizim | Fayl |
|---|---|
| Windows 10/11 | `NeoFin_0.3.0_x64-setup.exe` (yoki `.msi`) |
| macOS (M1/M2/M3…) | `NeoFin_0.3.0_aarch64.dmg` |
| macOS (Intel) | `NeoFin_0.3.0_x64.dmg` |
| Linux | `.AppImage`, `.deb` yoki `.rpm` |
| Android 7+ | `NeoFin_0.3.0_android.apk` |

**Android:** APK ni telefonda oching. "Noma'lum manbalardan o'rnatish" so'ralsa, brauzerga ruxsat bering.

### Xavfsizlik
- Kompyuter o'rnatuvchilarining yonida `.sig` imzo bor; ilova avtomatik yangilanishda imzoni tekshiradi.
- `SHA256SUMS.txt` — yuklangan fayl buzilmaganini tekshirish uchun:
  - Windows: `Get-FileHash .\NeoFin_*_x64-setup.exe -Algorithm SHA256`
  - macOS/Linux/Android (Termux): `sha256sum -c SHA256SUMS.txt --ignore-missing`

> Windows SmartScreen "Noma'lum nashriyotchi" deb ogohlantirishi mumkin (Authenticode sertifikati hali yo'q): **Batafsil → Baribir ishga tushirish**.
