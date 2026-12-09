// Logic Đom Đóm Đêm (go/no-go): đom đóm phát sáng → bấm Bắt; bướm đêm → để yên cho bay qua.
import { levelCfg } from '../../core/engine.js';
import { rint } from '../../core/draw2d.js';
import { tr } from '../../core/i18n.js';

export const fireflyGame = {
  key: 'dom-dom',
  title: tr('Firefly Night', 'Đêm Đom Đóm'),
  howto: [
    tr('Glowing <b>fireflies</b> and dusty <b>moths</b> appear in the night garden.', 'Những con <b>đom đóm</b> phát sáng và <b>bướm đêm</b> xám bay ra trong vườn đêm.'),
    tr('Firefly ✨: press <b>✋ Catch</b> (or Space) as fast as you can.', 'Đom đóm ✨: bấm <b>✋ Bắt</b> (hoặc phím Cách) thật nhanh.'),
    tr('Moth 🦋: do <b>nothing</b> and let it fly by. Some moths are pale yellow, so look for the glow!', 'Bướm đêm 🦋: <b>đừng bấm</b>, để nó bay qua. Có con bướm màu vàng nhạt, hãy nhìn xem có phát sáng không!'),
  ],
  // nogo: tỉ lệ bướm; lure: tỉ lệ bướm màu vàng nhạt dễ nhầm; ms: thời gian bay qua
  levels: [
    { nogo: 0.25, lure: 0, ms: 1600 }, { nogo: 0.3, lure: 0, ms: 1400 }, { nogo: 0.3, lure: 0.3, ms: 1300 },
    { nogo: 0.3, lure: 0.4, ms: 1150 }, { nogo: 0.35, lure: 0.5, ms: 1050 }, { nogo: 0.35, lure: 0.6, ms: 950 },
    { nogo: 0.4, lure: 0.7, ms: 850 }, { nogo: 0.4, lure: 0.8, ms: 780 }, { nogo: 0.4, lure: 1, ms: 700 },
    { nogo: 0.45, lure: 1, ms: 620 },
  ],
  config: { durationSec: 60 },

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    const go = s.rnd() >= cfg.nogo;
    return {
      go, lure: !go && s.rnd() < cfg.lure, ms: cfg.ms,
      x: rint(s.rnd, 18, 82) / 100, y: rint(s.rnd, 22, 70) / 100, flip: s.rnd() < 0.5,
      answer: go ? 'catch' : 'wait', type: go ? 'go' : 'nogo', needsAnswer: true,
      prompt: tr('✨ Catch fireflies only', '✨ Chỉ bắt đom đóm'),
    };
  },
  check: (t, a) => a === t.answer,
  hint: (t) => (t.go ? tr('It was glowing: a firefly. Press Catch!', 'Nó phát sáng: là đom đóm. Bấm Bắt!') : tr('No glow: a moth. Let it fly by.', 'Không sáng: là bướm đêm. Để nó bay qua.')),
  resultText: (r, t) => (r.result === 'correct' ? (t.go ? `✓ +${r.points}` : `🦋 ✓ +${r.points}`) : t.go ? tr('✗ Missed', '✗ Lỡ mất') : tr('✗ Moth!', '✗ Bướm đêm!')),
  extraStat(s) {
    const nogo = s.trials.filter((t) => t.type === 'nogo');
    if (!nogo.length) return null;
    return { icon: '🦋', label: tr('Moths left alone', 'Bướm đêm bỏ qua đúng'), value: `${nogo.filter((t) => t.result === 'correct').length}/${nogo.length}` };
  },
};
