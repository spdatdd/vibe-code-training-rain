// Điểm vào Tìm Đồ.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { grid, rr, shape, txt } from '../../core/draw2d.js';
import { findGame } from './logic.js';

function draw(g, W, H, t, value, ok) {
  if (!t) return;
  // Ô mẫu góc trái trên
  rr(g, W * 0.02, H * 0.03, W * 0.16, H * 0.3, 20, '#fff3c4', '#c9a23a', 6);
  txt(g, '🔍', W * 0.1, H * 0.09, H * 0.06, '#000', { weight: 'normal' });
  shape(g, t.target.shape, W * 0.1, H * 0.2, H * 0.08, t.target.color);
  const cells = grid(7, 4, { x: W * 0.2, y: H * 0.04, w: W * 0.78, h: H * 0.92, gap: 0.2 });
  for (const it of t.items) {
    const c = cells[it.slot];
    const cx = c.cx + it.jx * c.w * 0.25, cy = c.cy + it.jy * c.w * 0.25;
    shape(g, it.shape, cx, cy, c.w * 0.36, it.color, { rot: it.rot });
    if (ok !== undefined && it.target) { g.lineWidth = 8; g.strokeStyle = '#2e7d32'; g.beginPath(); g.arc(cx, cy, c.w * 0.55, 0, 7); g.stroke(); }
  }
}

bootGame(boardGame({ ...findGame, draw, drawResult: draw }));
