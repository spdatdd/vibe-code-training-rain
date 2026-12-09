// Logic Hướng Hay Chỗ (Stroop không gian + đổi luật): mũi tên nằm ở nửa trái/phải và chỉ trái/phải.
import { levelCfg } from '../../core/engine.js';
// 🧭 = trả lời theo HƯỚNG mũi tên; 📍 = trả lời theo CHỖ mũi tên đứng.
import { rint } from '../../core/draw2d.js';
import { tr } from '../../core/i18n.js';

const DIR_VI = { left: 'trái', right: 'phải', up: 'lên', down: 'xuống' };

export const wayGame = {
  key: 'chi-huong',
  title: tr('Point or Place', 'Chỉ Hướng'),
  howto: [
    tr('An arrow appears on the left or right side of the board, pointing left or right.', 'Một mũi tên hiện ở bên trái hoặc bên phải bảng, chỉ sang trái hoặc phải.'),
    tr('🧭 <b>Way</b> (blue sign): press the way the arrow <b>points</b>.', '🧭 <b>Hướng</b> (biển xanh): bấm theo hướng mũi tên <b>chỉ</b>.'),
    tr('📍 <b>Place</b> (orange sign): press the <b>side</b> the arrow is on. ◀ / ▶ or arrow keys.', '📍 <b>Vị trí</b> (biển cam): bấm theo <b>bên</b> mà mũi tên nằm. ◀ / ▶ hoặc phím mũi tên.'),
  ],
  // block: số lượt giữ một luật (0 = ngẫu nhiên theo p); conflict: tỉ lệ hướng ≠ chỗ
  levels: [
    { block: 8, conflict: 0.5, responseMs: 2800 }, { block: 6, conflict: 0.6, responseMs: 2700 },
    { block: 4, conflict: 0.6, responseMs: 2500 }, { block: 0, p: 0.3, conflict: 0.6, responseMs: 2500 },
    { block: 0, p: 0.4, conflict: 0.7, responseMs: 2400 }, { block: 0, p: 0.5, conflict: 0.7, responseMs: 2200 },
    { block: 0, p: 0.5, conflict: 0.8, responseMs: 2000 }, { block: 0, p: 0.5, conflict: 0.85, responseMs: 1800 },
    { block: 0, p: 0.5, conflict: 0.9, responseMs: 1650 }, { block: 0, p: 0.5, conflict: 0.95, responseMs: 1500 },
  ],

  init(s) { s.rule = 'way'; s.count = 0; },

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    const swap = s.count > 0 && (cfg.block ? s.count >= cfg.block : s.rnd() < cfg.p);
    if (swap) { s.rule = s.rule === 'way' ? 'place' : 'way'; s.count = 0; }
    s.count++;
    const side = rint(s.rnd, 0, 1) ? 'right' : 'left';
    const dir = s.rnd() < cfg.conflict ? (side === 'left' ? 'right' : 'left') : side;
    return {
      side, dir, rule: s.rule, answer: s.rule === 'way' ? dir : side, type: swap ? 'switch' : 'repeat',
      needsAnswer: true, prompt: s.rule === 'way' ? tr('🧭 Which way does it point?', '🧭 Mũi tên chỉ hướng nào?') : tr('📍 Which side is it on?', '📍 Mũi tên nằm bên nào?'),
    };
  },
  buttons: () => [
    { value: 'left', html: '◀', key: 'ArrowLeft', cls: 'diff', label: tr('Left', 'Trái') },
    { value: 'right', html: '▶', key: 'ArrowRight', cls: 'same', label: tr('Right', 'Phải') },
  ],
  check: (t, a) => a === t.answer,
  hint: (t) => (t.rule === 'way' ? tr(`It pointed ${t.dir}.`, `Mũi tên chỉ sang ${DIR_VI[t.dir]}.`) : tr(`It was on the ${t.side} side.`, `Mũi tên nằm bên ${DIR_VI[t.side]}.`)),
};
