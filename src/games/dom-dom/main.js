// Điểm vào Đom Đóm Đêm.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { timeScale } from '../../core/settings.js';
import { fireflyGame } from './logic.js';
import { tr } from '../../core/i18n.js';

// Vườn đêm: trời tím than, sao, bụi cỏ
function night(g, W, H) {
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, '#0d1b3e'); gr.addColorStop(1, '#23395d');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,.7)';
  for (let i = 0; i < 40; i++) g.fillRect((i * 337) % W, (i * 191) % (H * 0.6), 3, 3);
  g.fillStyle = '#1b3a2a';
  for (let x = -20; x < W; x += 46) {
    g.beginPath(); g.moveTo(x, H); g.quadraticCurveTo(x + 10, H - 120 - ((x * 7) % 60), x + 30, H - 40 - ((x * 3) % 50)); g.lineTo(x + 46, H); g.fill();
  }
  g.beginPath(); g.arc(W * 0.86, H * 0.16, 46, 0, 7); g.fillStyle = '#fff6c8'; g.fill();
}

function firefly(g, x, y, s) {
  const glow = g.createRadialGradient(x, y + s * 0.3, 2, x, y + s * 0.3, s * 1.6);
  glow.addColorStop(0, 'rgba(230,255,120,1)'); glow.addColorStop(0.35, 'rgba(200,255,80,.55)'); glow.addColorStop(1, 'rgba(200,255,80,0)');
  g.fillStyle = glow; g.beginPath(); g.arc(x, y + s * 0.3, s * 1.6, 0, 7); g.fill();
  g.fillStyle = 'rgba(220,235,255,.7)';
  for (const d of [-1, 1]) { g.beginPath(); g.ellipse(x + d * s * 0.35, y - s * 0.25, s * 0.45, s * 0.2, d * 0.6, 0, 7); g.fill(); }
  g.fillStyle = '#3e2a1a'; g.beginPath(); g.ellipse(x, y - s * 0.1, s * 0.2, s * 0.32, 0, 0, 7); g.fill();
  g.fillStyle = '#f4ff7a'; g.beginPath(); g.ellipse(x, y + s * 0.32, s * 0.24, s * 0.28, 0, 0, 7); g.fill();
}

function moth(g, x, y, s, lure) {
  const wing = lure ? '#e8d98a' : '#9a8a78', dark = lure ? '#c9b65e' : '#6d5f50';
  for (const d of [-1, 1]) {
    g.fillStyle = wing; g.beginPath(); g.ellipse(x + d * s * 0.55, y - s * 0.15, s * 0.6, s * 0.42, d * -0.5, 0, 7); g.fill();
    g.fillStyle = dark; g.beginPath(); g.ellipse(x + d * s * 0.45, y + s * 0.3, s * 0.35, s * 0.25, d * 0.6, 0, 7); g.fill();
    g.fillStyle = 'rgba(60,40,30,.5)'; g.beginPath(); g.arc(x + d * s * 0.6, y - s * 0.15, s * 0.1, 0, 7); g.fill();
  }
  g.fillStyle = '#4a3b2e'; g.beginPath(); g.ellipse(x, y, s * 0.14, s * 0.48, 0, 0, 7); g.fill();
  g.strokeStyle = '#4a3b2e'; g.lineWidth = 3;
  for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x, y - s * 0.4); g.lineTo(x + d * s * 0.25, y - s * 0.75); g.stroke(); }
}

const draw = (g, W, H, t) => {
  night(g, W, H);
  if (!t) return;
  const s = H * 0.13;
  if (t.go) firefly(g, t.x * W, t.y * H, s); else moth(g, t.x * W, t.y * H, s, t.lure);
};

bootGame({
  ...boardGame({ ...fireflyGame, draw, drawResult: (g, W, H) => night(g, W, H) }, { paperColor: '#0d1b3e' }),
  clear: (scene) => scene.paint((g, W, H) => night(g, W, H)),
  // Không bấm trong thời gian bay qua = "để yên" (đúng nếu là bướm)
  async collect(scene, trial, s, ui) {
    ui.setButtons([{ value: 'catch', html: '✋', key: 'Enter', cls: 'same', label: tr('Catch', 'Bắt') }]);
    ui.setMode('answer');
    const r = await ui.waitInput('answer', trial.ms * timeScale(), ui.bar());
    return { value: r.value ?? 'wait', rt: r.rt };
  },
});
