// Điểm vào Xếp Lại Chữ: ô chữ gỗ ở hàng dưới, chữ đã chọn hiện ở hàng trên.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { tapMany } from '../../core/collect.js';
import { row, rr, txt, emoji } from '../../core/draw2d.js';
import { scrambleGame, CLUE } from './logic.js';
import { tr } from '../../core/i18n.js';

const tilesOf = (t, W, H) => row(t.letters.length, { y: H * 0.6, w: W * 0.9, h: H * 0.32, W, gap: 0.15 });

function draw(g, W, H, t, picks = [], state) {
  if (!t) return;
  const n = t.letters.length;
  const slots = row(t.word.length, { y: H * 0.18, w: W * (t.clue ? 0.7 : 0.9), h: H * 0.3, W: W * (t.clue ? 1.18 : 1), gap: 0.15 });
  if (t.clue && CLUE[t.word]) emoji(g, CLUE[t.word], W * 0.1, H * 0.33, H * 0.2);
  // Dấu cách trong từ (tiếng Việt) = ô trống không gạch chân; k = chỉ số chữ cái tương ứng
  let k = -1;
  slots.forEach((c, i) => {
    if (t.word[i] === ' ') return;
    k++;
    const color = state === undefined ? '#2b2118' : state ? '#2e7d32' : '#c62828';
    rr(g, c.x, c.y + c.h * 0.92, c.w, 8, 4, '#8a5a2b');
    const ch = state === false ? t.word[i] : picks[k] !== undefined ? t.letters[picks[k]] : '';
    if (ch) txt(g, ch, c.cx, c.cy, c.h * 0.7, color);
  });
  tilesOf(t, W, H).forEach((c) => {
    const used = picks.includes(c.i);
    rr(g, c.x, c.y, c.w, c.h, 16, used ? '#e8dcc8' : '#f3d9a4', used ? '#c9b9a0' : '#8a5a2b', 5);
    if (!used) txt(g, t.letters[c.i], c.cx, c.cy, c.h * 0.62, '#3e2723');
  });
}

bootGame({
  ...boardGame({ ...scrambleGame, draw }),
  async collect(scene, t, s, ui) {
    const picks = [];
    const res = await tapMany(scene, ui, tilesOf(t, scene.W, scene.H), (v) => {
      if (v === 'del') picks.pop();
      else if (!picks.includes(v)) picks.push(v);
      scene.paint((g, W, H) => draw(g, W, H, t, picks));
      return picks.length === t.letters.length;
    }, { limitMs: t.responseMs, buttons: [{ value: 'del', html: '⌫', key: 'Backspace', cls: 'diff', label: tr('Delete', 'Xoá') }] });
    if (res.timeout) return { value: null, rt: res.rt };
    t.picks = picks;
    return { value: picks.map((i) => t.letters[i]).join(''), rt: res.rt };
  },
  async feedback(scene, ok, t) {
    scene.paint((g, W, H) => draw(g, W, H, t, t.picks || [], ok));
    await scene.feedback(ok);
    if (!ok) await new Promise((r) => setTimeout(r, 1000));
  },
});
