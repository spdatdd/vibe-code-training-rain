// Điểm vào game Đèn Lồng Phố Cổ: người chơi chạm vào đèn trên cảnh 3D rồi bấm Xong.
import { bootGame } from '../../core/runner.js';
import { clock } from '../../core/clock.js';
import { timeScale } from '../../core/settings.js';
import { lanternGame } from './logic.js';
import { LanternScene } from './scene.js';
// Model Meshy nhúng vào bundle (esbuild --loader:.glb=binary)
import denLong from '../../../assets/models/den-long.glb';
import { tr } from '../../core/i18n.js';

bootGame({
  models: { 'den-long': denLong },
  ...lanternGame,
  createScene(el) {
    const scene = new LanternScene(el);
    if (location.hash === '#debug') window.__scene = scene; // chỉ dùng khi kiểm thử
    return scene;
  },

  async present(scene, trial) {
    await scene.setGrid(trial.size);
    await scene.showPattern(trial.targets, trial.showMs * timeScale(), trial.rot);
  },

  // Thu câu trả lời: chạm chọn đèn, bấm Xong để nộp
  async collect(scene, trial, s, ui) {
    const start = clock.game;
    const prompt = (k) => ui.setPrompt(`👆 ${tr("Lit lanterns", "Đèn đã sáng")} ${k}/${trial.n}`);
    prompt(0);
    scene.enableInput(true);
    scene.onChange = prompt;
    ui.setButtons([{ value: 'done', html: '✓', key: 'Enter', cls: 'same', label: tr('Done', 'Xong') }]);
    ui.setMode('free');
    await ui.waitInput('answer');
    scene.enableInput(false);
    scene.onChange = null;
    return { value: scene.selection(), rt: clock.game - start };
  },

  async feedback(scene, ok, trial, selection) {
    await scene.reveal(trial.answerTargets, selection);
    scene.clear();
  },
  clear: (scene) => scene.clear(),
});
