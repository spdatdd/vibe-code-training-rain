// Logic Bật Đèn (phản xạ lựa chọn): một bóng đèn sáng VÀNG — bấm đúng số của bóng đó thật nhanh.
import { levelCfg } from '../../core/engine.js';
// Cấp cao có thêm bóng sáng XANH để đánh lạc hướng (bỏ qua).
import { rint } from '../../core/draw2d.js';
import { tr } from '../../core/i18n.js';

export const lampGame = {
  key: 'bat-den',
  title: tr('Light Switch', 'Bật Đèn'),
  howto: [
    tr('A row of light bulbs. One bulb lights up <b>yellow</b>.', 'Một hàng bóng đèn. Một bóng sáng màu <b>vàng</b>.'),
    tr('Tap <b>that bulb</b> (or its number button, keys 1–6) as fast as you can.', 'Chạm thẳng vào <b>bóng đó</b> (hoặc bấm nút số, phím 1–6) thật nhanh.'),
    tr('Later a <b>blue</b> bulb may light up too. Ignore it: only yellow counts.', 'Về sau có thể có thêm bóng sáng <b>xanh</b>. Bỏ qua nó: chỉ tính bóng vàng.'),
  ],
  levels: [
    { n: 3, decoy: 0, responseMs: 2200 }, { n: 3, decoy: 0.3, responseMs: 2000 }, { n: 4, decoy: 0.3, responseMs: 1900 },
    { n: 4, decoy: 0.6, responseMs: 1700 }, { n: 5, decoy: 0.5, responseMs: 1700 }, { n: 5, decoy: 0.8, responseMs: 1500 },
    { n: 6, decoy: 0.6, responseMs: 1500 }, { n: 6, decoy: 0.9, responseMs: 1350 }, { n: 6, decoy: 1, responseMs: 1200 },
    { n: 6, decoy: 1, responseMs: 1050 },
  ],

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    let lit;
    do lit = rint(s.rnd, 0, cfg.n - 1); while (lit === s.lastLit && cfg.n > 2 && s.rnd() < 0.7);
    s.lastLit = lit;
    let decoy = -1;
    if (s.rnd() < cfg.decoy) do decoy = rint(s.rnd, 0, cfg.n - 1); while (decoy === lit);
    return { n: cfg.n, lit, decoy, answer: lit, type: decoy >= 0 ? 'decoy' : 'plain', needsAnswer: true, prompt: tr('💡 Which bulb is yellow?', '💡 Bóng nào sáng vàng?') };
  },
  buttons(s, t) {
    return Array.from({ length: t?.n ?? levelCfg(this, s).n }, (_, i) => ({ value: i, html: String(i + 1), key: String(i + 1), cls: 'swatch' }));
  },
  check: (t, a) => a === t.answer,
  hint: (t) => tr(`The yellow bulb was number ${t.lit + 1}.`, `Bóng vàng là bóng số ${t.lit + 1}.`),
};
