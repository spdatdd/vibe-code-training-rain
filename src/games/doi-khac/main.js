// Điểm vào Cái Gì Đổi.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { wait } from '../../core/clock.js';
import { timeScale } from '../../core/settings.js';
import { tapOnce } from '../../core/collect.js';
import { grid, shape, rr } from '../../core/draw2d.js';
import { changeGame } from './logic.js';
import { tr } from '../../core/i18n.js';

const cellsOf = (W, H) => grid(5, 4, { x: W * 0.04, y: H * 0.05, w: W * 0.92, h: H * 0.9, gap: 0.3 });

function draw(g, W, H, items, mark) {
  const cells = cellsOf(W, H);
  for (const c of cells) rr(g, c.x, c.y, c.w, c.h, 16, '#f1e7d4');
  for (const it of items || []) {
    const c = cells[it.slot];
    shape(g, it.shape, c.cx, c.cy, c.w * 0.36, it.color);
  }
  if (mark !== undefined) { const c = cells[mark]; rr(g, c.x - 6, c.y - 6, c.w + 12, c.h + 12, 20, null, '#2e7d32', 10); }
}

bootGame({
  ...boardGame({ ...changeGame, draw: () => {} }),
  clear: (scene) => scene.paint((g, W, H) => draw(g, W, H, [])),
  async present(scene, t) {
    await scene.flip((g, W, H) => draw(g, W, H, t.before));
    await wait(t.view * timeScale());
    scene.paint((g, W, H) => draw(g, W, H, []));
    await wait(t.gap);
    scene.paint((g, W, H) => draw(g, W, H, t.after));
  },
  collect: (scene, t, s, ui) => {
    ui.setPrompt(tr('👆 What changed?', '👆 Cái gì đã đổi?'));
    return tapOnce(scene, ui, cellsOf(scene.W, scene.H), { limitMs: 7000 });
  },
  async feedback(scene, ok, t) {
    // Nháy qua lại trước/sau để thấy rõ chỗ đổi
    scene.paint((g, W, H) => draw(g, W, H, t.after, t.answer));
    for (let k = 0; k < (ok ? 0 : 2); k++) {
      scene.paint((g, W, H) => draw(g, W, H, t.before, t.answer));
      await wait(350);
      scene.paint((g, W, H) => draw(g, W, H, t.after, t.answer));
      await wait(350);
    }
    await scene.feedback(ok);
  },
});
