## NeoFin — Fintech qanday ishlaydi

Pul qayerdan paydo bo'ladi, bank qanday foyda qiladi, komissiya kimlarga bo'linadi, kartadan kartaga pul qanday o'tadi va aksiyalar nima — hammasini **3D o'yin** va darslik orqali ketma-ket o'rgatuvchi desktop ilova.

### Birinchi versiyada
- 🎮 **"Pulning yo'li" kampaniyasi** — 13 bob: pul asoslari, bank foydasi, emitent/ekvayer/protsessing, kartadan kartaga, do'kon va internet to'lovlari, bankomat, SWIFT, bank daromadlari, oddiy va imtiyozli aksiyalar, backend.
- 🏙 3D shahar, uchinchi shaxs kuryer, suhbatlar, **3D pul oqimi**, **"Kim qancha oldi?"** komissiya diagrammalari, firibgarlar, savollar.
- 📘 Bilim kitobi — 34 ta tushuncha kartasi.
- 📖 Darslik — 7 modul, 27 dars, 3D sxemalar, laboratoriyalar (ledger, idempotency, race condition, kredit kalkulyatori...), 80 test savoli.

### Qaysi faylni yuklab olish kerak?
| Tizim | Fayl |
|---|---|
| Windows 10/11 | `NeoFin_x.y.z_x64-setup.exe` (yoki `.msi`) |
| macOS (M1/M2/M3…) | `NeoFin_x.y.z_aarch64.dmg` |
| macOS (Intel) | `NeoFin_x.y.z_x64.dmg` |
| Linux | `.AppImage`, `.deb` yoki `.rpm` |

### Xavfsizlik
- Har bir o'rnatuvchining yonida `.sig` imzo bor. Ilova avtomatik yangilanishda imzoni o'z ichidagi ochiq kalit bilan tekshiradi; imzosiz yoki o'zgartirilgan fayl o'rnatilmaydi.
- `SHA256SUMS.txt` — yuklangan fayl buzilmaganini tekshirish uchun:
  - Windows: `Get-FileHash .\NeoFin_*_x64-setup.exe -Algorithm SHA256`
  - macOS/Linux: `sha256sum -c SHA256SUMS.txt --ignore-missing`

> Windows SmartScreen "Noma'lum nashriyotchi" deb ogohlantirishi mumkin (Authenticode sertifikati hali yo'q): **Batafsil → Baribir ishga tushirish**.
