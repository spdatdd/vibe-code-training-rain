// Điểm vào game Ngã Tư Xe Máy: mỗi lượt là một đợt xe chạy liên tục, người chơi gạt mũi tên.
import { tr } from '../../core/i18n.js';
import { bootGame } from '../../core/runner.js';
import { clock } from '../../core/clock.js';
import { beep } from '../../core/store.js';
import { timeScale } from '../../core/settings.js';
import { trafficGame, LAYOUTS, switchCount, stepBike, bikePos } from './logic.js';
import { TrafficScene } from './scene.js';
// Model Meshy nhúng vào bundle (esbuild --loader:.glb=binary)
import xeMay from '../../../assets/models/xe-may.glb';

bootGame({
  models: { 'xe-may': xeMay },
  ...trafficGame,
  createScene(el) {
    const scene = new TrafficScene(el);
    if (location.hash === '#debug') window.__scene = scene; // chỉ dùng khi kiểm thử
    return scene;
  },

  async present(scene, trial) {
    scene.setLayout(trial.dests);
    trial.switches = Array(switchCount(trial.dests)).fill(0);
    scene.setSwitches(trial.switches);
    await scene.intro();
  },

  async collect(scene, trial, s, ui) {
    const L = LAYOUTS[trial.dests];
    const sw = trial.switches;
    const total = trial.colors.length;
    const bikes = [];
    let ok = 0, arrived = 0;
    const t0 = clock.game;
    const slow = timeScale(); // chế độ chậm: xe chạy chậm, thả thưa hơn
    let last = t0;

    ui.setButtons(sw.map((_, j) => ({ value: j, html: `⇄ ${j + 1}`, key: String(j + 1), label: `${tr("Switch junction", "Đổi hướng ngã rẽ")} ${j + 1}` })));
    ui.setMode('free');
    scene.onSwitch = (j) => ui.input('answer', j);

    while (arrived < total) {
      const { value } = await ui.waitInput('answer', 40);
      if (value !== null) { sw[value] ^= 1; scene.setSwitches(sw); }
      const now = clock.game;
      const dt = (now - last) / 1000;
      last = now;
      // Thả xe mới theo khoảng cách thời gian
      if (bikes.length < total && now - t0 >= bikes.length * trial.gap * slow * 1000) {
        bikes.push({ id: bikes.length, color: trial.colors[bikes.length], from: 'start', to: 'j0', t: 0, done: false });
      }
      for (const b of bikes) {
        if (b.done) continue;
        stepBike(L, b, (trial.speed / slow) * dt, sw);
        if (b.done) {
          arrived++;
          const good = b.leaf === b.color;
          if (good) ok++;
          beep(good);
          scene.arrive(b.id, b.leaf, good);
        }
      }
      scene.syncBikes(bikes.filter((b) => !b.done).map((b) => ({ id: b.id, color: b.color, ...bikePos(L, b) })));
      ui.setPrompt(`🛵 ${arrived}/${total}  ·  ✓ ${ok}`);
    }
    scene.onSwitch = null;
    return { value: { ok, total }, rt: clock.game - t0 };
  },

  feedback: (scene) => scene.feedback(),
  clear: (scene) => scene.clear(),
});
