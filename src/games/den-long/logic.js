// Logic Đèn Lồng Phố Cổ (visual pattern span): nhớ các đèn sáng rồi thắp lại.
import { levelCfg } from '../../core/engine.js';
import { tr } from '../../core/i18n.js';
// Cấp cao: lưới xoay sau khi tắt, phải thắp theo vị trí MỚI.

export const lanternGame = {
  key: 'den-long',
  title: tr('Lantern Street', 'Đèn Lồng Phố Cổ'),
  subtitle: tr('Trains memory · 10 rounds, no timer', 'Rèn luyện trí nhớ · 10 lượt, không tính giờ'),
  howto: [
    tr('Some lanterns light up for a few seconds, then go dark.', 'Một số đèn lồng sẽ sáng lên vài giây rồi tắt.'),
    tr('Tap the lanterns that were lit to light them again. Tap again to turn one off if you made a mistake.', 'Chạm vào đúng những đèn vừa sáng để thắp lại. Chạm lần nữa để tắt nếu chọn nhầm.'),
    tr('When finished, press <b>Done ✓</b> (or Enter). No need to hurry!', 'Chọn xong bấm <b>Xong ✓</b> (hoặc phím Enter). Không cần vội!'),
  ],
  config: { maxTrials: 10, practice: 2 },
  // kích thước lưới, số đèn sáng, thời gian ghi nhớ, các góc xoay có thể có
  levels: [
    { size: 3, n: 4, showMs: 3000, rots: [0] },
    { size: 4, n: 4, showMs: 3000, rots: [0] },
    { size: 4, n: 5, showMs: 3000, rots: [0] },
    { size: 4, n: 6, showMs: 2500, rots: [0] },
    { size: 5, n: 6, showMs: 2500, rots: [0] },
    { size: 5, n: 7, showMs: 2500, rots: [90] },
    { size: 5, n: 8, showMs: 2500, rots: [90] },
    { size: 6, n: 8, showMs: 2000, rots: [90, 180] },
    { size: 6, n: 9, showMs: 2000, rots: [90, 180] },
    { size: 6, n: 10, showMs: 1800, rots: [90, 180] },
  ],

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    const targets = pickPattern(cfg.size, cfg.n, s.rnd);
    const rot = cfg.rots[Math.floor(s.rnd() * cfg.rots.length)];
    return {
      size: cfg.size, n: cfg.n, showMs: cfg.showMs, rot, targets,
      answerTargets: targets.map((c) => rotateCell(c, cfg.size, rot)),
      needsAnswer: true,
      prompt: rot ? tr('👀 Remember the lit ones ⟳ it will turn', '👀 Nhớ đèn sáng ⟳ sẽ xoay') : tr('👀 Remember the lit lanterns', '👀 Nhớ đèn sáng'),
    };
  },

  // Chấm: đúng hết = đúng; sai/thiếu 1 đèn = gần đúng
  check(trial, selection) {
    const hits = countHits(trial, selection);
    if (hits === trial.n && selection.length === trial.n) return true;
    if (hits >= trial.n - 1 && selection.length <= trial.n + 1) return 'partial';
    return false;
  },

  // Điểm = 10 × số đèn đúng × cấp (gần đúng: một nửa)
  points(trial, selection, s, result) {
    const p = 10 * countHits(trial, selection) * s.level;
    return Math.round(result === 'partial' ? p / 2 : p);
  },

  extraStat(s) {
    const best = Math.max(0, ...s.trials.filter((t) => t.result === 'correct').map((t) => t.answer.length));
    return best ? { icon: '🧠 🏮', label: tr('Most remembered', 'Nhớ được nhiều nhất'), value: `${best}` } : null;
  },
};

export function countHits(trial, selection) {
  const set = new Set(trial.answerTargets);
  return selection.filter((c) => set.has(c)).length;
}

// Xoay ô (hàng r, cột c) theo chiều kim đồng hồ: 90° → (c, size-1-r)
export function rotateCell(cell, size, deg) {
  let r = Math.floor(cell / size), c = cell % size;
  for (let k = 0; k < deg / 90; k++) [r, c] = [c, size - 1 - r];
  return r * size + c;
}

// Chọn n ô ngẫu nhiên, tránh mẫu quá dễ (đủ cả hàng, cả cột hoặc cả đường chéo)
export function pickPattern(size, n, rnd) {
  for (let attempt = 0; attempt < 100; attempt++) {
    const cells = [...Array(size * size).keys()];
    for (let i = cells.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [cells[i], cells[j]] = [cells[j], cells[i]];
    }
    const pick = cells.slice(0, n);
    if (!hasFullLine(pick, size)) return pick.sort((a, b) => a - b);
  }
  return [...Array(n).keys()];
}

function hasFullLine(cells, size) {
  const set = new Set(cells);
  const full = (f) => [...Array(size).keys()].every((i) => set.has(f(i)));
  for (let k = 0; k < size; k++) {
    if (full((i) => k * size + i) || full((i) => i * size + k)) return true;
  }
  return full((i) => i * size + i) || full((i) => i * size + (size - 1 - i));
}
