// Điểm vào game Đàn Chim Sẻ.
import { bootGame } from '../../core/runner.js';
import { birdGame } from './logic.js';
import { timeScale } from '../../core/settings.js';
import { BranchScene } from './scene.js';
// Model Meshy nhúng vào bundle (esbuild --loader:.glb=binary)
import chimSe from '../../../assets/models/chim-se.glb';
import cay from '../../../assets/models/cay.glb';

bootGame({
  models: { 'chim-se': chimSe, cay },
  ...birdGame,
  createScene: (el) => new BranchScene(el),
  present: (scene, trial) => scene.show({ ...trial, showMs: trial.showMs * timeScale() }),
  feedback: (scene, ok, trial, value) => scene.feedback(ok, value),
  pickAt: (scene, trial, x, y) => scene.sideAt(x, y), // chạm thẳng vào cành
  clear: (scene) => scene.clear(),
});
