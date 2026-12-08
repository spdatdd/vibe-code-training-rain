// Điểm vào game Shipper Phố Cổ: mỗi lượt là một màn đố, người chơi chạm ngã rẽ để chạy xe.
import { bootGame } from '../../core/runner.js';
import { clock, wait } from '../../core/clock.js';
import { shipperGame, initialState, arrive, isDone, bagCount, bit, starsFor } from './logic.js';
import { MapScene } from './scene.js';
// Model Meshy nhúng vào bundle (esbuild --loader:.glb=binary)
import quan from '../../../assets/models/quan.glb';
import nha from '../../../assets/models/nha.glb';
import xeMay from '../../../assets/models/xe-may.glb';
import { tr } from '../../core/i18n.js';

const MAX_TRIES = 3;

bootGame({
  models: { quan, nha, 'xe-may': xeMay },
  ...shipperGame,
  createScene(el) {
    const scene = new MapScene(el);
    if (location.hash === '#debug') window.__scene = scene; // chỉ dùng khi kiểm thử
    return scene;
  },

  async present(scene, trial) {
    scene.setPuzzle(trial.puzzle);
    scene.setState(initialState(trial.puzzle));
    await scene.intro();
  },

  async collect(scene, trial, s, ui) {
    const p = trial.puzzle;
    const t0 = clock.game;
    let st, fuel, hist, undos = 0, fails = 0;

    const reset = () => {
      st = initialState(p);
      fuel = p.fuel;
      hist = [];
      scene.setState(st);
    };
    const status = () => {
      const delivered = p.orders.filter((_, i) => st.delivered & bit(i)).length;
      ui.setPrompt(`⛽ ${fuel}/${p.fuel}  ·  📦 ${bagCount(st)}/${p.cap}  ·  🏠 ${delivered}/${p.orders.length}`);
    };
    const finish = (done, stars = 0) => {
      scene.setReachable(null);
      scene.onNode = null;
      return { value: { done, stars, undos, fails, used: p.fuel - fuel, optimal: p.optimal }, rt: clock.game - t0 };
    };

    reset();
    scene.onNode = (id) => ui.input('answer', { move: id });
    ui.setButtons([
      { value: 'undo', html: '↶', key: 'Backspace', cls: 'diff', label: tr('Undo', 'Lùi') },
      { value: 'restart', html: '⟳', key: 'r', cls: 'diff', label: tr('Restart', 'Làm lại') },
    ]);

    for (;;) {
      status();
      scene.setReachable(fuel > 0 ? st.pos : null);
      ui.setMode('free');
      const { value } = await ui.waitInput('answer');

      if (value === 'undo') {
        if (hist.length) {
          ({ st, fuel } = hist.pop());
          undos++;
          scene.setState(st);
        }
        continue;
      }
      if (value === 'restart') {
        if (hist.length) undos++;
        reset();
        continue;
      }
      if (!value?.move && value?.move !== 0) continue;
      if (fuel <= 0 || !p.adj[st.pos].includes(value.move)) continue;

      hist.push({ st, fuel });
      fuel--;
      scene.setReachable(null);
      await scene.moveTo(st.pos, value.move);
      st = arrive(p, st, value.move);
      scene.setState(st);

      if (isDone(p, st)) return finish(true, starsFor(p.fuel - fuel, p.optimal));
      if (fuel === 0) {
        fails++;
        if (fails >= MAX_TRIES) return finish(false);
        status();
        ui.setMode('none');
        ui.setPrompt(`⛽ ${tr("Out of fuel", "Hết xăng")}  ⟳ ${fails + 1}/${MAX_TRIES}`, 'soft');
        await wait(2600);
        reset();
      }
    }
  },

  feedback: (scene, ok) => scene.feedback(ok),
  clear: (scene) => scene.clear(),
});
