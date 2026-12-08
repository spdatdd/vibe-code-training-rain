// Logic Cân Đĩa (so sánh tổng): hai đĩa cân có các bao ghi số ký — bên nào nặng hơn?
// Cân bị "khoá" thăng bằng cho tới khi trả lời, rồi mới nghiêng để lộ đáp án.

const rint = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));
const sum = (xs) => xs.reduce((n, x) => n + x, 0);

// Tạo n bao, mỗi bao 1..max ký
const bags = (rnd, n, max) => Array.from({ length: n }, () => rint(rnd, 1, max));

export const scaleGame = {
  key: 'can-dia',
  title: 'Cân Đĩa',
  subtitle: 'Rèn luyện tính nhẩm · 60 giây',
  howto: [
    'Hai đĩa cân có các bao hàng ghi <b>số ký</b>.',
    'Cộng nhẩm từng bên, chọn bên <b>nặng hơn</b>: ◀ Trái hoặc Phải ▶.',
    'Ở cấp cao có thêm nút <b>= Bằng</b> khi hai bên nặng như nhau.',
  ],
  // l, r: số bao mỗi bên; max: ký tối đa mỗi bao; diff: chênh lệch tối đa; equal: tỉ lệ lượt bằng nhau
  levels: [
    { l: 1, r: 1, max: 9, minDiff: 2, maxDiff: 8, equal: 0, responseMs: 6000 },
    { l: 1, r: 1, max: 9, minDiff: 1, maxDiff: 3, equal: 0, responseMs: 5500 },
    { l: 2, r: 1, max: 8, minDiff: 1, maxDiff: 4, equal: 0, responseMs: 7000 },
    { l: 2, r: 2, max: 9, minDiff: 1, maxDiff: 4, equal: 0, responseMs: 7500 },
    { l: 2, r: 2, max: 9, minDiff: 1, maxDiff: 2, equal: 0, responseMs: 7500 },
    { l: 2, r: 2, max: 9, minDiff: 1, maxDiff: 2, equal: 0.25, responseMs: 8000 },
    { l: 3, r: 2, max: 9, minDiff: 1, maxDiff: 3, equal: 0.2, responseMs: 9000 },
    { l: 3, r: 3, max: 9, minDiff: 1, maxDiff: 2, equal: 0.25, responseMs: 10000 },
    { l: 3, r: 3, max: 15, minDiff: 1, maxDiff: 3, equal: 0.25, responseMs: 11000 },
    { l: 4, r: 3, max: 15, minDiff: 1, maxDiff: 2, equal: 0.3, responseMs: 12000 },
  ],

  makeTrial(s) {
    const cfg = this.levels[s.level - 1];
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
      return { left, right, answer, type: answer, needsAnswer: true, prompt: '⚖️ Bên nào nặng hơn?' };
    }
    return { left: [5], right: [3], answer: 'left', type: 'left', needsAnswer: true, prompt: '⚖️ Bên nào nặng hơn?' };
  },

  buttons(s) {
    const cfg = this.levels[s.level - 1];
    const list = [{ value: 'left', html: '◀', key: 'ArrowLeft', cls: 'diff', label: 'Trái' }];
    if (cfg.equal) list.push({ value: 'equal', html: '=', key: 'ArrowDown', cls: 'swatch', label: 'Bằng' });
    list.push({ value: 'right', html: '▶', key: 'ArrowRight', cls: 'same', label: 'Phải' });
    return list;
  },

  check: (trial, answer) => answer === trial.answer,
  hint: (t) => `Trái ${sum(t.left)} ký · Phải ${sum(t.right)} ký`,
  resultText: (r, t) => `${r.result === 'correct' ? '✓' : '✗'}  ${sum(t.left)} ${sum(t.left) > sum(t.right) ? '>' : sum(t.left) < sum(t.right) ? '<' : '='} ${sum(t.right)}${r.points ? `  +${r.points}` : ''}`,
};

export const total = sum;
