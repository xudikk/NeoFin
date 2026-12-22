## NeoFin v0.4.0 — ko'rgazmali qo'llanma

NeoFin endi o'yin emas, **ko'rsatib tushuntiradigan qo'llanma**: pul va xabar bir joydan ikkinchisiga ketma-ket boradi, yonida doim ochiq izoh turadi.

### Yangi
- **15 ta bekat** yangi 3D maketda: pul qayerdan kelishidan aksiyagacha va server ichigacha.
- **Doim ochiq Izoh oynasi**: oddiy tildagi tushuntirish, yangi atama va dasturchilar uchun namuna.
- **O'zi davom etadigan namoyish**, to'liq ekran va katta yozuv: dars va proyektor uchun.
- **Yangi darslik**: 31 dars slaydlarda, 3D rasmlar, bosiladigan kartochkalar, bo'lib tushuntiriladigan kod va laboratoriyalar.
- **Lug'at**: 50 ta atama, har biri o'z qadamiga olib boradi.
- "Firibgarni qanday tanish mumkin?" bekati.

### O'zgardi
- Kuryer o'yini va "Fintech quruvchi" olib tashlandi. Darslar qulfsiz, XP va darajalar yo'q.
- Imtihonni qayta topshirish mumkin, nishon saqlanadi.
- Yangilanish xabari sahifa almashganda yo'qolmaydi.

### Qaysi faylni yuklab olish kerak?
| Tizim | Fayl |
|---|---|
| Windows 10/11 | `NeoFin_0.4.0_x64-setup.exe` (yoki `.msi`) |
| macOS (M1/M2/M3…) | `NeoFin_0.4.0_aarch64.dmg` |
| macOS (Intel) | `NeoFin_0.4.0_x64.dmg` |
| Linux | `.AppImage`, `.deb` yoki `.rpm` |
| Android 7+ | `NeoFin_0.4.0_android.apk` |

**Android:** APK ni telefonda oching. "Noma'lum manbalardan o'rnatish" so'ralsa, brauzerga ruxsat bering.

### Xavfsizlik
- Kompyuter o'rnatuvchilarining yonida `.sig` imzo bor; ilova avtomatik yangilanishda imzoni tekshiradi.
- `SHA256SUMS.txt` — yuklangan fayl buzilmaganini tekshirish uchun:
  - Windows: `Get-FileHash .\NeoFin_*_x64-setup.exe -Algorithm SHA256`
  - macOS/Linux/Android (Termux): `sha256sum -c SHA256SUMS.txt --ignore-missing`

> Windows SmartScreen "Noma'lum nashriyotchi" deb ogohlantirishi mumkin (Authenticode sertifikati hali yo'q): **Batafsil → Baribir ishga tushirish**.
