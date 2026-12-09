// Điểm vào Xếp Thẻ Theo Luật.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { rr, shape, txt } from '../../core/draw2d.js';
import { ruleGame, REFS, DIM_NAME } from './logic.js';
import { tr } from '../../core/i18n.js';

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
  if (t) {
    card(g, W / 2 - w / 2, H * 0.58, w, H * 0.4, t.card, '#8a5a2b');
    // Luật hiện tại, bên trái thẻ mới; vừa đổi luật thì tô cam và ghi "Luật mới"
    const fresh = t.type === 'switch';
    const lx = W * 0.2, maxW = W * 0.34;
    txt(g, fresh ? tr('🔀 New rule', '🔀 Luật mới') : tr('Rule', 'Luật'), lx, H * 0.7, H * 0.055, fresh ? '#c2410c' : '#6b5a48', { maxW });
    txt(g, DIM_NAME[t.rule], lx, H * 0.8, H * 0.09, fresh ? '#c2410c' : '#2b2118', { maxW });
  }
}

// Chạm thẳng vào một trong 3 thẻ mẫu ở hàng trên
function tapValue(t, x, y, W, H) {
  if (y > H * 0.58) return null;
  const i = [0, 1, 2].find((i) => x >= W * (0.12 + i * 0.27) - W * 0.03 && x <= W * (0.32 + i * 0.27) + W * 0.03);
  return i ?? null;
}

bootGame(boardGame({ ...ruleGame, draw, drawResult: draw, tapValue }));
