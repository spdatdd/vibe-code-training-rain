// Điểm vào Số To Chữ To.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { rr, txt } from '../../core/draw2d.js';
import { bigGame } from './logic.js';
import { tr } from '../../core/i18n.js';

function draw(g, W, H, t) {
  if (!t) return;
  const rule = t.rule === 'value';
  rr(g, W * 0.3, H * 0.03, W * 0.4, H * 0.17, 30, rule ? '#e3f2fd' : '#fff3e0', rule ? '#1565c0' : '#e65100', 6);
  txt(g, rule ? tr('🔢 Bigger number', '🔢 Số lớn hơn') : tr('🔍 Printed bigger', '🔍 In to hơn'), W / 2, H * 0.115, H * 0.075, rule ? '#0d47a1' : '#bf360c', { maxW: W * 0.36, font: '"Segoe UI Emoji","Segoe UI",sans-serif' });
  t.nums.forEach((n, i) => {
    const cx = W * (i ? 0.73 : 0.27);
    rr(g, cx - W * 0.2, H * 0.26, W * 0.4, H * 0.68, 30, '#fff', '#c9b9a0', 5);
    txt(g, n, cx, H * 0.6, H * (i === t.bigPrint ? 0.56 : 0.24), '#2b2118');
  });
}

// Chạm thẳng vào thẻ số bên trái / phải
const tapValue = (t, x, y, W, H) => (y > H * 0.22 ? (x < W / 2 ? 'left' : 'right') : null);

bootGame(boardGame({ ...bigGame, draw, tapValue }));
