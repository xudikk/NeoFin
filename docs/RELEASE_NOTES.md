## NeoFin — Fintech qanday ishlaydi

Bank, karta, protsessing, SWIFT, ledger, xavfsizlik va backend arxitekturasini **3D vizual** va o'yin shaklida o'rgatuvchi desktop darslik.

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
