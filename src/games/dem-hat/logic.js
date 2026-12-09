// Logic Đếm Hạt (chú ý duy trì + đếm): hạt cườm rơi từng hạt xuống sợi dây — đếm số hạt ĐỎ.
import { levelCfg } from '../../core/engine.js';
// Cấp cao: rơi nhanh hơn, dài hơn và có hạt CAM/HỒNG dễ nhầm với đỏ.
import { rint, shuffle } from '../../core/draw2d.js';
import { tr } from '../../core/i18n.js';

export const beadGame = {
  key: 'dem-hat',
  title: tr('Bead Counter', 'Đếm Hạt Cườm'),
  howto: [
    tr('Beads drop onto a string <b>one by one</b>.', 'Hạt cườm rơi vào sợi dây <b>từng hạt một</b>.'),
    tr('Count only the <b>red</b> beads 🔴. When they stop, pick how many.', 'Chỉ đếm hạt màu <b>đỏ</b> 🔴. Khi hết, chọn số lượng.'),
    tr('Later, beads come faster and some are <b>orange or pink</b>. Don\'t count those!', 'Về sau hạt rơi nhanh hơn và có hạt <b>cam hoặc hồng</b>. Đừng đếm những hạt đó!'),
  ],
  // n: tổng số hạt; red: [ít, nhiều]; ms: thời gian mỗi hạt; lure: có hạt dễ nhầm
  levels: [
    { n: 8, red: [3, 5], ms: 700, lure: false }, { n: 9, red: [3, 6], ms: 620, lure: false },
    { n: 10, red: [3, 6], ms: 560, lure: true }, { n: 11, red: [4, 7], ms: 520, lure: true },
    { n: 12, red: [4, 8], ms: 480, lure: true }, { n: 13, red: [5, 8], ms: 440, lure: true },
    { n: 14, red: [5, 9], ms: 400, lure: true }, { n: 15, red: [6, 10], ms: 360, lure: true },
    { n: 16, red: [6, 11], ms: 320, lure: true }, { n: 17, red: [7, 12], ms: 280, lure: true },
  ].map((l) => ({ ...l, responseMs: 7000 })),
  config: { durationSec: 90 },

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    const red = rint(s.rnd, cfg.red[0], cfg.red[1]);
    const others = cfg.lure ? ['#1e88e5', '#43a047', '#fb8c00', '#ec7fa9', '#fdd835'] : ['#1e88e5', '#43a047', '#fdd835'];
    const beads = shuffle(s.rnd, [...Array(red).fill('red'), ...Array.from({ length: cfg.n - red }, (_, i) => others[(i + rint(s.rnd, 0, 4)) % others.length])]);
    // 4 lựa chọn liên tiếp chứa đáp án ở vị trí ngẫu nhiên
    const lo = Math.max(0, red - rint(s.rnd, 0, 3));
    const options = [lo, lo + 1, lo + 2, lo + 3];
    return { beads, ms: cfg.ms, answer: red, options, needsAnswer: true, prompt: tr('🔴 Count the red beads', '🔴 Đếm hạt đỏ') };
  },
  buttons: (s, t) => t.options.map((n, i) => ({ value: n, html: String(n), key: String(i + 1), cls: 'swatch' })),
  check: (t, a) => (a === t.answer ? true : Math.abs(a - t.answer) === 1 && t.beads.length >= 10 ? 'partial' : false),
  hint: (t) => tr(`There were ${t.answer} red beads.`, `Có ${t.answer} hạt đỏ.`),
  resultText: (r, t) => `${r.result === 'correct' ? '✓' : r.result === 'partial' ? '≈' : '✗'} ${t.answer} 🔴${r.points ? ` +${r.points}` : ''}`,
};
