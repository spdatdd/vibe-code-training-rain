// Điểm vào game Thẻ Bài Hai Luật.
import { bootGame } from '../../core/runner.js';
import { cardGame } from './logic.js';
import { CardScene } from './scene.js';

bootGame({
  ...cardGame,
  createScene: (el) => new CardScene(el),
  present: (scene, trial) => scene.show(trial),
  feedback: (scene, ok) => scene.feedback(ok),
  clear: (scene) => scene.clear(),
});
