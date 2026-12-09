// Logic Cân Đĩa (so sánh tổng): hai đĩa cân có các bao ghi số ký — bên nào nặng hơn?
import { levelCfg } from '../../core/engine.js';
import { tr } from '../../core/i18n.js';
// Cân bị "khoá" thăng bằng cho tới khi trả lời, rồi mới nghiêng để lộ đáp án.

const rint = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));
const sum = (xs) => xs.reduce((n, x) => n + x, 0);

// Tạo n bao, mỗi bao 1..max ký
const bags = (rnd, n, max) => Array.from({ length: n }, () => rint(rnd, 1, max));

export const scaleGame = {
  key: 'can-dia',
  title: tr('Balance Scale', 'Cân Đĩa'),
  subtitle: tr('Trains mental math · 60 seconds', 'Rèn luyện tính nhẩm · 60 giây'),
  howto: [
    tr('Each pan of the scale holds bags marked with their <b>weight in kg</b>.', 'Hai đĩa cân có các bao hàng ghi <b>số ký</b>.'),
    tr('Add up each side in your head and tap the <b>heavier</b> pan (or press ◀ Left / Right ▶).', 'Cộng nhẩm từng bên, chạm vào đĩa <b>nặng hơn</b> (hoặc bấm ◀ Trái / Phải ▶).'),
    tr('Higher levels add an <b>= Equal</b> button for when both sides weigh the same.', 'Ở cấp cao có thêm nút <b>= Bằng</b> khi hai bên nặng như nhau.'),
  ],
  // l, r: số bao mỗi bên; max: ký tối đa mỗi bao; diff: chênh lệch tối đa; equal: tỉ lệ lượt bằng nhau
  levels: [
    { l: 1, r: 1, max: 9, minDiff: 1, maxDiff: 3, equal: 0, responseMs: 5500 },
    { l: 2, r: 1, max: 9, minDiff: 1, maxDiff: 4, equal: 0, responseMs: 7000 },
    { l: 2, r: 2, max: 9, minDiff: 1, maxDiff: 4, equal: 0, responseMs: 7500 },
    { l: 2, r: 2, max: 9, minDiff: 1, maxDiff: 2, equal: 0.2, responseMs: 7500 },
    { l: 3, r: 2, max: 9, minDiff: 1, maxDiff: 3, equal: 0.2, responseMs: 9000 },
    { l: 3, r: 3, max: 9, minDiff: 1, maxDiff: 2, equal: 0.25, responseMs: 10000 },
    { l: 3, r: 3, max: 15, minDiff: 1, maxDiff: 3, equal: 0.25, responseMs: 10500 },
    { l: 3, r: 3, max: 15, minDiff: 1, maxDiff: 2, equal: 0.3, responseMs: 10000 },
    { l: 4, r: 3, max: 15, minDiff: 1, maxDiff: 2, equal: 0.3, responseMs: 12000 },
    { l: 4, r: 3, max: 20, minDiff: 1, maxDiff: 1, equal: 0.35, responseMs: 11000 },
  ],

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    const wantEqual = s.rnd() < cfg.equal;
    // Bên nhiều bao không phải lúc nào cũng ở bên trái
    const flip = cfg.l !== cfg.r && s.rnd() < 0.5;
    const nl = flip ? cfg.r : cfg.l, nr = flip ? cfg.l : cfg.r;
    const fewerHeavy = s.rnd() < 0.5; // một nửa số lượt: bên ÍT bao lại nặng hơn
    for (let tries = 0; tries < 400; tries++) {
      const left = bags(s.rnd, nl, cfg.max), right = bags(s.rnd, nr, cfg.max);
      const d = Math.abs(sum(left) - sum(right));
      if (wantEqual ? d !== 0 : d < cfg.minDiff || d > cfg.maxDiff) continue;
      const answer = d === 0 ? 'equal' : sum(left) > sum(right) ? 'left' : 'right';
      // Tránh để bên nhiều bao luôn là bên nặng (ép phải cộng thật)
      if (nl !== nr && d !== 0 && ((answer === 'left') === (nl < nr)) !== fewerHeavy && tries < 300) continue;
      return { left, right, answer, type: answer, needsAnswer: true, prompt: tr('⚖️ Which side is heavier?', '⚖️ Bên nào nặng hơn?') };
    }
    return { left: [5], right: [3], answer: 'left', type: 'left', needsAnswer: true, prompt: tr('⚖️ Which side is heavier?', '⚖️ Bên nào nặng hơn?') };
  },

  buttons(s) {
    const cfg = levelCfg(this, s);
    const list = [{ value: 'left', html: '◀', key: 'ArrowLeft', cls: 'diff', label: tr('Left', 'Trái') }];
    if (cfg.equal) list.push({ value: 'equal', html: '=', key: 'ArrowDown', cls: 'swatch', label: tr('Equal', 'Bằng') });
    list.push({ value: 'right', html: '▶', key: 'ArrowRight', cls: 'same', label: tr('Right', 'Phải') });
    return list;
  },

  check: (trial, answer) => answer === trial.answer,
  hint: (t) => `${tr("Left", "Trái")} ${sum(t.left)} ${tr("kg", "ký")} · ${tr("Right", "Phải")} ${sum(t.right)} ${tr("kg", "ký")}`,
  resultText: (r, t) => `${r.result === 'correct' ? '✓' : '✗'}  ${sum(t.left)} ${sum(t.left) > sum(t.right) ? '>' : sum(t.left) < sum(t.right) ? '<' : '='} ${sum(t.right)}${r.points ? `  +${r.points}` : ''}`,
};

export const total = sum;
