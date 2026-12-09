// Điểm vào Đá Qua Suối.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { wait } from '../../core/clock.js';
import { timeScale } from '../../core/settings.js';
import { tapMany } from '../../core/collect.js';
import { txt } from '../../core/draw2d.js';
import { stoneGame, STONES } from './logic.js';
import { tr } from '../../core/i18n.js';

const R = (H) => H * 0.085;
const cellsOf = (W, H) => STONES.map(([x, y], i) => ({ i, x: x * W - R(H) * 1.3, y: y * H - R(H), w: R(H) * 2.6, h: R(H) * 2 }));

// lit: hòn đang sáng; nums: {chỉ số: số thứ tự}; colors: {chỉ số: màu}
function pond(g, W, H, { lit = -1, nums = {}, colors = {} } = {}) {
  const gr = g.createLinearGradient(0, 0, W, H);
  gr.addColorStop(0, '#4fa3c7'); gr.addColorStop(1, '#2b7aa0');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(255,255,255,.25)'; g.lineWidth = 4;
  for (let y = 40; y < H; y += 70) { g.beginPath(); for (let x = 0; x <= W; x += 20) g.lineTo(x, y + Math.sin(x / 60 + y) * 8); g.stroke(); }
  STONES.forEach(([x, y], i) => {
    const cx = x * W, cy = y * H, r = R(H);
    if (i === lit) {
      const glow = g.createRadialGradient(cx, cy, r * 0.5, cx, cy, r * 2.2);
      glow.addColorStop(0, 'rgba(255,230,90,.9)'); glow.addColorStop(1, 'rgba(255,230,90,0)');
      g.fillStyle = glow; g.beginPath(); g.arc(cx, cy, r * 2.2, 0, 7); g.fill();
    }
    g.fillStyle = 'rgba(0,0,0,.2)'; g.beginPath(); g.ellipse(cx + 6, cy + 10, r * 1.3, r * 0.95, 0, 0, 7); g.fill();
    g.fillStyle = i === lit ? '#ffe066' : colors[i] || '#a8a29a';
    g.beginPath(); g.ellipse(cx, cy, r * 1.3, r * 0.95, 0, 0, 7); g.fill();
    g.lineWidth = 5; g.strokeStyle = '#5d5750'; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.3)'; g.beginPath(); g.ellipse(cx - r * 0.4, cy - r * 0.35, r * 0.5, r * 0.25, -0.3, 0, 7); g.fill();
    if (nums[i] !== undefined) txt(g, nums[i], cx, cy, r * 1.1, '#2b2118');
  });
}

bootGame({
  ...boardGame({ ...stoneGame, draw: () => {} }),
  clear: (scene) => scene.paint((g, W, H) => pond(g, W, H)),
  async present(scene, t) {
    scene.paint((g, W, H) => pond(g, W, H));
    await wait(500);
    for (const i of t.seq) {
      scene.paint((g, W, H) => pond(g, W, H, { lit: i }));
      await wait((t.ms || 700) * timeScale());
      scene.paint((g, W, H) => pond(g, W, H));
      await wait((t.ms || 700) * 0.36 * timeScale());
    }
  },
  async collect(scene, t, s, ui) {
    const picks = [];
    const redraw = () => scene.paint((g, W, H) => pond(g, W, H, { nums: Object.fromEntries(picks.map((p, k) => [p, k + 1])) }));
    ui.setPrompt(tr(`👆 Tap the path · 0/${t.seq.length}`, `👆 Chạm lối đi · 0/${t.seq.length}`));
    const res = await tapMany(scene, ui, cellsOf(scene.W, scene.H), (v) => {
      if (v === 'undo') picks.pop();
      else if (!picks.includes(v)) picks.push(v);
      redraw();
      ui.setPrompt(tr(`👆 Tap the path · ${picks.length}/${t.seq.length}`, `👆 Chạm lối đi · ${picks.length}/${t.seq.length}`));
      return picks.length >= t.seq.length;
    }, { buttons: [{ value: 'undo', html: '↩', key: 'Backspace', cls: 'diff', label: tr('Undo', 'Hoàn tác') }] });
    return { value: picks, rt: res.rt };
  },
  async feedback(scene, ok, t, value) {
    const colors = {}, nums = {};
    t.seq.forEach((i, k) => { nums[i] = k + 1; colors[i] = value[k] === i ? '#81c784' : '#ffb74d'; });
    scene.paint((g, W, H) => pond(g, W, H, { nums, colors }));
    await scene.feedback(ok);
    await wait(ok ? 300 : 1300);
  },
});
