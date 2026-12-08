// Điểm vào Trượt Ô.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { tapMany } from '../../core/collect.js';
import { grid, rr, txt } from '../../core/draw2d.js';
import { slideGame, slide, GOAL } from './logic.js';
import { tr } from '../../core/i18n.js';

const TILE = ['', '#e57373', '#ffb74d', '#fff176', '#aed581', '#4db6ac', '#64b5f6', '#9575cd', '#f06292'];
const cellsOf = (W, H) => grid(3, 3, { x: W * 0.2, y: H * 0.04, w: W * 0.6, h: H * 0.92, gap: 0.06 });

function draw(g, W, H, state) {
  const cells = cellsOf(W, H);
  const a = cells[0], b = cells[8];
  rr(g, a.x - 16, a.y - 16, b.x + b.w - a.x + 32, b.y + b.h - a.y + 32, 24, '#6d4c2f');
  // mẫu nhỏ bên phải để nhắc thứ tự đích
  const mini = grid(3, 3, { x: W * 0.84, y: H * 0.06, w: W * 0.14, h: H * 0.25, gap: 0.08 });
  mini.forEach((c, i) => { if (GOAL[i] !== '0') { rr(g, c.x, c.y, c.w, c.h, 6, TILE[+GOAL[i]]); txt(g, GOAL[i], c.cx, c.cy, c.h * 0.6); } });
  if (!state) return;
  cells.forEach((c, i) => {
    const v = +state[i];
    if (!v) { rr(g, c.x, c.y, c.w, c.h, 18, '#4e3420'); return; }
    rr(g, c.x, c.y, c.w, c.h, 18, TILE[v], state[i] === GOAL[i] ? '#2e7d32' : '#5d4037', 6);
    txt(g, v, c.cx, c.cy, c.h * 0.55, '#2b2118');
  });
}

bootGame({
  ...boardGame({ ...slideGame, draw: (g, W, H, t) => draw(g, W, H, t?.start) }),
  async collect(scene, t, s, ui) {
    let state = t.start, moves = 0;
    const res = await tapMany(scene, ui, cellsOf(scene.W, scene.H), (v) => {
      if (v === 'skip') { moves = Infinity; return true; }
      const n = slide(state, v);
      if (!n) return false;
      state = n; moves++;
      scene.paint((g, W, H) => draw(g, W, H, state));
      ui.setPrompt(tr(`🧩 Moves: ${moves} · Best: ${t.opt}`, `🧩 Đã đi: ${moves} · Tốt nhất: ${t.opt}`));
      return state === GOAL;
    }, { buttons: [{ value: 'skip', html: '⏭', cls: 'diff', label: tr('Skip', 'Bỏ qua') }] });
    return { value: moves, rt: res.rt };
  },
  async feedback(scene, ok) { await scene.feedback(ok); },
});
