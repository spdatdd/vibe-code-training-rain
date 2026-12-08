// Điểm vào game Màu hay Chữ.
import { bootGame } from '../../core/runner.js';
import { colorWordGame } from './logic.js';
import { SignScene } from './scene.js';

bootGame({
  ...colorWordGame,
  createScene: (el) => new SignScene(el),
  present: (scene, trial) => scene.show(trial.word, trial.ink.hex),
  feedback: (scene, ok) => scene.feedback(ok),
  clear: (scene) => scene.clear(),
});
