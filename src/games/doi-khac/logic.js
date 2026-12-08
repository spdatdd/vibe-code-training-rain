// Logic Cái Gì Đổi (change detection): xem bảng đồ vật, bảng tắt thoáng chốc, hiện lại với MỘT món đã đổi.
// Chạm vào món đã đổi (đổi màu, đổi hình, hoặc biến mất / xuất hiện).
import { pick, shuffle, sample, COLORS } from '../../core/draw2d.js';

const SH = ['circle', 'square', 'triangle', 'star', 'heart', 'diamond', 'hexagon'];

export const changeGame = {
  key: 'doi-khac',
  title: 'What Changed?',
  howto: [
    'Look at the shapes on the board. It goes blank for a moment, then comes back.',
    '<b>One thing changed</b>: its color, its shape, or it vanished/appeared.',
    '<b>Tap the spot</b> that changed.',
  ],
  // n: số món; view: ms xem; gap: ms bảng trống
  levels: [
    { n: 4, view: 2200, gap: 300 }, { n: 5, view: 2100, gap: 400 }, { n: 6, view: 2000, gap: 400 },
    { n: 7, view: 2000, gap: 500 }, { n: 8, view: 1900, gap: 500 }, { n: 9, view: 1800, gap: 600 },
    { n: 10, view: 1700, gap: 600 }, { n: 11, view: 1600, gap: 700 }, { n: 12, view: 1500, gap: 700 },
    { n: 14, view: 1500, gap: 800 },
  ].map((l) => ({ ...l, responseMs: 7000 })),
  config: { durationSec: 90 },

  makeTrial(s) {
    const cfg = this.levels[s.level - 1];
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
    return { before: shuffle(s.rnd, before), after, kind, view: cfg.view, gap: cfg.gap, answer: target, type: kind, needsAnswer: true, prompt: '👀 Look closely…' };
  },
  check: (t, a) => a === t.answer,
  hint: (t) => ({ color: 'A shape changed color.', shape: 'A shape changed into another shape.', gone: 'A shape disappeared.', new: 'A new shape appeared.' }[t.kind]),
};
