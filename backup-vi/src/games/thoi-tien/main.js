// Điểm vào game Thối Tiền Ở Chợ.
import { bootGame } from '../../core/runner.js';
import { changeGame } from './logic.js';
import { ChangeScene } from './scene.js';

bootGame({
  ...changeGame,
  createScene(el) {
    const scene = new ChangeScene(el);
    if (location.hash === "#debug") window.__scene = scene; // chỉ dùng khi kiểm thử
    return scene;
  },
  present: (scene, trial) => scene.present(trial),
  feedback: (scene, ok, trial) => scene.feedback(ok, trial),
  clear: (scene) => scene.clear(),
});
