// Avtomatik yangilanish: GitHub Releases dagi latest.json ni tekshiradi.
// Yangilanish fayllari Tauri imzo kaliti bilan imzolangan; ilova imzoni tauri.conf.json dagi
// pubkey bilan tekshiradi — imzosiz yoki soxta fayl o'rnatilmaydi.
import { esc, isMobileOS, isTauri } from './util.js';

export async function initUpdater() {
  const verEl = document.getElementById('app-version');
  if (!isTauri) return; // saytda yangilash kerak emas; ilovaga havola bosh sahifada
  try {
    const { getVersion } = await import('@tauri-apps/api/app');
    verEl.textContent = 'v' + (await getVersion());
  } catch { /* versiya ko'rsatilmasa ham ishlayveradi */ }
  if (isMobileOS) return; // Android'da avto-yangilanish yo'q: yangi APK relizlar sahifasidan olinadi

  try {
    const { check } = await import('@tauri-apps/plugin-updater');
    const update = await check();
    if (!update) return;
    const bar = document.createElement('div');
    bar.className = 'update-banner';
    bar.innerHTML = `<b>Yangi versiya: v${esc(update.version)}</b> <span class="upd-msg">${esc((update.body || '').slice(0, 120))}</span>
      <button class="primary" id="upd-go">Yangilash</button><button id="upd-later">Keyinroq</button>`;
    document.getElementById('banner').replaceChildren(bar); // #main dan tashqarida: sahifa almashsa ham qoladi
    bar.querySelector('#upd-later').onclick = () => bar.remove();
    const btn = bar.querySelector('#upd-go');
    btn.onclick = async () => {
      btn.disabled = true; btn.textContent = 'Yuklanmoqda…';
      let total = 0, got = 0;
      try {
        await update.downloadAndInstall((ev) => {
          if (ev.event === 'Started') total = ev.data.contentLength || 0;
          if (ev.event === 'Progress') { got += ev.data.chunkLength; if (total) btn.textContent = `${Math.round((got / total) * 100)}%`; }
          if (ev.event === 'Finished') btn.textContent = "O'rnatilmoqda…";
        });
        const { relaunch } = await import('@tauri-apps/plugin-process');
        await relaunch();
      } catch (e) {
        console.error('Yangilanish xatosi:', e);
        btn.disabled = false; btn.textContent = 'Qayta urinish';
        bar.querySelector('.upd-msg').textContent = "Yangilanmadi. Internetni tekshirib, qayta urinib ko'ring.";
      }
    };
  } catch (e) {
    // Oflayn yoki reliz hali yo'q — jim o'tamiz
    console.info('Yangilanish tekshirilmadi:', e?.message || e);
  }
}
