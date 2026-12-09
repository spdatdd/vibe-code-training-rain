// Logic Đàn Chim Sẻ (subitizing): hai cành lóe lên có chim, chọn cành NHIỀU chim hơn.
import { levelCfg } from '../../core/engine.js';
import { tr } from '../../core/i18n.js';

export const birdGame = {
  key: 'chim-se',
  title: tr('Sparrow Count', 'Đàn Chim Sẻ'),
  subtitle: tr('Trains processing speed · 60 seconds', 'Rèn luyện tốc độ xử lý · 60 giây'),
  howto: [
    tr('Sparrows perch on two branches for a moment, then fly away.', 'Chim sẻ đậu trên hai cành cây trong chốc lát rồi bay đi.'),
    tr('Which branch has <b>more birds</b>? Tap that branch, or press <b>◀ Left</b> / <b>Right ▶</b> (← → keys).', 'Cành nào <b>nhiều chim hơn</b>? Chạm vào cành đó, hoặc bấm <b>◀ Trái</b> / <b>Phải ▶</b> (phím ← →).'),
    tr('No need to count each bird; a quick look is enough.', 'Không cần đếm từng con, nhìn nhanh là đủ.'),
  ],
  // số chim ít nhất–nhiều nhất trên cành ít hơn, chênh lệch, thời gian chim đậu, thời gian trả lời
  levels: [
    { min: 2, max: 4, diff: 2, showMs: 1400, responseMs: 4500 },
    { min: 2, max: 5, diff: 2, showMs: 1200, responseMs: 4000 },
    { min: 3, max: 6, diff: 2, showMs: 1000, responseMs: 3500 },
    { min: 3, max: 6, diff: 1, showMs: 1000, responseMs: 3500 },
    { min: 4, max: 7, diff: 1, showMs: 900, responseMs: 3000 },
    { min: 4, max: 8, diff: 1, showMs: 800, responseMs: 3000 },
    { min: 5, max: 9, diff: 1, showMs: 700, responseMs: 2800 },
    { min: 6, max: 10, diff: 1, showMs: 600, responseMs: 2500 },
    { min: 7, max: 11, diff: 1, showMs: 500, responseMs: 2500 },
    { min: 8, max: 12, diff: 1, showMs: 420, responseMs: 2300 },
  ],

  init(s) { s.answers = []; },

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    const few = cfg.min + Math.floor(s.rnd() * (cfg.max - cfg.min + 1));
    let answer = s.rnd() < 0.5 ? 'left' : 'right';
    const recent = s.answers.slice(-3);
    if (recent.length === 3 && recent.every((a) => a === answer)) answer = answer === 'left' ? 'right' : 'left';
    s.answers.push(answer);
    const many = few + cfg.diff;
    const [left, right] = answer === 'left' ? [many, few] : [few, many];
    return { left, right, answer, showMs: cfg.showMs, type: cfg.diff === 1 ? 'close' : 'easy',
      needsAnswer: true, prompt: tr('🐦 Which branch has more?', '🐦 Cành nào nhiều hơn?') };
  },

  buttons() {
    return [
      { value: 'left', html: '◀', key: 'ArrowLeft', cls: 'diff', label: tr('Left', 'Trái') },
      { value: 'right', html: '▶', key: 'ArrowRight', cls: 'same', label: tr('Right', 'Phải') },
    ];
  },

  check: (trial, answer) => answer === trial.answer,
  hint: (t) => `◀ ${t.left} 🐦 · ${t.right} 🐦 ▶`,
};
