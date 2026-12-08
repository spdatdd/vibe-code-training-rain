// Logic Số Điện Thoại (digit span): các chữ số hiện lần lượt, rồi bấm lại đúng thứ tự.
// Cấp 9–10: bấm theo thứ tự NGƯỢC.
import { rint } from '../../core/draw2d.js';

export const phoneGame = {
  key: 'so-dien-thoai',
  title: 'Phone Numbers',
  howto: [
    'Digits of a phone number appear <b>one at a time</b>.',
    'Then type them back <b>in the same order</b> with the keypad (or keyboard).',
    'At the top levels you type them <b>backwards</b>. One digit wrong still gets half points.',
  ],
  levels: [
    { len: 3 }, { len: 4 }, { len: 4 }, { len: 5 }, { len: 5 }, { len: 6 }, { len: 7 }, { len: 8 },
    { len: 4, back: true }, { len: 5, back: true },
  ],
  config: { maxTrials: 10, upAfter: 1, downAfter: 2, practice: 1 },

  makeTrial(s) {
    const cfg = this.levels[s.level - 1];
    const digits = [];
    while (digits.length < cfg.len) {
      const d = rint(s.rnd, 0, 9);
      if (d !== digits.at(-1)) digits.push(d); // không lặp liền nhau cho dễ thấy
    }
    const answer = (cfg.back ? [...digits].reverse() : digits).join('');
    return { digits, back: !!cfg.back, answer, type: cfg.back ? 'back' : 'fwd', needsAnswer: true, prompt: '👀 Remember the number' };
  },
  check(t, a) {
    if (a === t.answer) return true;
    if (a.length !== t.answer.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff += a[i] !== t.answer[i];
    return diff === 1 ? 'partial' : false;
  },
  points: (t, a, s, res) => Math.round(t.answer.length * 6 * s.level * (res === 'partial' ? 0.5 : 1)),
  hint: (t) => `The answer was ${t.answer}.`,
  resultText: (r, t) => (r.result === 'correct' ? `✓ +${r.points}` : `${r.result === 'partial' ? '≈' : '✗'} ${t.answer}${r.points ? ` +${r.points}` : ''}`),
  extraStat: (s) => ({ icon: '🔢', label: 'Longest number', value: Math.max(0, ...s.trials.filter((t) => t.result === 'correct').map((t) => t.answer.length)) }),
};
