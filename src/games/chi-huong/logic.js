// Logic Hướng Hay Chỗ (Stroop không gian + đổi luật): mũi tên nằm ở nửa trái/phải và chỉ trái/phải.
// 🧭 = trả lời theo HƯỚNG mũi tên; 📍 = trả lời theo CHỖ mũi tên đứng.
import { rint } from '../../core/draw2d.js';

export const wayGame = {
  key: 'chi-huong',
  title: 'Point or Place',
  howto: [
    'An arrow appears on the left or right side of the board, pointing left or right.',
    '🧭 <b>Way</b> (blue sign): press the way the arrow <b>points</b>.',
    '📍 <b>Place</b> (orange sign): press the <b>side</b> the arrow is on. ◀ / ▶ or arrow keys.',
  ],
  // block: số lượt giữ một luật (0 = ngẫu nhiên theo p); conflict: tỉ lệ hướng ≠ chỗ
  levels: [
    { block: 99, conflict: 0.4, responseMs: 3000 }, { block: 8, conflict: 0.5, responseMs: 3000 },
    { block: 6, conflict: 0.6, responseMs: 2800 }, { block: 4, conflict: 0.6, responseMs: 2700 },
    { block: 0, p: 0.3, conflict: 0.6, responseMs: 2700 }, { block: 0, p: 0.4, conflict: 0.7, responseMs: 2500 },
    { block: 0, p: 0.5, conflict: 0.7, responseMs: 2400 }, { block: 0, p: 0.5, conflict: 0.8, responseMs: 2200 },
    { block: 0, p: 0.5, conflict: 0.8, responseMs: 2000 }, { block: 0, p: 0.5, conflict: 0.9, responseMs: 1800 },
  ],

  init(s) { s.rule = 'way'; s.count = 0; },

  makeTrial(s) {
    const cfg = this.levels[s.level - 1];
    const swap = s.count > 0 && (cfg.block ? s.count >= cfg.block : s.rnd() < cfg.p);
    if (swap) { s.rule = s.rule === 'way' ? 'place' : 'way'; s.count = 0; }
    s.count++;
    const side = rint(s.rnd, 0, 1) ? 'right' : 'left';
    const dir = s.rnd() < cfg.conflict ? (side === 'left' ? 'right' : 'left') : side;
    return {
      side, dir, rule: s.rule, answer: s.rule === 'way' ? dir : side, type: swap ? 'switch' : 'repeat',
      needsAnswer: true, prompt: s.rule === 'way' ? '🧭 Which way does it point?' : '📍 Which side is it on?',
    };
  },
  buttons: () => [
    { value: 'left', html: '◀', key: 'ArrowLeft', cls: 'diff', label: 'Left' },
    { value: 'right', html: '▶', key: 'ArrowRight', cls: 'same', label: 'Right' },
  ],
  check: (t, a) => a === t.answer,
  hint: (t) => (t.rule === 'way' ? `It pointed ${t.dir}.` : `It was on the ${t.side} side.`),
};
