// Điểm vào Chồng Đĩa.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { tapMany } from '../../core/collect.js';
import { rr, txt } from '../../core/draw2d.js';
import { plateGame, PLATES, CAP, move, same } from './logic.js';
import { tr } from '../../core/i18n.js';

// Vẽ 3 cọc trong vùng (x, y, w, h); held = cọc đang nhấc đĩa
function posts(g, st, x, y, w, h, held = -1) {
  const pw = w / 3, ph = h / 4.2;
  g.fillStyle = '#8d6e3f'; g.fillRect(x, y + h - ph * 0.35, w, ph * 0.35);
  st.forEach((p, i) => {
    const cx = x + pw * (i + 0.5);
    const top = y + h - ph * 0.35 - ph * (CAP[i] + 0.5);
    g.fillStyle = '#6d4c2f'; g.fillRect(cx - pw * 0.04, top, pw * 0.08, y + h - top);
    p.forEach((c, k) => {
      const lift = held === i && k === p.length - 1 ? ph * 1.1 : 0;
      const py = y + h - ph * 0.35 - ph * (k + 1) - lift;
      rr(g, cx - pw * 0.4, py + ph * 0.08, pw * 0.8, ph * 0.84, ph * 0.4, PLATES[c], '#2b2118', 4);
      g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(cx - pw * 0.28, py + ph * 0.22, pw * 0.56, ph * 0.12);
    });
  });
}

function draw(g, W, H, st, goal, held) {
  if (!st) return;
  posts(g, st, W * 0.03, H * 0.08, W * 0.68, H * 0.88, held);
  rr(g, W * 0.74, H * 0.08, W * 0.23, H * 0.5, 20, '#fff3c4', '#c9a23a', 5);
  txt(g, '🎯', W * 0.855, H * 0.15, H * 0.07, '#000', { weight: 'normal' });
  posts(g, goal, W * 0.76, H * 0.2, W * 0.19, H * 0.34);
}

const column = (W) => (x) => (x > W * 0.03 && x < W * 0.71 ? Math.min(2, Math.floor((x - W * 0.03) / (W * 0.68 / 3))) : null);

bootGame({
  ...boardGame({ ...plateGame, draw: (g, W, H, t) => draw(g, W, H, t?.start, t?.goal) }),
  async collect(scene, t, s, ui) {
    let st = t.start, held = -1, moves = 0;
    const hist = [];
    const redraw = () => scene.paint((g, W, H) => draw(g, W, H, st, t.goal, held));
    const res = await tapMany(scene, ui, column(scene.W), (v) => {
      if (v === 'skip') { moves = Infinity; return true; }
      if (v === 'undo') { if (hist.length) { st = hist.pop(); moves--; } held = -1; }
      else if (held < 0) { if (st[v].length) held = v; }
      else {
        const n = move(st, held, v);
        if (n) { hist.push(st); st = n; moves++; }
        held = -1;
      }
      redraw();
      ui.setPrompt(tr(`🍽 Moves: ${moves} · Best: ${t.opt}`, `🍽 Đã đi: ${moves} · Tốt nhất: ${t.opt}`));
      return held < 0 && same(st, t.goal);
    }, { buttons: [
      { value: 'undo', html: '↩', key: 'Backspace', cls: 'diff', label: tr('Undo', 'Hoàn tác') },
      { value: 'skip', html: '⏭', cls: 'diff', label: tr('Skip', 'Bỏ qua') },
    ] });
    return { value: moves, rt: res.rt };
  },
  async feedback(scene, ok) { await scene.feedback(ok); },
});
