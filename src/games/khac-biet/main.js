// Điểm vào Tìm Hình Lạ.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { tapOnce } from '../../core/collect.js';
import { grid, shape, mark } from '../../core/draw2d.js';
import { oddGame } from './logic.js';

const cellsOf = (t, W, H) => grid(t.cols, t.rows, { x: W * 0.04, y: H * 0.05, w: W * 0.92, h: H * 0.9, gap: 0.18 });

function draw(g, W, H, t, value, ok) {
  if (!t) return;
  const cells = cellsOf(t, W, H);
  for (const c of cells) {
    const odd = c.i === t.answer;
    let kind = t.shape, hue = t.hue, r = c.w * 0.42, rot = 0;
    if (odd) {
      if (t.diff === 'shape') kind = t.oddShape;
      if (t.diff === 'hue') hue = (t.hue + t.sign * t.d + 360) % 360;
      if (t.diff === 'size') r *= t.d;
      if (t.diff === 'rot') rot = t.d;
    }
    shape(g, kind, c.cx, c.cy, r, `hsl(${hue} 70% 55%)`, { rot });
    if (ok !== undefined && odd) mark(g, true, c.cx, c.cy, c.w * 0.5);
    if (ok === false && c.i === value) mark(g, false, c.cx, c.cy, c.w * 0.5);
  }
}

bootGame({
  ...boardGame({ ...oddGame, draw, drawResult: draw }),
  collect: (scene, trial, s, ui) => tapOnce(scene, ui, cellsOf(trial, scene.W, scene.H), { limitMs: trial.ms }),
});
