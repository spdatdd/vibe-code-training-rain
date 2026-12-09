// Logic Cặp Đôi (so khớp nhanh kiểu Posner): hai hình/chữ hiện cạnh nhau — Giống hay Khác?
import { levelCfg } from '../../core/engine.js';
// Cấp 8+: so theo TÊN chữ cái, "A" và "a" tính là Giống.
import { pick, COLORS } from '../../core/draw2d.js';
import { tr } from '../../core/i18n.js';

const SH = ['circle', 'square', 'triangle', 'star', 'diamond', 'hexagon', 'heart', 'cross'];
const LETTERS = 'ABDEGHMNQRT'.split(''); // chữ hoa và thường trông khác nhau rõ
const LOOKALIKE = { E: 'F', F: 'E', B: 'R', R: 'B', M: 'N', N: 'M', O: 'Q', Q: 'O', G: 'C', C: 'G', H: 'N', T: 'I', D: 'O', A: 'H' };

export const pairGame = {
  key: 'cap-doi',
  title: tr('Pair or Not', 'Giống Hay Khác'),
  howto: [
    tr('Two pictures appear side by side. Are they <b>the Same</b> or <b>Different</b>?', 'Hai hình hiện cạnh nhau. Chúng <b>Giống</b> hay <b>Khác</b>?'),
    tr('◀ Different (← key) · Same ▶ (→ key). Be quick!', '◀ Khác (phím ←) · Giống ▶ (phím →). Nhanh lên!'),
    tr('Later they are <b>letters</b>, and at the top levels a big and small letter (A and a) count as the <b>same</b> letter.', 'Về sau là <b>chữ cái</b>, và ở cấp cao chữ hoa với chữ thường (A và a) tính là <b>giống</b> nhau.'),
  ],
  // kind: shape (khác hình) | color (cùng hình khác màu) | letter (khác chữ) | name (Aa = giống)
  levels: [
    { kind: 'shape', flash: 0, responseMs: 2600 }, { kind: 'color', flash: 0, responseMs: 2300 },
    { kind: 'letter', flash: 0, responseMs: 2200 }, { kind: 'shape', flash: 600, responseMs: 2200 },
    { kind: 'color', flash: 500, responseMs: 2000 }, { kind: 'letter', flash: 500, responseMs: 1900 },
    { kind: 'name', flash: 0, responseMs: 2400 }, { kind: 'name', flash: 700, responseMs: 2200 },
    { kind: 'name', flash: 500, responseMs: 2000 }, { kind: 'name', flash: 400, responseMs: 1700 },
  ],

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    const same = s.rnd() < 0.5;
    let a, b;
    if (cfg.kind === 'shape' || cfg.kind === 'color') {
      const sh = pick(s.rnd, SH), col = pick(s.rnd, COLORS).hex;
      a = { shape: sh, color: col };
      if (same) b = { ...a };
      else if (cfg.kind === 'shape') b = { shape: pick(s.rnd, SH.filter((x) => x !== sh)), color: col };
      else b = { shape: sh, color: pick(s.rnd, COLORS.filter((c) => c.hex !== col)).hex };
    } else {
      const L = pick(s.rnd, LETTERS);
      const up = s.rnd() < 0.5;
      a = { ch: up ? L : L.toLowerCase() };
      // khác: một nửa số lần dùng chữ trông giống (E/F, M/N...)
      const other = LOOKALIKE[L] && s.rnd() < 0.5 ? LOOKALIKE[L] : pick(s.rnd, LETTERS.filter((x) => x !== L));
      if (cfg.kind === 'letter') b = { ch: same ? a.ch : up ? other : other.toLowerCase() };
      else { // name: đổi hoa/thường ngẫu nhiên
        const up2 = s.rnd() < 0.6 ? !up : up;
        const ch = same ? L : other;
        b = { ch: up2 ? ch : ch.toLowerCase() };
      }
    }
    const swap = s.rnd() < 0.5;
    return {
      a: swap ? b : a, b: swap ? a : b, flash: cfg.flash, kind: cfg.kind,
      answer: same ? 'same' : 'diff', type: same ? 'same' : 'diff', needsAnswer: true,
      prompt: cfg.kind === 'name' ? tr('🔤 Same letter? (A = a)', '🔤 Cùng chữ? (A = a)') : tr('👀 Same or different?', '👀 Giống hay khác?'),
    };
  },
  buttons: () => [
    { value: 'diff', html: '◀ ≠', key: 'ArrowLeft', cls: 'diff', label: tr('Different', 'Khác') },
    { value: 'same', html: '= ▶', key: 'ArrowRight', cls: 'same', label: tr('Same', 'Giống') },
  ],
  check: (t, a) => a === t.answer,
  hint: (t) => (t.answer === 'same' ? tr('They were the same.', 'Hai hình giống nhau.') : tr('They were different.', 'Hai hình khác nhau.')),
};
