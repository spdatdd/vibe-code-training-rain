// Logic Trượt Ô (8-puzzle 3×3): trượt các ô số về đúng thứ tự 1–8, ô trống ở góc dưới phải.
import { levelCfg } from '../../core/engine.js';
// Đề tạo bằng cách xáo từ lời giải k bước; số bước tối ưu tính bằng BFS.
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

// Số bước ít nhất từ state về GOAL. Đề chỉ xáo tối đa ~22 bước nên chỉ cần BFS từ GOAL tới độ sâu 24,
// làm một lần rồi tra bảng (≈ vài chục nghìn trạng thái).
let DIST = null;
const DEPTH = 24;
export function optimal(state) {
  if (!DIST) {
    DIST = new Map([[GOAL, 0]]);
    let frontier = [GOAL];
    for (let d = 1; d <= DEPTH && frontier.length; d++) {
      const next = [];
      for (const s of frontier) {
        const z = s.indexOf('0');
        for (const i of NB[z]) {
          const n = slide(s, i);
          if (!DIST.has(n)) { DIST.set(n, d); next.push(n); }
        }
      }
      frontier = next;
    }
  }
  return DIST.get(state) ?? Infinity;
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
