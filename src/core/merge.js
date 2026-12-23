// Gộp tiến trình của 2 máy (máy này + cloud) – hàm thuần, test được bằng Node.
// Không bao giờ làm mất ván đã chơi: lịch sử gộp theo thời điểm, kỷ lục lấy cao nhất.

const HISTORY_MAX = 30; // giống runner.js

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

export function mergeProgress(local = {}, remote = {}) {
  const out = {};
  for (const k of new Set([...Object.keys(local), ...Object.keys(remote)])) {
    const a = local[k], b = remote[k];
    if (!a || !b) { out[k] = a || b; continue; }
    out[k] = mergeGame(a, b);
  }
  return out;
}
