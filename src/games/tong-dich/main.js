// Điểm vào Tìm Tổng.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { tapMany } from '../../core/collect.js';
import { grid, rr, txt } from '../../core/draw2d.js';
import { sumGame } from './logic.js';
import { tr } from '../../core/i18n.js';

// Xu xếp 2 hàng bên phải hũ
const cellsOf = (t, W, H) =>
  grid(Math.ceil(t.coins.length / 2), 2, { x: W * 0.3, y: H * 0.06, w: W * 0.67, h: H * 0.88, gap: 0.2 }).slice(0, t.coins.length);

function draw(g, W, H, t, sel = [], state) {
  if (!t) return;
  // Hũ mục tiêu bên trái
  rr(g, W * 0.03, H * 0.18, W * 0.23, H * 0.66, 40, '#fff3c4', '#c9a23a', 8);
  txt(g, '🎯', W * 0.145, H * 0.3, H * 0.09, '#000', { weight: 'normal' });
  txt(g, t.target, W * 0.145, H * 0.55, H * 0.2, '#5d4037');
  const sum = sel.reduce((n, i) => n + t.coins[i], 0);
  txt(g, sel.length ? `= ${sum}` : '', W * 0.145, H * 0.74, H * 0.08, state === false ? '#c62828' : '#2e7d32');
  for (const c of cellsOf(t, W, H)) {
    const on = sel.includes(c.i);
    const r = c.w * 0.45;
    g.fillStyle = 'rgba(0,0,0,.15)'; g.beginPath(); g.arc(c.cx + 5, c.cy + 8, r, 0, 7); g.fill();
    const gr = g.createRadialGradient(c.cx - r * 0.3, c.cy - r * 0.3, r * 0.1, c.cx, c.cy, r);
    gr.addColorStop(0, on ? '#fff59d' : '#ffe082'); gr.addColorStop(1, on ? '#f9a825' : '#c49a2c');
    g.fillStyle = gr; g.beginPath(); g.arc(c.cx, c.cy - (on ? 10 : 0), r, 0, 7); g.fill();
    g.lineWidth = on ? 10 : 5; g.strokeStyle = on ? '#1565c0' : '#8a6a1f'; g.stroke();
    txt(g, t.coins[c.i], c.cx, c.cy - (on ? 10 : 0), r * 0.85, '#4e342e');
  }
}

bootGame({
  ...boardGame({ ...sumGame, draw }),
  async collect(scene, t, s, ui) {
    const sel = [];
    const res = await tapMany(scene, ui, cellsOf(t, scene.W, scene.H), (i) => {
      const k = sel.indexOf(i);
      if (k >= 0) sel.splice(k, 1); else sel.push(i);
      scene.paint((g, W, H) => draw(g, W, H, t, sel));
      return sel.length >= t.k;
    }, { limitMs: t.responseMs });
    if (res.timeout) return { value: null, rt: res.rt };
    t.sel = sel;
    return { value: sel, rt: res.rt };
  },
  async feedback(scene, ok, t) {
    scene.paint((g, W, H) => draw(g, W, H, t, t.sel || [], ok));
    await scene.feedback(ok);
  },
  hint: (t) => {
    // tìm một lời giải để gợi ý
    const n = t.coins.length;
    for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) {
      if (t.k === 2 && t.coins[a] + t.coins[b] === t.target) return tr(`For example ${t.coins[a]} + ${t.coins[b]} = ${t.target}`, `Ví dụ ${t.coins[a]} + ${t.coins[b]} = ${t.target}`);
      if (t.k === 3) for (let c = b + 1; c < n; c++) if (t.coins[a] + t.coins[b] + t.coins[c] === t.target) return tr(`For example ${t.coins[a]} + ${t.coins[b]} + ${t.coins[c]} = ${t.target}`, `Ví dụ ${t.coins[a]} + ${t.coins[b]} + ${t.coins[c]} = ${t.target}`);
    }
    return '';
  },
});
