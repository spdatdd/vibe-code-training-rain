// Điểm vào Cặp Đôi.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { wait } from '../../core/clock.js';
import { timeScale } from '../../core/settings.js';
import { rr, shape, txt } from '../../core/draw2d.js';
import { pairGame } from './logic.js';

function item(g, it, cx, cy, r) {
  if (it.ch) txt(g, it.ch, cx, cy, r * 2.1, '#2b2118', { font: 'Georgia, "Times New Roman", serif' });
  else shape(g, it.shape, cx, cy, r, it.color);
}

function draw(g, W, H, t, masked) {
  for (const [i, it] of [[0, t?.a], [1, t?.b]]) {
    const x = W * (i ? 0.53 : 0.05), w = W * 0.42;
    rr(g, x, H * 0.1, w, H * 0.8, 40, '#fff', '#c9b9a0', 6);
    if (!it) continue;
    if (masked) txt(g, '?', x + w / 2, H * 0.5, H * 0.4, '#c9b9a0');
    else item(g, it, x + w / 2, H * 0.5, H * 0.26);
  }
}

bootGame({
  ...boardGame({ ...pairGame, draw }),
  // Cấp cao: hình chỉ hiện chớp nhoáng rồi bị che
  async present(scene, t) {
    await scene.flip((g, W, H) => draw(g, W, H, t));
    if (t.flash) {
      await wait(t.flash * timeScale());
      scene.paint((g, W, H) => draw(g, W, H, t, true));
    }
  },
});
