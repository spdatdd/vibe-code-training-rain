// Điểm vào game Tục Ngữ Khuyết Chữ.
import { bootGame } from '../../core/runner.js';
import { proverbGame } from './logic.js';
import { ProverbScene } from './scene.js';

bootGame({
  ...proverbGame,
  createScene(el) {
    const scene = new ProverbScene(el);
    if (location.hash === "#debug") window.__scene = scene; // chỉ dùng khi kiểm thử
    return scene;
  },
  present: (scene, trial) => scene.present(trial),
  feedback: (scene, ok, trial) => scene.feedback(ok, trial),
  clear: (scene) => scene.clear(),
});
