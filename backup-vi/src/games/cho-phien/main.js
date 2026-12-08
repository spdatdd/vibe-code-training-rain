// Điểm vào game Chợ Phiên: trả lời bằng nút, không giới hạn giờ.
import { bootGame } from '../../core/runner.js';
import { clock } from '../../core/clock.js';
import { marketGame } from './logic.js';
import { MarketScene } from './scene.js';
// Model Meshy nhúng vào bundle (esbuild --loader:.glb=binary)
import quayCho from '../../../assets/models/quay-cho.glb';

bootGame({
  models: { 'quay-cho': quayCho },
  ...marketGame,
  createScene: (el) => new MarketScene(el),
  present: (scene, trial) => scene.show(trial),

  async collect(scene, trial, s, ui) {
    const t0 = clock.game;
    ui.setButtons(marketGame.buttons(s, trial));
    ui.setMode('free');
    const { value } = await ui.waitInput('answer');
    return { value, rt: clock.game - t0 };
  },

  feedback: (scene, ok) => scene.feedback(ok),
  clear: (scene) => scene.clear(),
});
