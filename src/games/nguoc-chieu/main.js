// Điểm vào Ngày Ngược.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { rr, arrow } from '../../core/draw2d.js';
import { oppositeGame } from './logic.js';

function draw(g, W, H, t) {
  if (!t) return;
  const c = t.opp ? '#ef6c00' : '#2e7d32';
  rr(g, W * 0.3, H * 0.08, W * 0.4, H * 0.84, 50, t.opp ? '#fff3e0' : '#e8f5e9', c, 26);
  arrow(g, t.dir, W / 2, H / 2, H * 0.26, '#37474f');
}

bootGame(boardGame({ ...oppositeGame, draw }));
