// Điểm vào Đã Thấy Chưa.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { emoji } from '../../core/draw2d.js';
import { seenGame } from './logic.js';

function draw(g, W, H, t) {
  g.fillStyle = '#efe6d4'; g.beginPath(); g.ellipse(W / 2, H * 0.82, W * 0.3, H * 0.08, 0, 0, 7); g.fill();
  if (t) emoji(g, t.item, W / 2, H * 0.48, H * 0.55);
}

bootGame(boardGame({ ...seenGame, draw }));
