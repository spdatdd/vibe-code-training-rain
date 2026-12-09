// Logic Tìm Tổng (cộng nhẩm có mục tiêu): chạm 2 (cấp cao: 3) đồng xu cộng lại đúng bằng số mục tiêu.
import { levelCfg } from '../../core/engine.js';
import { rint, shuffle } from '../../core/draw2d.js';
import { tr } from '../../core/i18n.js';

export const sumGame = {
  key: 'tong-dich',
  title: tr('Target Sum', 'Tổng Đích'),
  howto: [
    tr('The jar shows a <b>target number</b>.', 'Hũ cho biết <b>số đích</b>.'),
    tr('Tap <b>two coins</b> that add up to exactly that number. Tap a coin again to put it back.', 'Chạm <b>hai đồng xu</b> cộng lại đúng bằng số đó. Chạm lại đồng xu để bỏ chọn.'),
    tr('From level 7 you need <b>three coins</b>.', 'Từ cấp 7 cần <b>ba đồng xu</b>.'),
  ],
  // n: số đồng xu; k: số xu cần chọn; max: giá trị lớn nhất
  levels: [
    { n: 5, k: 2, max: 9 }, { n: 6, k: 2, max: 15 }, { n: 6, k: 2, max: 25 }, { n: 8, k: 2, max: 30 },
    { n: 8, k: 2, max: 50 }, { n: 6, k: 3, max: 12 }, { n: 8, k: 3, max: 15 }, { n: 8, k: 3, max: 25 },
    { n: 10, k: 3, max: 40 }, { n: 10, k: 3, max: 60 },
  ].map((l, i) => ({ ...l, responseMs: 9000 + i * 1200 })),
  config: { durationSec: 90 },

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    const coins = [];
    while (coins.length < cfg.n) { const v = rint(s.rnd, 1, cfg.max); if (!coins.includes(v)) coins.push(v); }
    const pickIdx = shuffle(s.rnd, coins.map((_, i) => i)).slice(0, cfg.k);
    const target = pickIdx.reduce((n, i) => n + coins[i], 0);
    return { coins, k: cfg.k, target, responseMs: cfg.responseMs, needsAnswer: true, prompt: tr(`🎯 Make ${target} with ${cfg.k} coins`, `🎯 Ghép ${target} từ ${cfg.k} đồng xu`) };
  },
  // answer = mảng chỉ số đã chọn (bất kỳ cách nào ra đúng tổng đều được)
  check: (t, a) => a.length === t.k && a.reduce((n, i) => n + t.coins[i], 0) === t.target,
  hint: (t) => tr('Start with the biggest coin that fits, then look for the rest.', 'Bắt đầu từ đồng xu lớn nhất còn vừa, rồi tìm phần còn lại.'),
};
