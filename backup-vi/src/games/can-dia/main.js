// Điểm vào game Cân Đĩa.
import { bootGame } from '../../core/runner.js';
import { scaleGame } from './logic.js';
import { ScaleScene } from './scene.js';

bootGame({
  ...scaleGame,
  createScene(el) {
    const scene = new ScaleScene(el);
    if (location.hash === "#debug") window.__scene = scene; // chỉ dùng khi kiểm thử
    return scene;
  },
  present: (scene, trial) => scene.present(trial),
  feedback: (scene, ok, trial) => scene.feedback(ok, trial),
  clear: (scene) => scene.clear(),
});
