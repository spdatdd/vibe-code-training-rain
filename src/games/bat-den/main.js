// Điểm vào Bật Đèn.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { row, txt } from '../../core/draw2d.js';
import { lampGame } from './logic.js';

function bulb(g, cx, cy, r, color) {
  if (color) {
    const glow = g.createRadialGradient(cx, cy, r * 0.3, cx, cy, r * 2);
    glow.addColorStop(0, color + 'cc'); glow.addColorStop(1, color + '00');
    g.fillStyle = glow; g.beginPath(); g.arc(cx, cy, r * 2, 0, 7); g.fill();
  }
  g.beginPath(); g.arc(cx, cy, r, 0, 7);
  g.fillStyle = color || '#e8e2d6'; g.fill();
  g.lineWidth = 5; g.strokeStyle = '#6b5a48'; g.stroke();
  g.fillStyle = '#8d8d8d'; g.fillRect(cx - r * 0.45, cy + r * 0.85, r * 0.9, r * 0.5);
  g.fillStyle = '#5f5f5f'; for (let i = 0; i < 3; i++) g.fillRect(cx - r * 0.45, cy + r * 0.92 + i * r * 0.16, r * 0.9, r * 0.06);
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(cx - r * 0.25, cy + r * 0.8); g.lineTo(cx - r * 0.12, cy); g.lineTo(cx + r * 0.12, cy); g.lineTo(cx + r * 0.25, cy + r * 0.8); g.stroke();
}

function draw(g, W, H, t) {
  const n = t?.n ?? 4;
  const cells = row(n, { y: H * 0.12, w: W * 0.9, h: H * 0.62, W, gap: 0.3 });
  g.fillStyle = '#6b5a48'; g.fillRect(W * 0.04, H * 0.06, W * 0.92, 10);
  for (const c of cells) {
    g.strokeStyle = '#6b5a48'; g.lineWidth = 4; g.beginPath(); g.moveTo(c.cx, H * 0.06); g.lineTo(c.cx, c.cy - c.w * 0.32); g.stroke();
    const color = !t ? null : c.i === t.lit ? '#ffd600' : c.i === t.decoy ? '#29b6f6' : null;
    bulb(g, c.cx, c.cy, Math.min(c.w * 0.32, H * 0.17), color);
    txt(g, c.i + 1, c.cx, H * 0.88, H * 0.1, '#2b2118');
  }
}

// Chạm thẳng vào bóng đèn (cả cột của bóng, kể cả số bên dưới)
function tapValue(t, x, y, W, H) {
  const cells = row(t.n, { y: H * 0.12, w: W * 0.9, h: H * 0.62, W, gap: 0.3 });
  const c = cells.find((c) => Math.abs(x - c.cx) <= c.w * 0.65);
  return c && y > H * 0.08 ? c.i : null;
}

bootGame(boardGame({ ...lampGame, draw, tapValue }));
