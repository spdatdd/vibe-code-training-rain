// Logic Chén Trà (self-ordered pointing): mỗi lượt chọn một chén CHƯA chọn trong vòng này;
import { levelCfg } from '../../core/engine.js';
// sau mỗi lần chọn các chén đổi chỗ. Chọn đủ hết = xong vòng; chọn trùng = vòng mới.
import { shuffle, COLORS } from '../../core/draw2d.js';
import { tr } from '../../core/i18n.js';

// Hoạ tiết riêng của từng chén: màu + hình
const PATTERNS = [
  ['red', 'circle'], ['blue', 'star'], ['green', 'heart'], ['yellow', 'diamond'], ['purple', 'square'],
  ['orange', 'triangle'], ['blue', 'hexagon'], ['red', 'cross'], ['green', 'star'], ['purple', 'circle'],
].map(([c, sh]) => ({ color: COLORS.find((x) => x.name === c).hex, shape: sh }));

export const cupGame = {
  key: 'chen-tra',
  title: tr('Pick a New Cup', 'Chọn Chén Mới'),
  howto: [
    tr('Each cup has its own pattern. <b>Tap one cup.</b>', 'Mỗi chén trà có hoạ tiết riêng. <b>Chạm một chén.</b>'),
    tr('The cups then <b>swap places</b>. Tap a cup you have <b>not picked yet</b> in this round.', 'Sau đó các chén <b>đổi chỗ</b>. Chạm một chén <b>chưa chọn</b> trong vòng này.'),
    tr('Pick every cup once to finish the round. Picking the same cup twice starts a new round.', 'Chọn đủ mỗi chén một lần là xong vòng. Chọn trùng chén thì bắt đầu vòng mới.'),
  ],
  levels: [[4, 9000], [5, 9000], [6, 9000], [7, 9000], [7, 7000], [8, 9000], [8, 7000], [9, 9000], [10, 9000], [10, 7000]].map(([n, responseMs]) => ({ n, responseMs })),
  config: { durationSec: 90, upAfter: 4 },

  init(s) { s.round = { n: 0, picked: [] }; },

  makeTrial(s) {
    const n = levelCfg(this, s).n;
    const last = s.trials.at(-1);
    // Cập nhật vòng theo lượt trước (cần biết người chơi đã chọn gì)
    if (last && s.round.lastTrial) {
      if (last.result === 'correct') s.round.picked.push(last.answer);
      else if (last.result === 'wrong') s.round.picked = []; // hết giờ: giữ nguyên vòng
    }
    if (s.round.n !== n || s.round.picked.length >= s.round.n) s.round = { n, picked: [] };
    const cups = shuffle(s.rnd, Array.from({ length: n }, (_, i) => i));
    s.round.lastTrial = true;
    return {
      n, cups, picked: [...s.round.picked], patterns: PATTERNS,
      type: s.round.picked.length ? 'later' : 'first', needsAnswer: true,
      prompt: tr(`☕ A new cup · ${s.round.picked.length}/${n}`, `☕ Chén mới · ${s.round.picked.length}/${n}`),
    };
  },
  check: (t, a) => !t.picked.includes(a),
  hint: () => tr('You already picked that cup this round.', 'Chén này bạn đã chọn trong vòng này rồi.'),
  resultText: (r, t) => (r.result === 'correct' ? (t.picked.length + 1 === t.n ? tr(`🎉 Round done! +${r.points}`, `🎉 Xong vòng! +${r.points}`) : `✓ +${r.points}`) : tr('✗ Picked before · new round', '✗ Chọn trùng · vòng mới')),
};
export { PATTERNS };
