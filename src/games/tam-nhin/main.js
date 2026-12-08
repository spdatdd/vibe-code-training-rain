// Điểm vào Tầm Nhìn Rộng.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { wait } from '../../core/clock.js';
import { timeScale } from '../../core/settings.js';
import { tapOnce } from '../../core/collect.js';
import { emoji, shape, txt } from '../../core/draw2d.js';
import { viewGame, CENTER, SPOTS } from './logic.js';
import { tr } from '../../core/i18n.js';

// Vị trí 8 chỗ quanh tâm (elip theo tỉ lệ bảng)
const spotPos = (i, ring, W, H) => {
  const a = (i / SPOTS) * Math.PI * 2 - Math.PI / 2;
  return { x: W / 2 + Math.cos(a) * W * 0.42 * ring, y: H / 2 + Math.sin(a) * H * 0.4 * ring };
};
const cellsOf = (t, W, H) => Array.from({ length: SPOTS }, (_, i) => {
  const p = spotPos(i, t.ring, W, H), r = H * 0.1;
  return { i, x: p.x - r, y: p.y - r, w: r * 2, h: r * 2 };
});

// mode: 'flash' (hiện), 'mask' (che), 'pick' (chọn chỗ), 'result'
function draw(g, W, H, t, mode = 'mask', value) {
  g.fillStyle = '#e9f1e4'; g.fillRect(0, 0, W, H);
  if (!t) { txt(g, '+', W / 2, H / 2, H * 0.15, '#6b5a48'); return; }
  for (let i = 0; i < SPOTS; i++) {
    const p = spotPos(i, t.ring, W, H);
    g.fillStyle = mode === 'pick' ? '#cfe3c6' : '#dbe7d4';
    g.beginPath(); g.arc(p.x, p.y, H * 0.075, 0, 7); g.fill();
    if (mode === 'flash') {
      if (i === t.spot) shape(g, 'star', p.x, p.y, H * 0.07, '#ffc107');
      else if (t.decoys) shape(g, 'triangle', p.x, p.y, H * 0.055, '#9e9e9e', { stroke: null });
    }
    if (mode === 'result') {
      if (i === t.spot) shape(g, 'star', p.x, p.y, H * 0.07, '#ffc107');
      if (value && i === value.p && i !== t.spot) txt(g, '✗', p.x, p.y, H * 0.1, '#c62828');
    }
  }
  if (mode === 'flash' || mode === 'result') emoji(g, CENTER[t.center][0], W / 2, H / 2, H * 0.2);
  else txt(g, mode === 'pick' ? '⭐?' : '#', W / 2, H / 2, H * 0.12, '#6b5a48');
}

bootGame({
  ...boardGame({ ...viewGame, draw }),
  async present(scene, t) {
    scene.paint((g, W, H) => draw(g, W, H, null));
    await wait(700);
    scene.paint((g, W, H) => draw(g, W, H, t, 'flash'));
    await wait(t.flash * timeScale());
    scene.paint((g, W, H) => draw(g, W, H, t, 'mask'));
  },
  async collect(scene, t, s, ui) {
    ui.setPrompt(tr('🐟 or 🐦 in the middle?', '🐟 hay 🐦 ở giữa?'));
    ui.setButtons(CENTER.map(([e, name], i) => ({ value: i, html: e, key: String(i + 1), cls: 'swatch', label: name })));
    ui.setMode('free');
    const a = await ui.waitInput('answer');
    ui.setPrompt(tr('👆 Where was the ⭐?', '👆 ⭐ ở chỗ nào?'));
    scene.paint((g, W, H) => draw(g, W, H, t, 'pick'));
    const b = await tapOnce(scene, ui, cellsOf(t, scene.W, scene.H));
    return { value: { c: a.value, p: b.value }, rt: a.rt + b.rt };
  },
  async feedback(scene, ok, t, value) {
    scene.paint((g, W, H) => draw(g, W, H, t, 'result', value));
    await scene.feedback(ok);
    await wait(ok ? 300 : 1000);
  },
  resultText: (r, t, v) => `${v.c === t.center ? '✓' : '✗'}${CENTER[t.center][0]}  ${v.p === t.spot ? '✓' : '✗'}⭐${r.points ? `  +${r.points}` : ''}`,
});
