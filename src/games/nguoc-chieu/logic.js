// Logic Ngày Ngược (đảo phản ứng): khung XANH → bấm ĐÚNG hướng mũi tên; khung CAM → bấm hướng NGƯỢC lại.
import { levelCfg } from '../../core/engine.js';
// Cấp 6+: có cả lên/xuống.
import { pick } from '../../core/draw2d.js';
import { tr } from '../../core/i18n.js';

const DIR_VI = { left: 'trái', right: 'phải', up: 'lên', down: 'xuống' };
export const OPP = { left: 'right', right: 'left', up: 'down', down: 'up' };

export const oppositeGame = {
  key: 'nguoc-chieu',
  title: tr('Opposite Day', 'Ngược Chiều'),
  howto: [
    tr('An arrow appears inside a frame.', 'Một mũi tên hiện trong khung.'),
    tr('<b>Green</b> frame 🟩: press the <b>same</b> way the arrow points.', 'Khung <b>xanh</b> 🟩: bấm <b>cùng</b> hướng mũi tên chỉ.'),
    tr('<b>Orange</b> frame 🟧: press the <b>opposite</b> way. Later the arrow can point up or down too.', 'Khung <b>cam</b> 🟧: bấm hướng <b>ngược lại</b>. Về sau mũi tên còn chỉ lên hoặc xuống.'),
  ],
  levels: [
    { opp: 0.35, four: false, responseMs: 2700 }, { opp: 0.45, four: false, responseMs: 2400 },
    { opp: 0.5, four: false, responseMs: 2100 }, { opp: 0.5, four: false, responseMs: 1800 },
    { opp: 0.35, four: true, responseMs: 2800 }, { opp: 0.45, four: true, responseMs: 2500 },
    { opp: 0.5, four: true, responseMs: 2200 }, { opp: 0.5, four: true, responseMs: 1900 },
    { opp: 0.55, four: true, responseMs: 1700 }, { opp: 0.6, four: true, responseMs: 1500 },
  ],

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    const dir = pick(s.rnd, cfg.four ? ['left', 'right', 'up', 'down'] : ['left', 'right']);
    const opp = s.rnd() < cfg.opp;
    return { dir, opp, four: cfg.four, answer: opp ? OPP[dir] : dir, type: opp ? 'opp' : 'same', needsAnswer: true, prompt: opp ? tr('🟧 Opposite!', '🟧 Ngược lại!') : tr('🟩 Same way', '🟩 Cùng hướng') };
  },
  buttons(s, t) {
    const four = t?.four ?? levelCfg(this, s).four;
    const b = (value, html, key, label) => ({ value, html, key, cls: 'swatch', label });
    return four
      ? [b('left', '←', 'ArrowLeft', tr('Left', 'Trái')), b('up', '↑', 'ArrowUp', tr('Up', 'Lên')), b('down', '↓', 'ArrowDown', tr('Down', 'Xuống')), b('right', '→', 'ArrowRight', tr('Right', 'Phải'))]
      : [b('left', '←', 'ArrowLeft', tr('Left', 'Trái')), b('right', '→', 'ArrowRight', tr('Right', 'Phải'))];
  },
  check: (t, a) => a === t.answer,
  hint: (t) => (t.opp ? tr(`Orange frame: press the opposite way (${t.answer}).`, `Khung cam: bấm hướng ngược lại (${DIR_VI[t.answer]}).`) : tr(`Green frame: press the same way (${t.answer}).`, `Khung xanh: bấm cùng hướng (${DIR_VI[t.answer]}).`)),
};
