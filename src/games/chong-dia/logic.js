// Logic Chồng Đĩa (kiểu Tháp London): 3 cọc chứa được 3, 2, 1 đĩa. Dời từng đĩa trên cùng
import { levelCfg } from '../../core/engine.js';
// để giống hình mẫu, với ít bước nhất. Số bước tối ưu tính bằng BFS.
import { pick } from '../../core/draw2d.js';
import { tr } from '../../core/i18n.js';

export const CAP = [3, 2, 1];
export const PLATES = ['#e53935', '#1e88e5', '#43a047'];

const enc = (st) => st.map((p) => p.join('')).join('|');
export const move = (st, from, to) => {
  if (from === to || !st[from].length || st[to].length >= CAP[to]) return null;
  const n = st.map((p) => [...p]);
  n[to].push(n[from].pop());
  return n;
};

// Tất cả trạng thái và khoảng cách từ start (đồ thị nhỏ: 36 trạng thái)
export function distances(start) {
  const dist = new Map([[enc(start), 0]]);
  const all = [start];
  for (let k = 0; k < all.length; k++) {
    const s = all[k], d = dist.get(enc(s));
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      const n = move(s, a, b);
      if (n && !dist.has(enc(n))) { dist.set(enc(n), d + 1); all.push(n); }
    }
  }
  return all.map((s) => ({ s, d: dist.get(enc(s)) }));
}
export const same = (a, b) => enc(a) === enc(b);

export const plateGame = {
  key: 'chong-dia',
  title: tr('Stack the Plates', 'Chồng Đĩa'),
  howto: [
    tr('Make the posts look like the small <b>picture on the right</b>.', 'Xếp các cọc cho giống <b>hình nhỏ bên phải</b>.'),
    tr('Tap a post to lift its <b>top</b> plate, then tap another post to drop it. Posts hold 3, 2 and 1 plates.', 'Chạm một cọc để nhấc đĩa <b>trên cùng</b>, rồi chạm cọc khác để đặt xuống. Các cọc chứa được 3, 2 và 1 đĩa.'),
    tr('Plan ahead: finishing in the <b>fewest moves</b> scores best. ↩ undoes a move.', 'Tính trước: xong với <b>ít bước nhất</b> được nhiều điểm nhất. ↩ để hoàn tác.'),
  ],
  levels: [2, 3, 3, 4, 4, 5, 5, 6, 6, 7].map((opt) => ({ opt })),
  config: { durationSec: 150, upAfter: 2, downAfter: 2, practice: 1 },

  makeTrial(s) {
    const want = levelCfg(this, s).opt;
    // Trạng thái bắt đầu ngẫu nhiên, rồi chọn đích có đúng khoảng cách mong muốn
    for (let tries = 0; tries < 50; tries++) {
      const start = [[], [], []];
      for (const c of [0, 1, 2].sort(() => s.rnd() - 0.5)) {
        const ok = [0, 1, 2].filter((p) => start[p].length < CAP[p]);
        start[pick(s.rnd, ok)].push(c);
      }
      const cands = distances(start).filter((x) => x.d === want);
      if (cands.length) {
        const goal = pick(s.rnd, cands).s;
        return { start, goal, opt: want, needsAnswer: true, prompt: tr(`🍽 Best: ${want} move${want > 1 ? 's' : ''}`, `🍽 Tốt nhất: ${want} bước`) };
      }
    }
    const start = [[0, 1, 2], [], []];
    return { start, goal: move(start, 0, 1), opt: 1, needsAnswer: true, prompt: tr('🍽 Best: 1 move', '🍽 Tốt nhất: 1 bước') };
  },
  check: (t, moves) => (moves <= t.opt ? true : moves <= t.opt + 2 ? 'partial' : false),
  points: (t, moves, s, res) => Math.round((t.opt * 10 + 10) * s.level * (res === 'partial' ? 0.5 : 1)),
  resultText: (r, t, moves) => (moves === Infinity ? '⏭' : `${r.result === 'correct' ? '✓' : r.result === 'partial' ? '≈' : '✗'} ${moves}/${t.opt}${r.points ? ` +${r.points}` : ''}`),
  hint: (t) => tr(`This one can be done in ${t.opt} move${t.opt > 1 ? 's' : ''}.`, `Câu này làm được trong ${t.opt} bước.`),
};
