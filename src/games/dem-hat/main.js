// Điểm vào Đếm Hạt: hạt rơi từ trên xuống giữa bảng rồi trượt sang dây bên phải (đã qua thì mờ đi).
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { wait } from '../../core/clock.js';
import { timeScale } from '../../core/settings.js';
import { txt } from '../../core/draw2d.js';
import { beadGame } from './logic.js';

const HEX = { red: '#e53935' };

function bead(g, x, y, r, color, alpha = 1) {
  g.globalAlpha = alpha;
  const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
  gr.addColorStop(0, '#ffffffcc'); gr.addColorStop(0.3, HEX[color] || color); gr.addColorStop(1, HEX[color] || color);
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,.35)'; g.stroke();
  g.globalAlpha = 1;
}

// cur: chỉ số hạt đang hiện giữa bảng (-1 = không có)
function draw(g, W, H, t, cur = -1) {
  g.fillStyle = '#f5ecd9'; g.fillRect(0, 0, W, H);
  g.strokeStyle = '#8a5a2b'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(W * 0.5, 0); g.lineTo(W * 0.5, H * 0.3); g.stroke();
  if (!t) return;
  if (cur >= 0 && cur < t.beads.length) bead(g, W * 0.5, H * 0.5, H * 0.17, t.beads[cur]);
  // các hạt đã qua: chấm xám nhỏ ở đáy (chỉ cho biết tiến độ, không lộ màu)
  for (let i = 0; i < t.beads.length; i++) {
    g.fillStyle = i < cur ? '#b9a88f' : '#e2d6c0';
    g.beginPath(); g.arc(W * 0.1 + (i * W * 0.8) / (t.beads.length - 1), H * 0.92, H * 0.022, 0, 7); g.fill();
  }
}

bootGame({
  ...boardGame({ ...beadGame, draw }),
  async present(scene, t) {
    scene.paint((g, W, H) => draw(g, W, H, t));
    await wait(600);
    for (let i = 0; i < t.beads.length; i++) {
      scene.paint((g, W, H) => draw(g, W, H, t, i));
      await wait(t.ms * 0.75 * timeScale());
      scene.paint((g, W, H) => draw(g, W, H, t, -1));
      await wait(t.ms * 0.25 * timeScale());
    }
    scene.paint((g, W, H) => { draw(g, W, H, t, t.beads.length); txt(g, '?', W / 2, H * 0.5, H * 0.3, '#8a5a2b'); });
  },
  async feedback(scene, ok, t) {
    scene.paint((g, W, H) => {
      draw(g, W, H, null);
      const n = t.beads.length, step = (W * 0.84) / n;
      t.beads.forEach((c, i) => bead(g, W * 0.08 + step * (i + 0.5), H * 0.55, Math.min(step * 0.42, H * 0.08), c, c === 'red' ? 1 : 0.35));
      txt(g, `🔴 × ${t.answer}`, W / 2, H * 0.25, H * 0.14, '#2b2118', { font: '"Segoe UI Emoji", "Segoe UI", sans-serif' });
    });
    await scene.feedback(ok);
    await wait(ok ? 400 : 1300);
  },
});
