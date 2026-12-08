// Logic Luật Bí Mật (kiểu phân loại thẻ Wisconsin): xếp thẻ mới vào 1 trong 3 thẻ mẫu theo một luật ẩn
// (màu, hình hoặc số lượng). Chỉ biết đúng/sai; sau vài lần đúng liên tiếp luật tự đổi, không báo trước.
import { shuffle, COLORS } from '../../core/draw2d.js';

const DIMS = ['color', 'shape', 'count'];
export const REFS = [
  { color: COLORS[0].hex, shape: 'circle', count: 1 },
  { color: COLORS[1].hex, shape: 'star', count: 2 },
  { color: COLORS[2].hex, shape: 'triangle', count: 3 },
];
export const DIM_NAME = { color: 'COLOR', shape: 'SHAPE', count: 'NUMBER' };

export const ruleGame = {
  key: 'luat-an',
  title: 'Secret Rule',
  howto: [
    'Put each new card under one of the <b>three cards</b> on top: press 1, 2 or 3.',
    'There is a <b>secret rule</b>: match by color, by shape, or by how many. You only hear ✓ or ✗, so work it out!',
    'After a few right answers the rule <b>changes without warning</b>. When you get ✗, try another rule.',
  ],
  // run: số lần đúng liên tiếp trước khi đổi luật
  levels: [8, 7, 6, 6, 5, 5, 4, 4, 3, 3].map((run) => ({ run, responseMs: 9000 })),
  config: { durationSec: 90 },

  init(s) { s.rule = 'color'; s.run = 0; },

  makeTrial(s) {
    const cfg = this.levels[s.level - 1];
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
    return { card, rule: s.rule, answer, type: switched ? 'switch' : 'stay', needsAnswer: true, prompt: '🃏 Which pile? 1 · 2 · 3' };
  },
  buttons: () => [0, 1, 2].map((i) => ({ value: i, html: String(i + 1), key: String(i + 1), cls: 'swatch' })),
  check: (t, a) => a === t.answer,
  hint: (t) => `The rule was ${DIM_NAME[t.rule]}.`,
  resultText: (r) => (r.result === 'correct' ? `✓ +${r.points}` : '✗ Try another rule'),
  extraStat(s) {
    const n = s.trials.filter((t) => t.type === 'switch').length;
    return { icon: '🔀', label: 'Rule changes found', value: n };
  },
};
