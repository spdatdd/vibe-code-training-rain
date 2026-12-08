// Gộp tiến trình của 2 máy (máy này + cloud) – hàm thuần, test được bằng Node.
// Không bao giờ làm mất ván đã chơi: lịch sử gộp theo thời điểm, kỷ lục lấy cao nhất.

const HISTORY_MAX = 30; // giống runner.js
const DAYS_MAX = 400; // giống daily.js

const lastDate = (g) => g?.history?.at(-1)?.date || '';

// Một game: { best, nextStartLevel, history: [{ date, score, ... }], practiced, ... }
export function mergeGame(a = {}, b = {}) {
  // Bên có ván gần nhất là "mới hơn": lấy cấp bắt đầu + trường khác của bên đó
  const [old, neu] = lastDate(a) > lastDate(b) ? [b, a] : [a, b];
  const byDate = new Map();
  for (const h of [...(old.history || []), ...(neu.history || [])]) if (h?.date) byDate.set(h.date, h);
  const history = [...byDate.values()].sort((x, y) => (x.date < y.date ? -1 : 1)).slice(-HISTORY_MAX);
  const out = { ...old, ...neu };
  const best = Math.max(a.best || 0, b.best || 0, ...history.map((h) => h.score || 0));
  if (best) out.best = best;
  if (history.length) out.history = history;
  if (a.practiced || b.practiced) out.practiced = true;
  const nsl = neu.nextStartLevel ?? old.nextStartLevel;
  if (nsl !== undefined) out.nextStartLevel = nsl;
  return out;
}

// Ngày đã xong bài tập: hợp 2 danh sách
export function mergeDays(a = {}, b = {}) {
  const list = [...new Set([...(a.list || []), ...(b.list || [])])].sort().slice(-DAYS_MAX);
  return { ...a, ...b, list };
}

// Bài tập hôm nay: lấy ngày mới hơn; cùng ngày thì giữ danh sách game và gộp các game đã xong
export function mergeDaily(a = {}, b = {}) {
  if (!a.date) return b;
  if (!b.date) return a;
  if (a.date !== b.date) return a.date > b.date ? a : b;
  // Hai máy có thể đã chọn bộ game khác nhau: giữ bộ đã chơi được nhiều hơn
  const games = (b.done?.length || 0) > (a.done?.length || 0) || !a.games?.length ? b.games || [] : a.games;
  const done = games.filter((k) => a.done?.includes(k) || b.done?.includes(k));
  return { ...b, ...a, games, done };
}

export function mergeProgress(local = {}, remote = {}) {
  const out = {};
  for (const k of new Set([...Object.keys(local), ...Object.keys(remote)])) {
    const a = local[k], b = remote[k];
    if (!a || !b) { out[k] = a || b; continue; }
    out[k] = k === 'days' ? mergeDays(a, b) : k === 'daily' ? mergeDaily(a, b) : mergeGame(a, b);
  }
  return out;
}
