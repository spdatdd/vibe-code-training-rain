// Điểm vào Điền Dấu: các số trên thẻ gỗ, ô dấu bỏ trống.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { row, rr, txt } from '../../core/draw2d.js';
import { signGame } from './logic.js';

function draw(g, W, H, t, value, ok) {
  if (!t) return;
  const parts = [t.a, ok !== undefined ? t.op : '?', t.b, '=', t.c];
  row(5, { y: H * 0.25, w: W * 0.94, h: H * 0.5, W, gap: 0.12 }).forEach((c, i) => {
    const blank = i === 1;
    if (i !== 3) rr(g, c.x, c.y, c.w, c.h, 20, blank ? (ok === undefined ? '#fff3c4' : ok ? '#c8e6c9' : '#ffcdd2') : '#e8c99a', blank ? '#c9a23a' : '#8a5a2b', 6);
    txt(g, parts[i], c.cx, c.cy, c.h * (String(parts[i]).length > 2 ? 0.42 : 0.58), blank ? '#c62828' : '#3e2723');
  });
}

bootGame(boardGame({ ...signGame, draw, drawResult: draw }));
