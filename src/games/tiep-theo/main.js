// Điểm vào Tiếp Theo Là Gì: dãy ở hàng trên, 4 lựa chọn A–D ở hàng dưới.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { row, rr, shape, txt, arrow, hit } from '../../core/draw2d.js';
import { nextGame } from './logic.js';

function item(g, it, c) {
  const r = c.w * 0.36;
  if (it.kind === 'num') txt(g, it.n, c.cx, c.cy, c.h * (String(it.n).length > 2 ? 0.38 : 0.5), '#2b2118');
  else if (it.kind === 'shape') shape(g, it.shape, c.cx, c.cy, r, it.color);
  else if (it.kind === 'arrow') arrow(g, it.dir, c.cx, c.cy, r, it.color);
  else if (it.kind === 'dots') {
    const cols = Math.ceil(Math.sqrt(it.n)), rows = Math.ceil(it.n / cols), d = (c.w * 0.75) / Math.max(cols, rows);
    for (let k = 0; k < it.n; k++) {
      const x = c.cx + ((k % cols) - (cols - 1) / 2) * d, y = c.cy + (Math.floor(k / cols) - (rows - 1) / 2) * d;
      g.beginPath(); g.arc(x, y, d * 0.36, 0, 7); g.fillStyle = it.color; g.fill();
    }
  }
}

function draw(g, W, H, t, value, ok) {
  if (!t) return;
  const top = row(t.seq.length + 1, { y: H * 0.05, w: W * 0.94, h: H * 0.4, W, gap: 0.12 });
  top.forEach((c, i) => {
    rr(g, c.x, c.y, c.w, c.h, 16, i === t.seq.length ? '#fff3c4' : '#fff', '#c9b9a0', 4);
    if (i < t.seq.length) item(g, t.seq[i], c);
    else if (ok !== undefined) item(g, t.options[t.answer], c);
    else txt(g, '?', c.cx, c.cy, c.h * 0.6, '#c9a23a');
  });
  const bot = row(4, { y: H * 0.55, w: W * 0.8, h: H * 0.42, W, gap: 0.3 });
  bot.forEach((c, i) => {
    const border = ok !== undefined && i === t.answer ? '#2e7d32' : ok === false && i === value ? '#c62828' : '#6b5a48';
    rr(g, c.x, c.y, c.w, c.h, 16, '#fff', border, ok !== undefined && border !== '#6b5a48' ? 12 : 5);
    item(g, t.options[i], { ...c, cy: c.cy + c.h * 0.06 });
    txt(g, 'ABCD'[i], c.x + c.w * 0.14, c.y + c.h * 0.14, c.h * 0.16, '#8a5a2b');
  });
}

// Chạm thẳng vào lựa chọn A–D ở hàng dưới
function tapValue(t, x, y, W, H) {
  const c = hit(row(4, { y: H * 0.55, w: W * 0.8, h: H * 0.42, W, gap: 0.3 }), x, y);
  return c ? c.i : null;
}

bootGame(boardGame({ ...nextGame, draw, drawResult: draw, wrongWait: 1600, tapValue }));
