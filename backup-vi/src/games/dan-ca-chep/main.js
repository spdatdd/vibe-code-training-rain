// Điểm vào game Đàn Cá Chép.
import { bootGame } from '../../core/runner.js';
import { fishGame } from './logic.js';
import { PondScene } from './scene.js';
// Model Meshy nhúng vào bundle (esbuild --loader:.glb=binary)
import caKoi from '../../../assets/models/ca-koi.glb';
import laSen from '../../../assets/models/la-sen.glb';

bootGame({
  models: { 'ca-koi': caKoi, 'la-sen': laSen },
  ...fishGame,
  createScene: (el) => new PondScene(el),
  present: (scene, trial) => scene.show(trial),
  feedback: (scene, ok) => scene.feedback(ok),
  clear: (scene) => scene.clear(),
});
