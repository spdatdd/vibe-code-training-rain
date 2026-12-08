// Điểm vào Từ Sinh Đôi.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { rr, txt } from '../../core/draw2d.js';
import { synGame } from './logic.js';
import { tr } from '../../core/i18n.js';

function draw(g, W, H, t) {
  if (!t) return;
  const syn = t.mode === 'syn';
  rr(g, W * 0.3, H * 0.06, W * 0.4, H * 0.18, 30, syn ? '#e3f2fd' : '#fce4ec', syn ? '#1565c0' : '#ad1457', 6);
  txt(g, syn ? tr('🟰 Same', '🟰 Cùng nghĩa') : tr('↔️ Opposite', '↔️ Trái nghĩa'), W / 2, H * 0.15, H * 0.09, syn ? '#0d47a1' : '#880e4f', { font: '"Segoe UI Emoji","Segoe UI",sans-serif' });
  rr(g, W * 0.12, H * 0.34, W * 0.76, H * 0.52, 40, '#fff', '#c9b9a0', 6);
  txt(g, t.word, W / 2, H * 0.6, H * 0.24, '#2b2118', { maxW: W * 0.7, font: 'Georgia, "Times New Roman", serif' });
}

bootGame(boardGame({ ...synGame, draw }));
