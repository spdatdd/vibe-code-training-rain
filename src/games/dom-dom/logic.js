// Logic Đom Đóm Đêm (go/no-go): đom đóm phát sáng → bấm Bắt; bướm đêm → để yên cho bay qua.
import { rint } from '../../core/draw2d.js';

export const fireflyGame = {
  key: 'dom-dom',
  title: 'Firefly Night',
  howto: [
    'Glowing <b>fireflies</b> and dusty <b>moths</b> appear in the night garden.',
    'Firefly ✨: press <b>✋ Catch</b> (or Space) as fast as you can.',
    'Moth 🦋: do <b>nothing</b> and let it fly by. Some moths are pale yellow, so look for the glow!',
  ],
  // nogo: tỉ lệ bướm; lure: tỉ lệ bướm màu vàng nhạt dễ nhầm; ms: thời gian bay qua
  levels: [
    { nogo: 0.25, lure: 0, ms: 1800 }, { nogo: 0.25, lure: 0, ms: 1600 }, { nogo: 0.3, lure: 0, ms: 1400 },
    { nogo: 0.3, lure: 0.3, ms: 1300 }, { nogo: 0.3, lure: 0.4, ms: 1150 }, { nogo: 0.35, lure: 0.5, ms: 1050 },
    { nogo: 0.35, lure: 0.6, ms: 950 }, { nogo: 0.4, lure: 0.7, ms: 850 }, { nogo: 0.4, lure: 0.8, ms: 780 },
    { nogo: 0.4, lure: 1, ms: 700 },
  ],
  config: { durationSec: 60 },

  makeTrial(s) {
    const cfg = this.levels[s.level - 1];
    const go = s.rnd() >= cfg.nogo;
    return {
      go, lure: !go && s.rnd() < cfg.lure, ms: cfg.ms,
      x: rint(s.rnd, 18, 82) / 100, y: rint(s.rnd, 22, 70) / 100, flip: s.rnd() < 0.5,
      answer: go ? 'catch' : 'wait', type: go ? 'go' : 'nogo', needsAnswer: true,
      prompt: '✨ Catch fireflies only',
    };
  },
  check: (t, a) => a === t.answer,
  hint: (t) => (t.go ? 'It was glowing: a firefly. Press Catch!' : 'No glow: a moth. Let it fly by.'),
  resultText: (r, t) => (r.result === 'correct' ? (t.go ? `✓ +${r.points}` : `🦋 ✓ +${r.points}`) : t.go ? '✗ Missed' : '✗ Moth!'),
  extraStat(s) {
    const nogo = s.trials.filter((t) => t.type === 'nogo');
    if (!nogo.length) return null;
    return { icon: '🦋', label: 'Moths left alone', value: `${nogo.filter((t) => t.result === 'correct').length}/${nogo.length}` };
  },
};
