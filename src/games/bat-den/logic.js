// Logic Bật Đèn (phản xạ lựa chọn): một bóng đèn sáng VÀNG — bấm đúng số của bóng đó thật nhanh.
// Cấp cao có thêm bóng sáng XANH để đánh lạc hướng (bỏ qua).
import { rint } from '../../core/draw2d.js';

export const lampGame = {
  key: 'bat-den',
  title: 'Light Switch',
  howto: [
    'A row of light bulbs. One bulb lights up <b>yellow</b>.',
    'Press its <b>number</b> (button or keyboard 1–6) as fast as you can.',
    'Later a <b>blue</b> bulb may light up too. Ignore it: only yellow counts.',
  ],
  levels: [
    { n: 2, decoy: 0, responseMs: 2500 }, { n: 3, decoy: 0, responseMs: 2300 }, { n: 3, decoy: 0, responseMs: 1900 },
    { n: 4, decoy: 0, responseMs: 1900 }, { n: 4, decoy: 0.5, responseMs: 2000 }, { n: 4, decoy: 0.7, responseMs: 1800 },
    { n: 5, decoy: 0.6, responseMs: 1900 }, { n: 5, decoy: 0.8, responseMs: 1700 }, { n: 6, decoy: 0.8, responseMs: 1700 },
    { n: 6, decoy: 1, responseMs: 1500 },
  ],

  makeTrial(s) {
    const cfg = this.levels[s.level - 1];
    let lit;
    do lit = rint(s.rnd, 0, cfg.n - 1); while (lit === s.lastLit && cfg.n > 2 && s.rnd() < 0.7);
    s.lastLit = lit;
    let decoy = -1;
    if (s.rnd() < cfg.decoy) do decoy = rint(s.rnd, 0, cfg.n - 1); while (decoy === lit);
    return { n: cfg.n, lit, decoy, answer: lit, type: decoy >= 0 ? 'decoy' : 'plain', needsAnswer: true, prompt: '💡 Which bulb is yellow?' };
  },
  buttons(s, t) {
    return Array.from({ length: t?.n ?? this.levels[s.level - 1].n }, (_, i) => ({ value: i, html: String(i + 1), key: String(i + 1), cls: 'swatch' }));
  },
  check: (t, a) => a === t.answer,
  hint: (t) => `The yellow bulb was number ${t.lit + 1}.`,
};
