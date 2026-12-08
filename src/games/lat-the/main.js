// Điểm vào Lật Thẻ Tìm Cặp.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { wait } from '../../core/clock.js';
import { timeScale } from '../../core/settings.js';
import { tapMany } from '../../core/collect.js';
import { grid, rr, emoji } from '../../core/draw2d.js';
import { pairsGame, LAYOUT } from './logic.js';
import { tr } from '../../core/i18n.js';

const cellsOf = (t, W, H) => {
  const [c, r] = LAYOUT[t.pairs];
  return grid(c, r, { x: W * 0.03, y: H * 0.04, w: W * 0.94, h: H * 0.92, gap: 0.14 });
};

// open: tập chỉ số thẻ đang ngửa; done: đã ghép xong
function draw(g, W, H, t, open = new Set(), done = new Set()) {
  if (!t) return;
  for (const c of cellsOf(t, W, H)) {
    const x = c.x + c.w * 0.08, w = c.w * 0.84;
    if (open.has(c.i) || done.has(c.i)) {
      rr(g, x, c.y, w, c.h, 18, done.has(c.i) ? '#e8f5e9' : '#fff', done.has(c.i) ? '#43a047' : '#6b5a48', 5);
      emoji(g, t.cards[c.i], c.cx, c.cy, c.h * 0.6);
    } else {
      rr(g, x, c.y, w, c.h, 18, '#c0392b', '#7f1d1d', 5);
      rr(g, x + w * 0.12, c.y + c.h * 0.12, w * 0.76, c.h * 0.76, 12, null, '#f4c27a', 4);
      g.fillStyle = '#f4c27a'; g.beginPath(); g.arc(c.cx, c.cy, c.w * 0.12, 0, 7); g.fill();
    }
  }
}

bootGame({
  ...boardGame({ ...pairsGame, draw }),
  async present(scene, t) {
    if (t.peek) {
      const all = new Set(t.cards.map((_, i) => i));
      await scene.flip((g, W, H) => draw(g, W, H, t, all));
      await wait(t.peek * timeScale());
      scene.paint((g, W, H) => draw(g, W, H, t));
    } else await scene.flip((g, W, H) => draw(g, W, H, t));
  },
  async collect(scene, t, s, ui) {
    const done = new Set();
    let open = [], tries = 0;
    const redraw = () => scene.paint((g, W, H) => draw(g, W, H, t, new Set(open), done));
    ui.setPrompt(tr('🃏 Tries: 0', '🃏 Lượt: 0'));
    const res = await tapMany(scene, ui, cellsOf(t, scene.W, scene.H), async (i) => {
      if (done.has(i) || open.includes(i)) return false;
      open.push(i);
      redraw();
      if (open.length < 2) return false;
      tries++;
      ui.setPrompt(`🃏 ${tr('Tries', 'Lượt')}: ${tries}`);
      const [a, b] = open;
      if (t.cards[a] === t.cards[b]) { done.add(a); done.add(b); scene.tick(); }
      else await wait(750 * timeScale());
      open = [];
      redraw();
      return done.size === t.cards.length;
    });
    return { value: tries, rt: res.rt };
  },
  async feedback(scene, ok) { await scene.feedback(ok); },
});
