// Logic Đúng Hay Sai (kiểm tra phép tính): một phép tính hiện ra — kết quả đúng hay sai?
import { rint, pick } from '../../core/draw2d.js';
import { tr } from '../../core/i18n.js';

// Mỗi cấp: hàm tạo [biểu thức, kết quả đúng]
const GEN = [
  (r) => { const a = rint(r, 1, 9), b = rint(r, 1, 9); return [`${a} + ${b}`, a + b]; },
  (r) => { const a = rint(r, 5, 15), b = rint(r, 3, 9); return [`${a} + ${b}`, a + b]; },
  (r) => { const a = rint(r, 8, 20), b = rint(r, 2, 9); return [`${a} − ${b}`, a - b]; },
  (r) => { const a = rint(r, 12, 59), b = rint(r, 11, 39); return pick(r, [[`${a} + ${b}`, a + b], [`${a + b} − ${b}`, a]]); },
  (r) => { const a = rint(r, 2, 5), b = rint(r, 2, 9); return [`${a} × ${b}`, a * b]; },
  (r) => { const a = rint(r, 3, 9), b = rint(r, 3, 9); return pick(r, [[`${a} × ${b}`, a * b], [`${a * b} ÷ ${a}`, b]]); },
  (r) => { const a = rint(r, 21, 89), b = rint(r, 12, 49); return pick(r, [[`${a} + ${b}`, a + b], [`${a + b} − ${a}`, b]]); },
  (r) => { const a = rint(r, 10, 30), b = rint(r, 5, 20), c = rint(r, 2, 15); return [`${a} + ${b} − ${c}`, a + b - c]; },
  (r) => { const a = rint(r, 3, 9), b = rint(r, 3, 9), c = rint(r, 2, 20); return [`${a} × ${b} + ${c}`, a * b + c]; },
  (r) => { const a = rint(r, 12, 25), b = rint(r, 3, 8); return pick(r, [[`${a} × ${b}`, a * b], [`${a * b} ÷ ${b}`, a]]); },
];

export const trueGame = {
  key: 'dung-sai',
  title: tr('Right or Wrong?', 'Đúng Hay Sai?'),
  howto: [
    tr('A sum appears on the board, like <b>7 + 5 = 12</b>.', 'Một phép tính hiện trên bảng, ví dụ <b>7 + 5 = 12</b>.'),
    tr('Is it right? Press <b>✓ Right</b> (→ key) or <b>✗ Wrong</b> (← key).', 'Có đúng không? Bấm <b>✓ Đúng</b> (phím →) hoặc <b>✗ Sai</b> (phím ←).'),
    tr('Wrong answers are often off by just a little, so check carefully!', 'Kết quả sai thường chỉ lệch một chút, nên kiểm tra kỹ!'),
  ],
  levels: GEN.map((_, i) => ({ responseMs: 5000 + i * 700 })),

  makeTrial(s) {
    const [expr, val] = GEN[s.level - 1](s.rnd);
    const right = s.rnd() < 0.5;
    // sai lệch nhỏ khó phát hiện: ±1, ±2, ±10 (giữ dấu dương)
    let shown = val;
    if (!right) do shown = val + pick(s.rnd, [-2, -1, 1, 2, 10, -10]); while (shown < 0 || shown === val);
    return { expr, val, shown, answer: right ? 'right' : 'wrong', type: right ? 'right' : 'wrong', needsAnswer: true, prompt: tr('🧮 Right or wrong?', '🧮 Đúng hay sai?') };
  },
  buttons: () => [
    { value: 'wrong', html: '◀ ✗', key: 'ArrowLeft', cls: 'diff', label: tr('Wrong', 'Sai') },
    { value: 'right', html: '✓ ▶', key: 'ArrowRight', cls: 'same', label: tr('Right', 'Đúng') },
  ],
  check: (t, a) => a === t.answer,
  hint: (t) => `${t.expr} = ${t.val}`,
  resultText: (r, t) => `${r.result === 'correct' ? '✓' : '✗'}  ${t.expr} = ${t.val}${r.points ? `  +${r.points}` : ''}`,
};
