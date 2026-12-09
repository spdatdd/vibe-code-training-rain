// Logic Đá Qua Suối (Corsi): các hòn đá sáng lần lượt; chạm lại đúng thứ tự.
import { levelCfg } from '../../core/engine.js';
import { rint } from '../../core/draw2d.js';
import { tr } from '../../core/i18n.js';

// Vị trí 9 hòn đá (tỉ lệ bảng), rải không đều để khó nhớ theo hàng
export const STONES = [
  [0.14, 0.22], [0.38, 0.14], [0.66, 0.2], [0.88, 0.3], [0.24, 0.5],
  [0.52, 0.44], [0.78, 0.6], [0.12, 0.8], [0.44, 0.78], [0.7, 0.86],
].slice(0, 10);

export const stoneGame = {
  key: 'buoc-da',
  title: tr('Stepping Stones', 'Đá Qua Suối'),
  howto: [
    tr('Stones across the stream light up <b>one after another</b>.', 'Các hòn đá qua suối sáng lên <b>lần lượt</b>.'),
    tr('Then <b>tap the same stones in the same order</b>.', 'Rồi <b>chạm lại đúng những hòn đá đó theo đúng thứ tự</b>.'),
    tr('The path gets longer as you improve. One misstep still gets half points.', 'Lối đi dài dần khi bạn giỏi lên. Sai một bước vẫn được nửa điểm.'),
  ],
  levels: [[3, 700], [4, 700], [4, 480], [5, 650], [5, 460], [6, 600], [6, 440], [7, 550], [7, 420], [8, 500]].map(([len, ms]) => ({ len, ms })),
  config: { maxTrials: 10, upAfter: 1, downAfter: 2, practice: 1 },

  makeTrial(s) {
    const { len, ms } = levelCfg(this, s);
    const seq = [];
    while (seq.length < len) {
      const i = rint(s.rnd, 0, STONES.length - 1);
      if (!seq.includes(i)) seq.push(i);
    }
    return { seq, ms, answer: seq, needsAnswer: true, prompt: tr('👀 Watch the path', '👀 Xem lối đi') };
  },
  check(t, a) {
    if (a.length !== t.seq.length) return false;
    const right = a.filter((x, i) => x === t.seq[i]).length;
    return right === a.length ? true : right === a.length - 1 && a.length >= 3 ? 'partial' : false;
  },
  points: (t, a, s, res) => Math.round(t.seq.length * 8 * s.level * (res === 'partial' ? 0.5 : 1)),
  hint: () => tr('Follow the stones in the order they lit up.', 'Chạm theo thứ tự các hòn đá đã sáng.'),
  extraStat: (s) => ({ icon: '🪨', label: tr('Longest path', 'Lối dài nhất'), value: Math.max(0, ...s.trials.filter((t) => t.result === 'correct').map((t) => t.answer.length)) }),
};
