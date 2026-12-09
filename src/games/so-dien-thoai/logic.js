// Logic Số Điện Thoại (digit span): các chữ số hiện lần lượt, rồi bấm lại đúng thứ tự.
import { levelCfg } from '../../core/engine.js';
// Cấp 9–10: bấm theo thứ tự NGƯỢC.
import { rint } from '../../core/draw2d.js';
import { tr } from '../../core/i18n.js';

export const phoneGame = {
  key: 'so-dien-thoai',
  title: tr('Phone Numbers', 'Số Điện Thoại'),
  howto: [
    tr('Digits of a phone number appear <b>one at a time</b>.', 'Các chữ số của số điện thoại hiện <b>lần lượt từng số</b>.'),
    tr('Then type them back <b>in the same order</b> with the keypad (or keyboard).', 'Rồi bấm lại <b>đúng thứ tự</b> bằng bàn phím số (hoặc bàn phím).'),
    tr('At the top levels you type them <b>backwards</b>. One digit wrong still gets half points.', 'Ở cấp cao phải bấm <b>ngược lại</b>. Sai một số vẫn được nửa điểm.'),
  ],
  levels: [
    { len: 4 }, { len: 5 }, { len: 6 }, { len: 4, back: true }, { len: 7 }, { len: 5, back: true }, { len: 8 },
    { len: 6, back: true }, { len: 9 }, { len: 7, back: true },
  ],
  config: { maxTrials: 10, upAfter: 1, downAfter: 2, practice: 1 },

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    const digits = [];
    while (digits.length < cfg.len) {
      const d = rint(s.rnd, 0, 9);
      if (d !== digits.at(-1)) digits.push(d); // không lặp liền nhau cho dễ thấy
    }
    const answer = (cfg.back ? [...digits].reverse() : digits).join('');
    return { digits, back: !!cfg.back, answer, type: cfg.back ? 'back' : 'fwd', needsAnswer: true, prompt: tr('👀 Remember the number', '👀 Nhớ số này') };
  },
  check(t, a) {
    if (a === t.answer) return true;
    if (a.length !== t.answer.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff += a[i] !== t.answer[i];
    return diff === 1 ? 'partial' : false;
  },
  points: (t, a, s, res) => Math.round(t.answer.length * 6 * s.level * (res === 'partial' ? 0.5 : 1)),
  hint: (t) => tr(`The answer was ${t.answer}.`, `Đáp án là ${t.answer}.`),
  resultText: (r, t) => (r.result === 'correct' ? `✓ +${r.points}` : `${r.result === 'partial' ? '≈' : '✗'} ${t.answer}${r.points ? ` +${r.points}` : ''}`),
  extraStat: (s) => ({ icon: '🔢', label: tr('Longest number', 'Số dài nhất'), value: Math.max(0, ...s.trials.filter((t) => t.result === 'correct').map((t) => t.answer.length)) }),
};
