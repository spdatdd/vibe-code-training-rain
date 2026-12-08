// Điểm vào Đúng Hay Sai: phép tính viết phấn trên bảng đen.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { txt } from '../../core/draw2d.js';
import { trueGame } from './logic.js';

function draw(g, W, H, t) {
  g.fillStyle = '#2f4f3a'; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,.05)'; for (let i = 0; i < 30; i++) g.fillRect((i * 211) % W, (i * 97) % H, 120, 6);
  if (t) txt(g, `${t.expr} = ${t.shown}`, W / 2, H / 2, H * 0.25, '#f5f5f0', { maxW: W * 0.9, font: '"Comic Sans MS", "Segoe Print", "Segoe UI", sans-serif' });
}

bootGame(boardGame({ ...trueGame, draw }, { frame: 0x8a5a2b, paperColor: '#2f4f3a' }));
