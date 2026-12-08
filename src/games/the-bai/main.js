// Điểm vào game Thẻ Bài Hai Luật.
import { bootGame } from '../../core/runner.js';
import { cardGame } from './logic.js';
import { CardScene } from './scene.js';
// Model Meshy nhúng vào bundle (esbuild --loader:.glb=binary)
import banGo from '../../../assets/models/ban-go.glb';
import chauCay from '../../../assets/models/chau-cay.glb';

bootGame({
  ...cardGame,
  models: { 'ban-go': banGo, 'chau-cay': chauCay },
  createScene: (el) => new CardScene(el),
  present: (scene, trial) => scene.show(trial),
  feedback: (scene, ok) => scene.feedback(ok),
  clear: (scene) => scene.clear(),
});
