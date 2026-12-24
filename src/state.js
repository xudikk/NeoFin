// Foydalanuvchi natijalari: localStorage'da saqlanadi (Tauri WebView ham uni diskda saqlaydi).
import { isTouch } from './util.js';

const KEY = 'neofin.progress.v1';

const defaults = () => ({
  seen: {},          // bekatId -> oxirigacha ko'rilgan vaqt
  last: null,        // { ch, slide } — ko'rgazmada to'xtagan joy
  done: {},          // darsId -> { at, score } (score — eng yaxshi natija, 0..1)
  lastLesson: null,
  badges: [],        // 'architect' — yakuniy imtihon 80%+
  // telefonda boshidan "past" grafika: batareya va tezlik uchun
  settings: { quality: isTouch ? 'low' : 'high', big: false, voice: true, speaker: 'sardor' }, // voice — ko'rgazma ovozi, speaker — speech.js VOICES
});

function load() {
  const d = defaults();
  try {
    const s = JSON.parse(localStorage.getItem(KEY)) || {};
    // eski (o'yinli) versiyadan faqat hozir kerakli maydonlar olinadi
    return {
      seen: s.seen || d.seen, last: s.last || null, done: s.done || d.done, lastLesson: s.lastLesson || null,
      badges: (s.badges || []).filter((b) => b === 'architect'),
      settings: { quality: s.settings?.quality || d.settings.quality, big: !!s.settings?.big, voice: s.settings?.voice ?? d.settings.voice, speaker: s.settings?.speaker || d.settings.speaker },
    };
  } catch { return d; }
}

let state = load();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* joy yo'q yoki taqiqlangan — ilova baribir ishlaydi */ }
}

export const store = {
  get: () => state,
  see(ch) { state.seen[ch] = Date.now(); save(); },
  setLast(ch, slide) { state.last = { ch, slide }; save(); },
  setLastLesson(id) { state.lastLesson = id; save(); },
  /** Dars natijasi: qayta topshirilsa, eng yaxshisi qoladi */
  completeLesson(id, score) {
    state.done[id] = { at: Date.now(), score: Math.max(state.done[id]?.score ?? 0, score) };
    save();
  },
  addBadge(id) {
    if (state.badges.includes(id)) return false;
    state.badges.push(id); save(); return true;
  },
  setSetting(k, v) { state.settings[k] = v; save(); },
  reset() { state = { ...defaults(), settings: state.settings }; save(); },
};
