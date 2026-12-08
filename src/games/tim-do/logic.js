// Logic Tìm Đồ (tìm kiếm thị giác có/không): xem mẫu cần tìm, rồi trả lời trong bãi hình có nó hay không.
// Cấp thấp: vật nhiễu khác cả màu lẫn hình (nhìn là thấy). Cấp cao: vật nhiễu trùng màu HOẶC trùng hình.
import { pick, shuffle, COLORS } from '../../core/draw2d.js';

const SH = ['circle', 'square', 'triangle', 'star', 'heart', 'diamond'];
const COLS = COLORS.filter((c) => c.name !== 'yellow');

export const findGame = {
  key: 'tim-do',
  title: 'Find It',
  howto: [
    'The top-left box shows what to look for: a <b>shape in one color</b>.',
    'Search the board. Is it there? <b>◀ No</b> or <b>Yes ▶</b>.',
    'Later, other pieces share its color or its shape, so check both!',
  ],
  levels: [
    { n: 6, conj: false }, { n: 9, conj: false }, { n: 12, conj: false }, { n: 8, conj: true }, { n: 11, conj: true },
    { n: 14, conj: true }, { n: 17, conj: true }, { n: 20, conj: true }, { n: 24, conj: true }, { n: 28, conj: true },
  ].map((l) => ({ ...l, responseMs: 2600 + l.n * 170 })),

  makeTrial(s) {
    const cfg = this.levels[s.level - 1];
    const target = { shape: pick(s.rnd, SH), color: pick(s.rnd, COLS).hex };
    const present = s.rnd() < 0.5;
    const items = [];
    for (let i = 0; i < cfg.n - (present ? 1 : 0); i++) {
      let it;
      if (cfg.conj) {
        it = s.rnd() < 0.5
          ? { shape: target.shape, color: pick(s.rnd, COLS.filter((c) => c.hex !== target.color)).hex }
          : { shape: pick(s.rnd, SH.filter((x) => x !== target.shape)), color: target.color };
      } else {
        it = { shape: pick(s.rnd, SH.filter((x) => x !== target.shape)), color: pick(s.rnd, COLS.filter((c) => c.hex !== target.color)).hex };
      }
      items.push(it);
    }
    if (present) items.push({ ...target, target: true });
    // Xếp vào các ô lưới 7×4 (28 chỗ) có lệch ngẫu nhiên
    const slots = shuffle(s.rnd, Array.from({ length: 28 }, (_, i) => i)).slice(0, items.length);
    const placed = items.map((it, k) => ({ ...it, slot: slots[k], jx: s.rnd() - 0.5, jy: s.rnd() - 0.5, rot: (s.rnd() - 0.5) * 0.6 }));
    return { target, items: placed, answer: present ? 'yes' : 'no', type: present ? 'yes' : 'no', needsAnswer: true, prompt: '🔍 Is it there?' };
  },
  buttons: () => [
    { value: 'no', html: '◀ ✗', key: 'ArrowLeft', cls: 'diff', label: 'No' },
    { value: 'yes', html: '✓ ▶', key: 'ArrowRight', cls: 'same', label: 'Yes' },
  ],
  check: (t, a) => a === t.answer,
  hint: (t) => (t.answer === 'yes' ? 'It was there: same shape AND same color.' : 'It was not there. Check shape and color together.'),
};
