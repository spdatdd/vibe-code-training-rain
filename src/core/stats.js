// Chỉ số cho trang Tiến bộ, tính từ lịch sử ván lưu trên máy.
import { GAMES } from './catalog.js';
import { loadStore } from './store.js';

const DAY_MS = 86400000;

// Ngày theo giờ máy, dạng 2026-12-06
function dayStr(d) {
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

// Chỉ số một kỹ năng = trung bình các game cùng kỹ năng đã chơi
export function skillGroupPct(skill) {
  const xs = GAMES.filter((g) => g.skill === skill).map((g) => skillPct(g.key)).filter((v) => v !== null);
  return xs.length ? Math.round(xs.reduce((n, v) => n + v, 0) / xs.length) : null;
}

// Số ngày có chơi ít nhất một ván trong n ngày gần nhất
export function daysPlayed(n = 28, now = new Date()) {
  const from = dayStr(new Date(now.getTime() - (n - 1) * DAY_MS));
  const days = GAMES.flatMap((g) => (loadStore(g.key).history || []).map((h) => dayStr(new Date(h.date))));
  return new Set(days.filter((d) => d >= from)).size;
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
