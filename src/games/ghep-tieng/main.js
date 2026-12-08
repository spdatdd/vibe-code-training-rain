// Điểm vào game Ghép Tiếng Thành Từ.
import { bootGame } from '../../core/runner.js';
import { syllableGame } from './logic.js';
import { SyllableScene } from './scene.js';
// Model Meshy nhúng vào bundle (esbuild --loader:.glb=binary)
import banGo from '../../../assets/models/ban-go.glb';

bootGame({
  ...syllableGame,
  models: { 'ban-go': banGo },
  createScene(el) {
    const scene = new SyllableScene(el);
    if (location.hash === "#debug") window.__scene = scene; // chỉ dùng khi kiểm thử
    return scene;
  },
  present: (scene, trial) => scene.present(trial),
  feedback: (scene, ok, trial, value) => scene.feedback(ok, trial, value),
  clear: (scene) => scene.clear(),
});
