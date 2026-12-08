// Bài tập hằng ngày, chuỗi ngày tập và chỉ số kỹ năng. Lưu localStorage, không cần mạng.
import { GAMES } from './catalog.js';
import { loadStore, saveStore } from './store.js';
import { tr } from './i18n.js';

const DAY_MS = 86400000;
export const DAILY_COUNT = 3;

// Ngày theo giờ máy, dạng 2026-12-06
export function dayStr(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// Chỉ số kỹ năng 0–100 của một game: trung bình cấp cao nhất 5 ván gần nhất
export function skillPct(key) {
  const info = GAMES.find((g) => g.key === key);
  const h = (loadStore(key).history || []).slice(-5);
  if (!h.length) return null;
  const avg = h.reduce((n, x) => n + x.maxLevel, 0) / h.length;
  return Math.round((100 * avg) / info.levels);
}

function daysSincePlayed(key, now) {
  const last = (loadStore(key).history || []).at(-1);
  return last ? Math.floor((now - new Date(last.date)) / DAY_MS) : 99;
}

// Chỉ số một kỹ năng = trung bình các game cùng kỹ năng đã chơi
export function skillGroupPct(skill) {
  const xs = GAMES.filter((g) => g.skill === skill).map((g) => skillPct(g.key)).filter((v) => v !== null);
  return xs.length ? Math.round(xs.reduce((n, v) => n + v, 0) / xs.length) : null;
}

// Chọn 3 game: ưu tiên kỹ năng yếu và game lâu chưa chơi
export function pickDaily(now = new Date()) {
  const seed = dayStr(now).split('-').join('') % 7;
  return GAMES.map((g, i) => {
    const pct = skillPct(g.key);
    const weak = pct === null ? 60 : 100 - pct;
    const since = Math.min(daysSincePlayed(g.key, now), 7);
    return { key: g.key, skill: g.skill, w: weak + since * 8 + ((i + seed) % 5) };
  }).sort((a, b) => b.w - a.w)
    // mỗi kỹ năng tối đa 1 game
    .filter((x, i, arr) => arr.findIndex((y) => y.skill === x.skill) === i)
    .slice(0, DAILY_COUNT).map((x) => x.key);
}

// Bài tập hôm nay (tạo mới nếu sang ngày khác)
export function loadDaily(now = new Date()) {
  const today = dayStr(now);
  const d = loadStore('daily');
  if (d.date === today && d.games?.length) return d;
  const fresh = { date: today, games: pickDaily(now), done: [] };
  saveStore('daily', fresh);
  return fresh;
}

export const nextDailyGame = (d) => d.games.find((k) => !d.done.includes(k)) || null;

// Đánh dấu xong một game của bài tập; xong cả 3 thì ghi ngày vào lịch tập
export function markDailyDone(key) {
  const d = loadDaily();
  if (!d.games.includes(key) || d.done.includes(key)) return d;
  d.done.push(key);
  saveStore('daily', d);
  if (!nextDailyGame(d)) {
    const days = loadStore('days').list || [];
    if (!days.includes(d.date)) saveStore('days', { list: [...days, d.date].slice(-400) });
  }
  return d;
}

// 7 ngày gần nhất: [{ date, label, done }]
export function lastDays(n = 7, now = new Date()) {
  const list = loadStore('days').list || [];
  const names = [tr('Su', 'CN'), tr('Mo', 'T2'), tr('Tu', 'T3'), tr('We', 'T4'), tr('Th', 'T5'), tr('Fr', 'T6'), tr('Sa', 'T7')];
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(now.getTime() - (n - 1 - i) * DAY_MS);
    return { date: dayStr(d), label: names[d.getDay()], done: list.includes(dayStr(d)) };
  });
}

// Điểm trung bình (0–100) từng tuần, 4 tuần gần nhất, tuần cũ trước. null = không chơi.
export function weeklyPct(weeks = 4, now = new Date()) {
  const sessions = GAMES.flatMap((g) => (loadStore(g.key).history || [])
    .map((h) => ({ t: new Date(h.date).getTime(), pct: (100 * h.maxLevel) / g.levels })));
  return Array.from({ length: weeks }, (_, i) => {
    const end = now.getTime() - (weeks - 1 - i) * 7 * DAY_MS;
    const xs = sessions.filter((s) => s.t <= end && s.t > end - 7 * DAY_MS);
    return xs.length ? Math.round(xs.reduce((n, s) => n + s.pct, 0) / xs.length) : null;
  });
}
