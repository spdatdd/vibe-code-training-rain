// Logic Ngày Ngược (đảo phản ứng): khung XANH → bấm ĐÚNG hướng mũi tên; khung CAM → bấm hướng NGƯỢC lại.
// Cấp 6+: có cả lên/xuống.
import { pick } from '../../core/draw2d.js';

export const OPP = { left: 'right', right: 'left', up: 'down', down: 'up' };

export const oppositeGame = {
  key: 'nguoc-chieu',
  title: 'Opposite Day',
  howto: [
    'An arrow appears inside a frame.',
    '<b>Green</b> frame 🟩: press the <b>same</b> way the arrow points.',
    '<b>Orange</b> frame 🟧: press the <b>opposite</b> way. Later the arrow can point up or down too.',
  ],
  levels: [
    { opp: 0.25, four: false, responseMs: 3000 }, { opp: 0.35, four: false, responseMs: 2700 },
    { opp: 0.45, four: false, responseMs: 2400 }, { opp: 0.5, four: false, responseMs: 2100 },
    { opp: 0.5, four: false, responseMs: 1800 }, { opp: 0.35, four: true, responseMs: 3000 },
    { opp: 0.45, four: true, responseMs: 2700 }, { opp: 0.5, four: true, responseMs: 2400 },
    { opp: 0.5, four: true, responseMs: 2100 }, { opp: 0.5, four: true, responseMs: 1800 },
  ],

  makeTrial(s) {
    const cfg = this.levels[s.level - 1];
    const dir = pick(s.rnd, cfg.four ? ['left', 'right', 'up', 'down'] : ['left', 'right']);
    const opp = s.rnd() < cfg.opp;
    return { dir, opp, four: cfg.four, answer: opp ? OPP[dir] : dir, type: opp ? 'opp' : 'same', needsAnswer: true, prompt: opp ? '🟧 Opposite!' : '🟩 Same way' };
  },
  buttons(s, t) {
    const four = t?.four ?? this.levels[s.level - 1].four;
    const b = (value, html, key, label) => ({ value, html, key, cls: 'swatch', label });
    return four
      ? [b('left', '←', 'ArrowLeft', 'Left'), b('up', '↑', 'ArrowUp', 'Up'), b('down', '↓', 'ArrowDown', 'Down'), b('right', '→', 'ArrowRight', 'Right')]
      : [b('left', '←', 'ArrowLeft', 'Left'), b('right', '→', 'ArrowRight', 'Right')];
  },
  check: (t, a) => a === t.answer,
  hint: (t) => (t.opp ? `Orange frame: press the opposite way (${t.answer}).` : `Green frame: press the same way (${t.answer}).`),
};
