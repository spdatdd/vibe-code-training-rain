// Logic Luật Bí Mật (kiểu phân loại thẻ Wisconsin): xếp thẻ mới vào 1 trong 3 thẻ mẫu theo một luật ẩn
// (màu, hình hoặc số lượng). Chỉ biết đúng/sai; sau vài lần đúng liên tiếp luật tự đổi, không báo trước.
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
  title: tr('Secret Rule', 'Luật Ẩn'),
  howto: [
    tr('Put each new card under one of the <b>three cards</b> on top: press 1, 2 or 3.', 'Xếp mỗi thẻ mới vào dưới một trong <b>ba thẻ</b> phía trên: bấm 1, 2 hoặc 3.'),
    tr('There is a <b>secret rule</b>: match by color, by shape, or by how many. You only hear ✓ or ✗, so work it out!', 'Có một <b>luật ẩn</b>: ghép theo màu, theo hình, hoặc theo số lượng. Bạn chỉ thấy ✓ hay ✗, hãy tự đoán ra!'),
    tr('After a few right answers the rule <b>changes without warning</b>. When you get ✗, try another rule.', 'Sau vài lần đúng, luật <b>đổi mà không báo trước</b>. Khi gặp ✗, hãy thử luật khác.'),
  ],
  // run: số lần đúng liên tiếp trước khi đổi luật
  levels: [8, 7, 6, 6, 5, 5, 4, 4, 3, 3].map((run) => ({ run, responseMs: 9000 })),
  config: { durationSec: 90 },

  init(s) { s.rule = 'color'; s.run = 0; s.firstP = null; },

  makeTrial(s) {
    const cfg = this.levels[s.level - 1];
    const last = s.trials.at(-1);
    if (last) s.run = last.result === 'correct' ? s.run + 1 : 0;
    // Thẻ đầu tiên chưa có gợi ý nào → luật lấy theo cách người chơi vừa xếp
    if (s.firstP && last && last.answer !== null) { s.rule = DIMS[s.firstP.indexOf(last.answer)]; s.firstP = null; }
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
    const first = !s.trials.some((t) => t.answer !== null);
    s.firstP = first ? p : null;
    return { card, p, rule: s.rule, answer, first, type: switched ? 'switch' : 'stay', needsAnswer: true, prompt: tr('🃏 Which pile? 1 · 2 · 3', '🃏 Xếp vào chồng nào? 1 · 2 · 3') };
  },
  buttons: () => [0, 1, 2].map((i) => ({ value: i, html: String(i + 1), key: String(i + 1), cls: 'swatch' })),
  check(t, a) {
    // Thẻ đầu: xếp chồng nào cũng đúng, luật = thuộc tính khớp với chồng đó
    if (t.first) { t.rule = DIMS[t.p.indexOf(a)]; return true; }
    if (a === t.answer) return true;
    // Thẻ đầu sau khi luật đổi ngầm: chưa thể biết → không tính sai, chỉ báo luật đã đổi
    return t.type === 'switch' ? 'free' : false;
  },
  hint: (t) => tr(`The rule was ${DIM_NAME[t.rule]}.`, `Luật là ${DIM_NAME[t.rule]}.`),
  resultText: (r) => (r.result === 'correct' ? `✓ +${r.points}`
    : r.result === 'free' ? tr('🔀 The rule changed! Try another rule', '🔀 Luật vừa đổi! Thử luật khác')
      : tr('✗ Try another rule', '✗ Thử luật khác')),
  extraStat(s) {
    const n = s.trials.filter((t) => t.type === 'switch').length;
    return { icon: '🔀', label: tr('Rule changes found', 'Lần đổi luật'), value: n };
  },
};
