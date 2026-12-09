// Logic Cái Gì Đổi (change detection): xem bảng đồ vật, bảng tắt thoáng chốc, hiện lại với MỘT món đã đổi.
import { levelCfg } from '../../core/engine.js';
// Chạm vào món đã đổi (đổi màu, đổi hình, hoặc biến mất / xuất hiện).
import { pick, shuffle, sample, COLORS } from '../../core/draw2d.js';
import { tr } from '../../core/i18n.js';

const SH = ['circle', 'square', 'triangle', 'star', 'heart', 'diamond', 'hexagon'];

export const changeGame = {
  key: 'doi-khac',
  title: tr('What Changed?', 'Cái Gì Đổi?'),
  howto: [
    tr('Look at the shapes on the board. It goes blank for a moment, then comes back.', 'Nhìn các hình trên bảng. Bảng trống đi một lát rồi hiện lại.'),
    tr('<b>One thing changed</b>: its color, its shape, or it vanished/appeared.', '<b>Có một thứ thay đổi</b>: đổi màu, đổi dạng, hoặc biến mất/xuất hiện.'),
    tr('<b>Tap the spot</b> that changed.', '<b>Chạm vào chỗ</b> đã thay đổi.'),
  ],
  // n: số món; view: ms xem; gap: ms bảng trống
  levels: [
    { n: 5, view: 2100, gap: 400 }, { n: 6, view: 2000, gap: 400 }, { n: 7, view: 2000, gap: 500 },
    { n: 8, view: 1900, gap: 500 }, { n: 9, view: 1800, gap: 600 }, { n: 10, view: 1700, gap: 600 },
    { n: 11, view: 1600, gap: 700 }, { n: 12, view: 1500, gap: 700 }, { n: 14, view: 1400, gap: 800 },
    { n: 16, view: 1300, gap: 900 },
  ].map((l) => ({ ...l, responseMs: 7000 })),
  config: { durationSec: 90 },

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    const slots = sample(s.rnd, Array.from({ length: 20 }, (_, i) => i), cfg.n + 1); // 5×4 chỗ
    const before = slots.slice(0, cfg.n).map((slot) => ({ slot, shape: pick(s.rnd, SH), color: pick(s.rnd, COLORS).hex }));
    const after = before.map((x) => ({ ...x }));
    const kind = pick(s.rnd, ['color', 'shape', 'gone', 'new']);
    let target;
    if (kind === 'new') {
      target = slots[cfg.n];
      after.push({ slot: target, shape: pick(s.rnd, SH), color: pick(s.rnd, COLORS).hex });
    } else {
      const k = Math.floor(s.rnd() * cfg.n);
      target = before[k].slot;
      if (kind === 'gone') after.splice(k, 1);
      if (kind === 'color') after[k].color = pick(s.rnd, COLORS.filter((c) => c.hex !== before[k].color)).hex;
      if (kind === 'shape') after[k].shape = pick(s.rnd, SH.filter((x) => x !== before[k].shape));
    }
    return { before: shuffle(s.rnd, before), after, kind, view: cfg.view, gap: cfg.gap, answer: target, type: kind, needsAnswer: true, prompt: tr('👀 Look closely…', '👀 Nhìn kỹ…') };
  },
  check: (t, a) => a === t.answer,
  hint: (t) => ({ color: tr('A shape changed color.', 'Một hình đã đổi màu.'), shape: tr('A shape changed into another shape.', 'Một hình đã đổi sang dạng khác.'), gone: tr('A shape disappeared.', 'Một hình đã biến mất.'), new: tr('A new shape appeared.', 'Một hình mới xuất hiện.') }[t.kind]),
};
