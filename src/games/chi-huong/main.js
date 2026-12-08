// Điểm vào Hướng Hay Chỗ.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { rr, txt, arrow } from '../../core/draw2d.js';
import { wayGame } from './logic.js';
import { tr } from '../../core/i18n.js';

function draw(g, W, H, t) {
  g.fillStyle = '#ece3d2'; g.fillRect(W / 2 - 3, H * 0.25, 6, H * 0.7);
  if (!t) return;
  const way = t.rule === 'way';
  rr(g, W * 0.3, H * 0.03, W * 0.4, H * 0.17, 30, way ? '#e3f2fd' : '#fff3e0', way ? '#1565c0' : '#e65100', 6);
  txt(g, way ? tr('🧭 Way', '🧭 Hướng') : tr('📍 Place', '📍 Vị trí'), W / 2, H * 0.115, H * 0.09, way ? '#0d47a1' : '#bf360c', { font: '"Segoe UI Emoji","Segoe UI",sans-serif' });
  arrow(g, t.dir, W * (t.side === 'left' ? 0.25 : 0.75), H * 0.6, H * 0.22, '#37474f');
}

bootGame(boardGame({ ...wayGame, draw }));
