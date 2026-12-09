// Logic Xếp Thẻ Theo Luật (kiểu phân loại thẻ Wisconsin): xếp thẻ mới vào 1 trong 3 thẻ mẫu theo một luật
import { levelCfg } from '../../core/engine.js';
// (màu, hình hoặc số lượng). Luật hiện trên bảng; sau vài lần đúng liên tiếp luật đổi (chữ luật đổi theo).
import { shuffle, COLORS } from '../../core/draw2d.js';
import { tr } from '../../core/i18n.js';

const DIMS = ['color', 'shape', 'count'];
export const REFS = [
  { color: COLORS[0].hex, shape: 'circle', count: 1 },
  { color: COLORS[1].hex, shape: 'star', count: 2 },
  { color: COLORS[2].hex, shape: 'triangle', count: 3 },
];
export const DIM_NAME = { color: tr('COLOR', 'MÀU'), shape: tr('SHAPE', 'HÌNH'), count: tr('NUMBER', 'SỐ LƯỢNG') };

export const ruleGame = {
  key: 'luat-an',
  title: tr('Sort by Rule', 'Xếp Thẻ Theo Luật'),
  howto: [
    tr('Put each new card under one of the <b>three cards</b> on top: tap that card or press 1, 2 or 3.', 'Xếp mỗi thẻ mới vào dưới một trong <b>ba thẻ</b> phía trên: chạm vào thẻ đó hoặc bấm 1, 2, 3.'),
    tr('Follow the <b>rule</b> shown on the board: match by color, by shape, or by how many.', 'Làm theo <b>luật</b> ghi trên bảng: ghép theo màu, theo hình, hoặc theo số lượng.'),
    tr('After a few right answers the rule <b>changes</b>. Keep an eye on it!', 'Sau vài lần đúng, luật sẽ <b>đổi</b>. Nhớ để ý luật mới!'),
  ],  // run: số lần đúng liên tiếp trước khi đổi luật
  levels: [[6, 8000], [5, 7000], [4, 6500], [4, 5500], [3, 5000], [3, 4500], [2, 4500], [2, 4000], [2, 3500], [2, 3000]].map(([run, responseMs]) => ({ run, responseMs })),
  config: { durationSec: 90 },

  init(s) { s.rule = 'color'; s.run = 0; },

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    const last = s.trials.at(-1);
    if (last) s.run = last.result === 'correct' ? s.run + 1 : 0;
    let switched = false;
    if (s.run >= cfg.run) {
      s.rule = shuffle(s.rnd, DIMS.filter((d) => d !== s.rule))[0];
      s.run = 0;
      switched = true;
    }
    // Mỗi thuộc tính của thẻ khớp với một thẻ mẫu KHÁC nhau → luật nào cũng ra một chỗ khác
    const p = shuffle(s.rnd, [0, 1, 2]);
    const card = { color: REFS[p[0]].color, shape: REFS[p[1]].shape, count: REFS[p[2]].count };
    const answer = p[DIMS.indexOf(s.rule)];
    return { card, rule: s.rule, answer, type: switched ? 'switch' : 'stay', needsAnswer: true, prompt: tr('🃏 Which pile? 1 · 2 · 3', '🃏 Xếp vào chồng nào? 1 · 2 · 3') };
  },
  buttons: () => [0, 1, 2].map((i) => ({ value: i, html: String(i + 1), key: String(i + 1), cls: 'swatch' })),
  check: (t, a) => a === t.answer,
  hint: (t) => tr(`The rule was ${DIM_NAME[t.rule]}.`, `Luật là ${DIM_NAME[t.rule]}.`),
  resultText: (r) => (r.result === 'correct' ? `✓ +${r.points}` : tr('✗ Check the rule', '✗ Xem lại luật')),
  extraStat(s) {
    const n = s.trials.filter((t) => t.type === 'switch').length;
    return { icon: '🔀', label: tr('Rule changes found', 'Lần đổi luật'), value: n };
  },
};
