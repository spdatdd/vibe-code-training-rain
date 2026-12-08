// Điểm vào game Ghép Gạch Hoa: kéo thả mảnh vào khung (hoặc chạm chọn mảnh, chạm ô), xoay, gợi ý.
import { tr } from '../../core/i18n.js';
import { bootGame } from '../../core/runner.js';
import { clock } from '../../core/clock.js';
import { beep } from '../../core/store.js';
import { tileGame, Board } from './logic.js';
import { TileScene } from './scene.js';

bootGame({
  ...tileGame,
  createScene(el) {
    const scene = new TileScene(el);
    if (location.hash === '#debug') window.__scene = scene; // chỉ dùng khi kiểm thử
    return scene;
  },

  async present(scene, trial) {
    scene.setPuzzle(trial);
    scene.sync(new Board(trial.w, trial.h, trial.pieces), null);
    await scene.intro();
  },

  async collect(scene, trial, s, ui) {
    const t0 = clock.game;
    const b = new Board(trial.w, trial.h, trial.pieces);
    let sel = null, hints = 0;
    const btns = [{ value: 'hint', html: '💡', key: 'h', cls: 'diff', label: tr('Hint', 'Gợi ý') }];
    if (trial.rot) btns.unshift({ value: 'rot', html: '⟳', key: 'r', cls: 'same', label: tr('Rotate', 'Xoay') });
    ui.setButtons(btns);
    scene.onTap = (v) => ui.input('answer', v);

    while (!b.full()) {
      scene.sync(b, sel);
      ui.setPrompt(sel === null ? tr('👆 Drag a tile into the frame', '👆 Kéo mảnh vào khung') : tr('👆 ▦ Tap a square to place', '👆 ▦ Chạm ô để đặt'));
      ui.setMode('free');
      const { value } = await ui.waitInput('answer');
      if (value === 'rot') { if (sel !== null) b.turn(sel); }
      else if (value === 'hint') { hints++; b.hint(); sel = null; }
      else if (value?.drop !== undefined) {
        // kéo thả: thả ngoài khung thì thôi, thả trong khung mà không vừa thì kêu và mảnh về chỗ cũ
        if (value.at && b.placeAt(value.drop, value.at)) sel = null;
        else if (value.at) beep(false);
        else if (b.get(value.drop).at) { b.take(value.drop); sel = null; } // kéo mảnh đã đặt ra ngoài = lấy ra
      } else if (value?.piece !== undefined) {
        const p = b.get(value.piece);
        if (p.at) { b.take(p.id); sel = p.id; } else sel = sel === p.id ? null : p.id;
      } else if (value?.cell && sel !== null) {
        if (b.place(sel, value.cell)) sel = null;
        else beep(false);
      }
    }
    scene.sync(b, null);
    scene.onTap = null;
    return { value: { done: true, hints }, rt: clock.game - t0 };
  },

  feedback: (scene, ok) => scene.feedback(ok),
  clear: (scene) => scene.clear(),
});
