// Điểm vào Chén Trà. Ô thứ i trên bảng chứa chén trial.cups[i].
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { tapOnce } from '../../core/collect.js';
import { grid, shape, mark } from '../../core/draw2d.js';
import { cupGame, PATTERNS } from './logic.js';

const cellsOf = (n, W, H) => {
  const cols = n <= 4 ? n : n <= 6 ? 3 : n <= 8 ? 4 : 5;
  return grid(cols, Math.ceil(n / cols), { x: W * 0.05, y: H * 0.06, w: W * 0.9, h: H * 0.88, gap: 0.25 }).slice(0, n);
};

function cup(g, c, p) {
  const { cx, cy, w } = c, r = w * 0.42;
  g.fillStyle = 'rgba(0,0,0,.12)'; g.beginPath(); g.ellipse(cx, cy + r * 0.85, r * 1.05, r * 0.22, 0, 0, 7); g.fill();
  g.fillStyle = '#f7f3ea'; g.strokeStyle = '#6b5a48'; g.lineWidth = 5;
  g.beginPath(); g.ellipse(cx, cy + r * 0.8, r * 0.75, r * 0.16, 0, 0, 7); g.fill(); g.stroke(); // đĩa lót
  g.beginPath(); g.moveTo(cx - r * 0.8, cy - r * 0.5); g.quadraticCurveTo(cx - r * 0.75, cy + r * 0.72, cx, cy + r * 0.72);
  g.quadraticCurveTo(cx + r * 0.75, cy + r * 0.72, cx + r * 0.8, cy - r * 0.5); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(cx, cy - r * 0.5, r * 0.8, r * 0.16, 0, 0, 7); g.fillStyle = '#a5683a'; g.fill(); g.stroke(); // nước trà
  g.beginPath(); g.arc(cx + r * 0.85, cy - r * 0.05, r * 0.22, -1.3, 1.3); g.stroke(); // quai
  shape(g, p.shape, cx, cy + r * 0.1, r * 0.3, p.color, { lw: 3 });
}

function draw(g, W, H, t, value, ok) {
  if (!t) return;
  cellsOf(t.n, W, H).forEach((c, i) => {
    cup(g, c, PATTERNS[t.cups[i]]);
    if (ok !== undefined && t.cups[i] === value) mark(g, ok, c.cx, c.cy - c.w * 0.1, c.w * 0.35);
  });
}

bootGame({
  ...boardGame({ ...cupGame, draw, drawResult: draw }),
  async collect(scene, trial, s, ui) {
    const r = await tapOnce(scene, ui, cellsOf(trial.n, scene.W, scene.H), { limitMs: 9000 });
    return { value: r.value === null ? null : trial.cups[r.value], rt: r.rt };
  },
});
