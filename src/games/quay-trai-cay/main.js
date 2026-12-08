// Điểm vào game Quầy Trái Cây: nối logic với cảnh 3D qua khung chung.
import { bootGame } from '../../core/runner.js';
import { fruitGame } from './logic.js';
import { FruitScene } from './scene.js';
// Model Meshy nhúng vào bundle (esbuild --loader:.glb=binary)
import cam from '../../../assets/models/cam.glb';
import chuoi from '../../../assets/models/chuoi.glb';
import xoai from '../../../assets/models/xoai.glb';
import duahau from '../../../assets/models/duahau.glb';
import tao from '../../../assets/models/tao.glb';
import nho from '../../../assets/models/nho.glb';
import chanh from '../../../assets/models/chanh.glb';
import quayCho from '../../../assets/models/quay-cho.glb';
import thanhLong from '../../../assets/models/thanh-long.glb';

bootGame({
  ...fruitGame,
  models: { cam, chuoi, xoai, duahau, tao, nho, chanh, 'quay-cho': quayCho, 'thanh-long': thanhLong },
  createScene: (el) => new FruitScene(el),
  present: (scene, trial) => scene.show(trial.fruit.id),
  feedback: (scene, ok) => scene.feedback(ok),
  clear: (scene) => scene.clear(),
});
