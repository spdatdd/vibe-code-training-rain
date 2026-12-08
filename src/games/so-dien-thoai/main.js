// Điểm vào Số Điện Thoại: màn hình điện thoại trên bảng, bàn phím số ở dưới.
import { bootGame } from '../../core/runner.js';
import { boardGame } from '../../core/board.js';
import { wait } from '../../core/clock.js';
import { timeScale } from '../../core/settings.js';
import { tapMany } from '../../core/collect.js';
import { rr, txt } from '../../core/draw2d.js';
import { phoneGame } from './logic.js';
import { tr } from '../../core/i18n.js';

// Màn hình: big = chữ số đang hiện; typed = chuỗi đã bấm; slots = số ô
function screen(g, W, H, { big, typed, slots, note, color }) {
  rr(g, W * 0.06, H * 0.08, W * 0.88, H * 0.84, 50, '#263238', '#111', 8);
  rr(g, W * 0.1, H * 0.15, W * 0.8, H * 0.7, 30, '#cfe8d0');
  if (note) txt(g, note, W / 2, H * 0.25, H * 0.08, '#2e5e3a');
  if (big !== undefined) txt(g, big, W / 2, H * 0.55, H * 0.46, '#1b3a24');
  if (slots) {
    const w = Math.min(W * 0.09, (W * 0.74) / slots);
    for (let i = 0; i < slots; i++) {
      const x = W / 2 + (i - slots / 2) * w;
      rr(g, x + 6, H * 0.42, w - 12, H * 0.26, 14, '#fff', '#2e5e3a', 4);
      if (typed?.[i] !== undefined) txt(g, typed[i], x + w / 2, H * 0.55, H * 0.18, color?.[i] || '#1b3a24');
    }
  }
}

const KEYS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((d) => ({ value: String(d), html: String(d), key: String(d), cls: 'swatch' }));

bootGame({
  ...boardGame({ ...phoneGame, draw: () => {} }),
  clear: (scene) => scene.paint((g, W, H) => screen(g, W, H, {})),
  async present(scene, t) {
    scene.paint((g, W, H) => screen(g, W, H, { note: '📞' }));
    await wait(500);
    for (let i = 0; i < t.digits.length; i++) {
      scene.paint((g, W, H) => screen(g, W, H, { big: t.digits[i], note: `${i + 1}/${t.digits.length}` }));
      await wait(850 * timeScale());
      scene.paint((g, W, H) => screen(g, W, H, { note: `${i + 1}/${t.digits.length}` }));
      await wait(200 * timeScale());
    }
  },
  async collect(scene, t, s, ui) {
    let typed = '';
    const note = t.back ? tr('🔁 Type it BACKWARDS', '🔁 Bấm NGƯỢC LẠI') : tr('⌨️ Type the number', '⌨️ Bấm lại số');
    const redraw = () => scene.paint((g, W, H) => screen(g, W, H, { typed, slots: t.answer.length, note }));
    redraw();
    ui.setPrompt(t.back ? tr('🔁 Backwards!', '🔁 Ngược lại!') : tr('⌨️ Type the number', '⌨️ Bấm lại số'));
    const res = await tapMany(scene, ui, [], (v) => {
      if (v === 'del') typed = typed.slice(0, -1);
      else typed += v;
      redraw();
      return typed.length >= t.answer.length;
    }, { buttons: [...KEYS, { value: 'del', html: '⌫', key: 'Backspace', cls: 'diff', label: tr('Delete', 'Xoá') }] });
    return { value: typed, rt: res.rt };
  },
  async feedback(scene, ok, t, value) {
    const color = [...value].map((d, i) => (d === t.answer[i] ? '#1b5e20' : '#c62828'));
    scene.paint((g, W, H) => screen(g, W, H, { typed: value, slots: t.answer.length, color, note: ok ? '✓' : t.answer }));
    await scene.feedback(ok);
    await wait(ok ? 400 : 1200);
  },
});
