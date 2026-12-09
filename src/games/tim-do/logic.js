// Logic Tìm Đồ (tìm kiếm thị giác có/không): xem mẫu cần tìm, rồi trả lời trong bãi hình có nó hay không.
import { levelCfg } from '../../core/engine.js';
// Cấp thấp: vật nhiễu khác cả màu lẫn hình (nhìn là thấy). Cấp cao: vật nhiễu trùng màu HOẶC trùng hình.
import { pick, shuffle, COLORS } from '../../core/draw2d.js';
import { tr } from '../../core/i18n.js';

const SH = ['circle', 'square', 'triangle', 'star', 'heart', 'diamond'];
const COLS = COLORS.filter((c) => c.name !== 'yellow');

export const findGame = {
  key: 'tim-do',
  title: tr('Find It', 'Tìm Đồ'),
  howto: [
    tr('The top-left box shows what to look for: a <b>shape in one color</b>.', 'Ô góc trên bên trái cho biết cần tìm gì: một <b>hình có màu nhất định</b>.'),
    tr('Search the board. Is it there? <b>◀ No</b> or <b>Yes ▶</b>.', 'Dò khắp bảng. Có nó không? <b>◀ Không</b> hay <b>Có ▶</b>.'),
    tr('Later, other pieces share its color or its shape, so check both!', 'Về sau có hình khác trùng màu hoặc trùng dạng, nên kiểm tra cả hai!'),
  ],
  levels: [
    { n: 8, conj: false }, { n: 12, conj: false }, { n: 9, conj: true }, { n: 12, conj: true }, { n: 15, conj: true },
    { n: 18, conj: true }, { n: 21, conj: true }, { n: 24, conj: true }, { n: 26, conj: true }, { n: 28, conj: true },
  ].map((l, i) => ({ ...l, responseMs: 2600 + l.n * 170 - (i >= 8 ? 800 : 0) })),

  makeTrial(s) {
    const cfg = levelCfg(this, s);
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
    return { target, items: placed, answer: present ? 'yes' : 'no', type: present ? 'yes' : 'no', needsAnswer: true, prompt: tr('🔍 Is it there?', '🔍 Có nó không?') };
  },
  buttons: () => [
    { value: 'no', html: '◀ ✗', key: 'ArrowLeft', cls: 'diff', label: tr('No', 'Không') },
    { value: 'yes', html: '✓ ▶', key: 'ArrowRight', cls: 'same', label: tr('Yes', 'Có') },
  ],
  check: (t, a) => a === t.answer,
  hint: (t) => (t.answer === 'yes' ? tr('It was there: same shape AND same color.', 'Có đấy: cùng dạng VÀ cùng màu.') : tr('It was not there. Check shape and color together.', 'Không có. Hãy kiểm tra dạng và màu cùng lúc.')),
};
