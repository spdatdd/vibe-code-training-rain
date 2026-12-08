// Điểm vào game Chợ Phiên: trả lời bằng nút, không giới hạn giờ.
import { bootGame } from '../../core/runner.js';
import { clock } from '../../core/clock.js';
import { marketGame } from './logic.js';
import { MarketScene } from './scene.js';
// Model Meshy nhúng vào bundle (esbuild --loader:.glb=binary)
import quayCho from '../../../assets/models/quay-cho.glb';
import nguoiNonla from '../../../assets/models/nguoi-nonla.glb';
import nguoiMu from '../../../assets/models/nguoi-mu.glb';
import nguoiTocDen from '../../../assets/models/nguoi-toc-den.glb';
import nguoiTocBac from '../../../assets/models/nguoi-toc-bac.glb';

bootGame({
  models: {
    'quay-cho': quayCho,
    'nguoi-nonla': nguoiNonla,
    'nguoi-mu': nguoiMu,
    'nguoi-toc-den': nguoiTocDen,
    'nguoi-toc-bac': nguoiTocBac,
  },
  ...marketGame,
  createScene: (el) => {
    const scene = new MarketScene(el);
    if (location.hash === '#debug') window.__scene = scene; // chỉ dùng khi kiểm thử
    return scene;
  },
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
