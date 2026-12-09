// Điểm vào game Cân Đĩa.
import { bootGame } from '../../core/runner.js';
import { scaleGame } from './logic.js';
import { ScaleScene } from './scene.js';
// Model Meshy nhúng vào bundle (esbuild --loader:.glb=binary)
import banGo from '../../../assets/models/ban-go.glb';
import baoGao from '../../../assets/models/bao-gao.glb';

bootGame({
  ...scaleGame,
  models: { 'ban-go': banGo, 'bao-gao': baoGao },
  createScene(el) {
    const scene = new ScaleScene(el);
    if (location.hash === "#debug") window.__scene = scene; // chỉ dùng khi kiểm thử
    return scene;
  },
  present: (scene, trial) => scene.present(trial),
  feedback: (scene, ok, trial) => scene.feedback(ok, trial),
  pickAt: (scene, trial, x, y) => scene.sideAt(x, y), // chạm thẳng vào đĩa cân
  clear: (scene) => scene.clear(),
});
