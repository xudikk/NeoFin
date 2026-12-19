// O'quvchi progressi: localStorage'da saqlanadi (Tauri WebView2 ham uni diskda saqlaydi).
import { isTouch } from './util.js';

const KEY = 'neofin.progress.v1';

const defaults = () => ({
  xp: 0,
  done: {},          // lessonId -> { at, score }
  seenSteps: {},     // lessonId -> max step index ko'rilgan
  badges: [],        // moduleId ro'yxati
  missions: {},      // missionId -> { stars, score, at } (kuryer o'yini)
  cards: [],         // yig'ilgan bilim kartalari (atama nomlari)
  // telefonda boshidan "past" grafika: batareya va tezlik uchun
  settings: { unlockAll: false, quality: isTouch ? 'low' : 'high' },
  lastLesson: null,
  simLessons: [],    // "Fintech quruvchi" o'yinida ochilgan darslar (qulfsiz)
  simBest: 0,        // o'yindagi eng yaxshi natija (mln so'm)
});

let state = load();
const listeners = new Set();

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaults();
    const d = defaults();
    const s = JSON.parse(raw);
    return { ...d, ...s, missions: s.missions || {}, cards: s.cards || [], simLessons: s.simLessons || [], settings: { ...d.settings, ...(s.settings || {}) } };
  } catch {
    return defaults();
  }
}

function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
  listeners.forEach((fn) => fn(state));
}

export const store = {
  get: () => state,
  subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
  addXp(n) { state.xp += n; save(); },
  markStep(lessonId, idx) {
    if ((state.seenSteps[lessonId] ?? -1) < idx) { state.seenSteps[lessonId] = idx; save(); }
  },
  completeLesson(lessonId, score, xp) {
    const first = !state.done[lessonId];
    const prev = state.done[lessonId]?.score ?? 0;
    state.done[lessonId] = { at: Date.now(), score: Math.max(prev, score) };
    if (first) state.xp += xp;
    save();
    return first;
  },
  addBadge(moduleId) {
    if (state.badges.includes(moduleId)) return false;
    state.badges.push(moduleId); save(); return true;
  },
  completeMission(id, stars, score, xpFirst) {
    const prev = state.missions[id];
    const first = !prev;
    state.missions[id] = { stars: Math.max(prev?.stars || 0, stars), score: Math.max(prev?.score || 0, score), at: Date.now() };
    // birinchi marta — to'liq XP, keyingi safar yulduz oshsa — farq uchun
    let xp = 0;
    if (first) xp = xpFirst + stars * 20;
    else if (stars > prev.stars) xp = (stars - prev.stars) * 20;
    state.xp += xp;
    save();
    return { first, xp };
  },
  addCard(term) {
    if (state.cards.includes(term)) return false;
    state.cards.push(term); state.xp += 5; save(); return true;
  },
  unlockLessons(ids) {
    const add = ids.filter((id) => id && !state.simLessons.includes(id));
    if (add.length) { state.simLessons.push(...add); save(); }
  },
  setSimBest(v) { state.simBest = v; save(); },
  setLast(id) { state.lastLesson = id; save(); },
  setSetting(k, v) { state.settings[k] = v; save(); },
  reset() { state = defaults(); save(); },
};

// Daraja: har bir keyingi daraja biroz ko'proq XP talab qiladi
export function levelInfo(xp) {
  let level = 1, need = 100, acc = 0;
  while (xp >= acc + need) { acc += need; level++; need = Math.round(need * 1.25); }
  return { level, cur: xp - acc, need, title: LEVEL_TITLES[Math.min(level - 1, LEVEL_TITLES.length - 1)] };
}

const LEVEL_TITLES = [
  'Yangi mijoz', 'Kassir', 'Operatsionist', 'Kredit mutaxassisi', 'To\'lov muhandisi',
  'Protsessing arxitektori', 'Bank IT rahbari', 'Fintech asoschisi', 'Markaziy bank raisi',
];
