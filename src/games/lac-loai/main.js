// Điểm vào Từ Lạc Loài: 4 thẻ chữ trên bảng, cùng thứ tự với 4 nút.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { rr, txt } from '../../core/draw2d.js';
import { oddWordGame } from './logic.js';

function draw(g, W, H, t, value, ok) {
  if (!t) return;
  t.options.forEach((w, i) => {
    const x = W * (0.03 + (i % 2) * 0.485), y = H * (0.05 + Math.floor(i / 2) * 0.47), cw = W * 0.455, ch = H * 0.43;
    let fill = '#fff', border = '#c9b9a0';
    if (ok !== undefined && w === t.answer) { fill = '#c8e6c9'; border = '#2e7d32'; }
    else if (ok === false && w === value) { fill = '#ffcdd2'; border = '#c62828'; }
    rr(g, x, y, cw, ch, 24, fill, border, 6);
    txt(g, i + 1, x + 40, y + 40, ch * 0.16, '#8a5a2b');
    txt(g, w, x + cw / 2, y + ch / 2, ch * 0.32, '#2b2118', { maxW: cw * 0.85 });
  });
}

bootGame(boardGame({ ...oddWordGame, draw, drawResult: draw, wrongWait: 1400 }));
