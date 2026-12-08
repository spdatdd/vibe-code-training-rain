// Điểm vào Ai Cao Nhất: gợi ý viết trên bảng; khi trả lời xong, các con vật đứng xếp theo chiều cao.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { txt, emoji, rr } from '../../core/draw2d.js';
import { tallGame, ANIMALS } from './logic.js';
import { VI } from '../../core/i18n.js';

function draw(g, W, H, t) {
  if (!t) return;
  const n = t.clues.length, lh = Math.min(H * 0.16, (H * 0.72) / n);
  t.clues.forEach(([a, rel, b], i) => {
    const y = H * 0.1 + lh * (i + 0.5);
    emoji(g, ANIMALS[a][0], W * 0.2, y, lh * 0.75);
    txt(g, (VI ? (rel === 'taller' ? 'cao hơn' : 'thấp hơn') : `is ${rel} than`), W * 0.5, y, lh * 0.5, rel === 'taller' ? '#1565c0' : '#c62828');
    emoji(g, ANIMALS[b][0], W * 0.8, y, lh * 0.75);
  });
  rr(g, W * 0.1, H * 0.84, W * 0.8, H * 0.13, 24, '#fff3c4');
  txt(g, t.q, W / 2, H * 0.905, H * 0.075, '#5d4037', { maxW: W * 0.76 });
}

// Kết quả: xếp hàng từ cao tới thấp, con vật cao thì đứng trên bục cao
function drawResult(g, W, H, t, value) {
  const n = t.order.length, w = (W * 0.9) / n;
  t.order.forEach((a, k) => {
    const x = W * 0.05 + w * k, h = H * (0.6 - (0.4 * k) / Math.max(1, n - 1));
    rr(g, x + w * 0.1, H * 0.95 - h, w * 0.8, h, 14, a === t.answer ? '#a5d6a7' : a === value ? '#ef9a9a' : '#e0d3bb');
    emoji(g, ANIMALS[a][0], x + w / 2, H * 0.95 - h - w * 0.32, Math.min(w * 0.6, H * 0.2));
  });
}

bootGame(boardGame({ ...tallGame, draw, drawResult, wrongWait: 1800 }));
