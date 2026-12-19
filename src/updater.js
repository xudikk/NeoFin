// Avtomatik yangilanish: GitHub Releases dagi latest.json ni tekshiradi.
// Yangilanish fayllari Tauri imzo kaliti bilan imzolangan; ilova imzoni tauri.conf.json dagi
// pubkey bilan tekshiradi — imzosiz yoki soxta fayl o'rnatilmaydi.
import { esc, isMobileOS, isTauri, RELEASES_URL } from './util.js';

export async function initUpdater() {
  const verEl = document.getElementById('app-version');
  if (!isTauri) {
    // Sayt versiyasi: o'rnatiladigan ilovaga havola (oflayn ishlaydi, progress kompyuterda saqlanadi)
    verEl.innerHTML = `<a href="${RELEASES_URL}" target="_blank" rel="noopener">📥 Ilovani yuklab olish</a>`;
    return;
  }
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
    bar.innerHTML = `🎁 Yangi versiya mavjud: <b>v${esc(update.version)}</b> <span class="muted small">${esc((update.body || '').slice(0, 120))}</span>
      <span style="flex:1"></span><button class="primary small" id="upd-go">Yangilash</button><button class="ghost small" id="upd-later">Keyinroq</button>`;
    document.getElementById('main').prepend(bar);
    bar.querySelector('#upd-later').onclick = () => bar.remove();
    bar.querySelector('#upd-go').onclick = async () => {
      const btn = bar.querySelector('#upd-go');
      btn.disabled = true;
      let total = 0, got = 0;
      await update.downloadAndInstall((ev) => {
        if (ev.event === 'Started') total = ev.data.contentLength || 0;
        if (ev.event === 'Progress') { got += ev.data.chunkLength; btn.textContent = total ? `${Math.round((got / total) * 100)}%` : '…'; }
        if (ev.event === 'Finished') btn.textContent = 'O\'rnatilmoqda…';
      });
      const { relaunch } = await import('@tauri-apps/plugin-process');
      await relaunch();
    };
  } catch (e) {
    // Oflayn yoki reliz hali yo'q — jim o'tamiz
    console.info('Yangilanish tekshirilmadi:', e?.message || e);
  }
}
