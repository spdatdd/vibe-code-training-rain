// Logic Tìm Hình Lạ (oddball search): cả lưới giống nhau, chỉ một hình khác — chạm vào nó thật nhanh.
import { levelCfg } from '../../core/engine.js';
import { rint, pick, SHAPES } from '../../core/draw2d.js';
import { tr } from '../../core/i18n.js';

export const oddGame = {
  key: 'khac-biet',
  title: tr('Odd One Out', 'Tìm Hình Lạ'),
  howto: [
    tr('The board fills with matching shapes. <b>One</b> of them is different.', 'Bảng đầy những hình giống nhau. Chỉ <b>một</b> hình khác.'),
    tr('<b>Tap the odd one</b> as fast as you can.', '<b>Chạm vào hình lạ</b> thật nhanh.'),
    tr('At first the shape is different; later only the <b>shade of color</b> or the <b>size</b> changes slightly.', 'Lúc đầu hình lạ khác dạng; về sau chỉ khác chút <b>sắc màu</b> hoặc <b>kích cỡ</b>.'),
  ],
  // diff: kiểu khác biệt; d: độ chênh (màu: độ hue; cỡ: tỉ lệ)
  levels: [
    { cols: 4, rows: 3, diff: 'shape', ms: 5000 }, { cols: 4, rows: 3, diff: 'hue', d: 60, ms: 5000 },
    { cols: 5, rows: 3, diff: 'hue', d: 45, ms: 5000 }, { cols: 5, rows: 4, diff: 'size', d: 0.75, ms: 5500 },
    { cols: 5, rows: 4, diff: 'hue', d: 32, ms: 5500 }, { cols: 6, rows: 4, diff: 'mix', d: 26, ms: 6000 },
    { cols: 6, rows: 4, diff: 'hue', d: 22, ms: 6000 }, { cols: 7, rows: 4, diff: 'mix', d: 18, ms: 6500 },
    { cols: 7, rows: 5, diff: 'hue', d: 15, ms: 7000 }, { cols: 7, rows: 5, diff: 'hue', d: 11, ms: 6500 },
  ],

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    let diff = cfg.diff;
    if (diff === 'mix') diff = pick(s.rnd, ['hue', 'size', 'rot']);
    const n = cfg.cols * cfg.rows;
    const shape = pick(s.rnd, ['circle', 'square', 'star', 'hexagon', 'heart', 'diamond']);
    if (diff === 'rot' && shape === 'circle') diff = 'hue'; // hình tròn xoay không thấy khác
    const hue = rint(s.rnd, 0, 359);
    return {
      cols: cfg.cols, rows: cfg.rows, shape, hue, diff, ms: cfg.ms,
      d: diff === 'size' ? (cfg.d ?? 0.8) : diff === 'rot' ? 0.5 : cfg.d,
      oddShape: pick(s.rnd, SHAPES.filter((x) => x !== shape && x !== 'cross')),
      sign: s.rnd() < 0.5 ? -1 : 1,
      answer: rint(s.rnd, 0, n - 1), type: diff, needsAnswer: true, prompt: tr('👆 Tap the odd one', '👆 Chạm hình lạ'),
    };
  },
  check: (t, a) => a === t.answer,
  hint: () => tr('Look for the one that is a little different, then tap it.', 'Tìm hình hơi khác một chút rồi chạm vào nó.'),
};
