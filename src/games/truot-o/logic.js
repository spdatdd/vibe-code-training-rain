// Logic Trượt Ô (8-puzzle 3×3): trượt các ô số về đúng thứ tự 1–8, ô trống ở góc dưới phải.
import { levelCfg } from '../../core/engine.js';
// Đề tạo bằng cách xáo từ lời giải k bước; số bước tối ưu tính bằng IDA*.
import { pick } from '../../core/draw2d.js';
import { tr } from '../../core/i18n.js';

export const GOAL = '123456780';
const NB = [[1, 3], [0, 2, 4], [1, 5], [0, 4, 6], [1, 3, 5, 7], [2, 4, 8], [3, 7], [4, 6, 8], [5, 7]];

export function slide(state, i) {
  const z = state.indexOf('0');
  if (!NB[z].includes(i)) return null;
  const a = state.split('');
  [a[z], a[i]] = [a[i], a[z]];
  return a.join('');
}

// Số bước ít nhất từ state về GOAL: tìm sâu dần (IDA*) với tổng khoảng cách từng ô tới chỗ đúng.
// Không dựng bảng mọi trạng thái (từng làm khựng gần 1 giây ở câu đầu). Quá DEPTH bước → Infinity.
const DEPTH = 24;
const away = (v, i) => Math.abs(((v - 1) / 3 | 0) - (i / 3 | 0)) + Math.abs((v - 1) % 3 - i % 3);
export function optimal(state) {
  const a = [...state].map(Number);
  // g: số bước đã đi, h: khoảng cách còn lại, prev: ô trống vừa ở đâu (không đi ngược lại)
  const search = (z, prev, g, h, limit) => {
    if (h === 0) return true;
    for (const i of NB[z]) {
      if (i === prev) continue;
      const v = a[i], h2 = h - away(v, i) + away(v, z);
      if (g + 1 + h2 > limit) continue;
      a[z] = v; a[i] = 0;
      const ok = search(i, z, g + 1, h2, limit);
      a[i] = v; a[z] = 0;
      if (ok) return true;
    }
    return false;
  };
  const h0 = a.reduce((n, v, i) => n + (v ? away(v, i) : 0), 0);
  // Mỗi bước đổi h đúng 1 đơn vị nên số bước luôn cùng chẵn lẻ với h0
  for (let limit = h0; limit <= DEPTH; limit += 2) if (search(a.indexOf(0), -1, 0, h0, limit)) return limit;
  return Infinity;
}

export const slideGame = {
  key: 'truot-o',
  title: tr('Sliding Tiles', 'Trượt Ô Số'),
  howto: [
    tr('Tap a tile next to the empty space to <b>slide</b> it.', 'Chạm ô nằm cạnh ô trống để <b>trượt</b> nó.'),
    tr('Put the tiles back in order <b>1 to 8</b>, with the gap in the bottom-right corner.', 'Xếp lại các ô theo thứ tự <b>1 đến 8</b>, ô trống ở góc dưới bên phải.'),
    tr('Fewer moves = more points. Press ⏭ to skip a puzzle that is too hard.', 'Càng ít bước càng nhiều điểm. Bấm ⏭ để bỏ qua câu quá khó.'),
  ],
  // scramble: số bước xáo (độ khó ≈ số bước tối ưu)
  levels: [4, 6, 8, 10, 12, 14, 16, 18, 21, 24].map((scramble) => ({ scramble })),
  config: { durationSec: 150, upAfter: 2, downAfter: 2, practice: 1 },

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    let state, opt;
    for (let tries = 0; tries < 30; tries++) {
      state = GOAL;
      let prev = -1;
      for (let k = 0; k < cfg.scramble; k++) {
        const z = state.indexOf('0');
        const i = pick(s.rnd, NB[z].filter((x) => x !== prev));
        prev = z;
        state = slide(state, i);
      }
      opt = optimal(state);
      if (opt >= Math.max(2, cfg.scramble - 4)) break;
    }
    return { start: state, opt, needsAnswer: true, prompt: tr(`🧩 Best: ${opt} moves`, `🧩 Tốt nhất: ${opt} bước`) };
  },
  // answer = số bước đã đi (Infinity nếu bỏ qua)
  check: (t, moves) => (moves <= t.opt + 2 ? true : moves <= t.opt * 2 + 4 ? 'partial' : false),
  points: (t, moves, s, res) => Math.round((t.opt * 8 + 10) * s.level * (res === 'partial' ? 0.4 : 1)),
  resultText: (r, t, moves) => (moves === Infinity ? '⏭' : `${r.result === 'correct' ? '✓' : r.result === 'partial' ? '≈' : '✗'} ${moves}/${t.opt}${r.points ? ` +${r.points}` : ''}`),
  hint: (t) => tr(`This one can be solved in ${t.opt} moves.`, `Câu này giải được trong ${t.opt} bước.`),
};
