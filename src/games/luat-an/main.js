// Điểm vào Luật Bí Mật.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { rr, shape, txt } from '../../core/draw2d.js';
import { ruleGame, REFS } from './logic.js';

// Thẻ: count hình giống nhau xếp dọc trong khung
function card(g, x, y, w, h, c, border = '#6b5a48') {
  rr(g, x, y, w, h, 20, '#fff', border, 6);
  const r = Math.min(w * 0.22, h / (c.count * 2.6));
  for (let k = 0; k < c.count; k++) {
    const cy = y + h / 2 + (k - (c.count - 1) / 2) * r * 2.5;
    shape(g, c.shape, x + w / 2, cy, r, c.color);
  }
}

function draw(g, W, H, t, value, ok) {
  const w = W * 0.2, h = H * 0.44;
  REFS.forEach((c, i) => {
    const x = W * (0.12 + i * 0.27);
    const border = ok !== undefined && i === value ? (ok ? '#2e7d32' : '#c62828') : '#6b5a48';
    card(g, x, H * 0.03, w, h, c, border);
    txt(g, i + 1, x + w / 2, H * 0.53, H * 0.07, '#6b5a48');
  });
  if (t) card(g, W / 2 - w / 2, H * 0.58, w, H * 0.4, t.card, '#8a5a2b');
}

bootGame(boardGame({ ...ruleGame, draw, drawResult: draw }));
