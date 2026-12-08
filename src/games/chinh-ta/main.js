// Điểm vào Soát Chính Tả: từ viết trên trang vở kẻ dòng.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { txt } from '../../core/draw2d.js';
import { spellGame } from './logic.js';

function draw(g, W, H, t, value, ok) {
  g.strokeStyle = '#90caf9'; g.lineWidth = 3;
  for (let y = H * 0.2; y < H; y += H * 0.16) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.strokeStyle = '#ef9a9a'; g.beginPath(); g.moveTo(W * 0.1, 0); g.lineTo(W * 0.1, H); g.stroke();
  if (!t) return;
  txt(g, t.word, W * 0.55, H * 0.45, H * 0.2, '#1a237e', { maxW: W * 0.8, font: 'Georgia, "Times New Roman", serif' });
  if (ok !== undefined && t.word !== t.right) txt(g, `✓ ${t.right}`, W * 0.55, H * 0.75, H * 0.12, '#2e7d32', { maxW: W * 0.8, font: 'Georgia, serif' });
}

bootGame(boardGame({ ...spellGame, draw, drawResult: draw, wrongWait: 1400 }));
