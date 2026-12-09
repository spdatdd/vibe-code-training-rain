// Logic Số To Chữ To (Stroop số): hai số in cỡ khác nhau. Chọn số có GIÁ TRỊ lớn hơn;
import { levelCfg } from '../../core/engine.js';
// từ cấp 5 có lượt hỏi số IN TO hơn (biểu tượng 🔍) xen kẽ — cỡ chữ và giá trị thường trái ngược nhau.
import { rint } from '../../core/draw2d.js';
import { tr } from '../../core/i18n.js';

export const bigGame = {
  key: 'so-lon',
  title: tr('Big or Bold', 'Số Nào Lớn'),
  howto: [
    tr('Two numbers appear, printed in different sizes.', 'Hai số hiện ra, in với cỡ chữ khác nhau.'),
    tr('🔢 <b>Bigger number</b>: tap the one with the larger <b>value</b> (or press ◀ ▶), even if it is printed small.', '🔢 <b>Số lớn hơn</b>: chạm vào số có <b>giá trị</b> lớn hơn (hoặc bấm nút ◀ ▶), dù nó in nhỏ.'),
    tr('From level 5, a 🔍 card asks for the number printed <b>larger</b> instead. Check the sign at the top!', 'Từ cấp 5, thẻ 🔍 lại hỏi số được <b>in to hơn</b>. Nhìn biển báo phía trên!'),
  ],
  // conflict: tỉ lệ lượt cỡ chữ trái với giá trị; size: tỉ lệ lượt hỏi theo cỡ
  levels: [
    { conflict: 0.5, size: 0, responseMs: 2700 }, { conflict: 0.7, size: 0, responseMs: 2500 },
    { conflict: 0.8, size: 0, responseMs: 2200 }, { conflict: 0.6, size: 0.3, responseMs: 2800 },
    { conflict: 0.7, size: 0.4, responseMs: 2600 }, { conflict: 0.8, size: 0.5, responseMs: 2400 },
    { conflict: 0.85, size: 0.5, responseMs: 2200 }, { conflict: 0.9, size: 0.5, responseMs: 2000 },
    { conflict: 0.9, size: 0.5, responseMs: 1800 }, { conflict: 0.95, size: 0.5, responseMs: 1600 },
  ],

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    let a, b;
    do { a = rint(s.rnd, 1, 9); b = rint(s.rnd, 1, 9); } while (a === b || (s.level >= 4 && Math.abs(a - b) > 4));
    const conflict = s.rnd() < cfg.conflict;
    // bigPrint: bên nào in to hơn (0 trái, 1 phải)
    const valueSide = a > b ? 0 : 1;
    const bigPrint = conflict ? 1 - valueSide : valueSide;
    const rule = s.rnd() < cfg.size ? 'size' : 'value';
    const side = rule === 'value' ? valueSide : bigPrint;
    return {
      nums: [a, b], bigPrint, rule, answer: side ? 'right' : 'left', type: conflict ? 'conflict' : 'match',
      needsAnswer: true, prompt: rule === 'value' ? tr('🔢 Bigger number?', '🔢 Số nào lớn hơn?') : tr('🔍 Printed bigger?', '🔍 Số nào in to hơn?'),
    };
  },
  buttons: () => [
    { value: 'left', html: '◀', key: 'ArrowLeft', cls: 'diff', label: tr('Left', 'Trái') },
    { value: 'right', html: '▶', key: 'ArrowRight', cls: 'same', label: tr('Right', 'Phải') },
  ],
  check: (t, a) => a === t.answer,
  hint: (t) => (t.rule === 'value' ? tr(`${Math.max(...t.nums)} is the bigger number, whatever its size.`, `${Math.max(...t.nums)} là số lớn hơn, dù in cỡ nào.`) : tr('This time pick the number PRINTED larger.', 'Lần này chọn số được IN TO hơn.')),
};
