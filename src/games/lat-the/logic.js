// Logic Lật Thẻ Tìm Cặp: lật hai thẻ một lần, tìm hết các cặp giống nhau với ít lượt lật nhất.
import { shuffle, sample } from '../../core/draw2d.js';

const FACES = '🌸 🍊 🐟 🏮 🎋 🐓 🍉 🌙 ⭐ 🐢 🍄 🦋 🔔 🎈 🍇 🐝'.split(' ');

export const LAYOUT = { 3: [3, 2], 4: [4, 2], 5: [5, 2], 6: [4, 3], 8: [4, 4], 10: [5, 4], 12: [6, 4] };

export const pairsGame = {
  key: 'lat-the',
  title: 'Matching Pairs',
  howto: [
    'All cards are face down. <b>Tap two cards</b> to turn them over.',
    'If they match they stay open; if not they turn back. Remember where each picture was!',
    'Clear the board in as <b>few tries</b> as you can.',
  ],
  // pairs: số cặp; peek: ms xem trước toàn bộ thẻ (cấp thấp)
  levels: [
    { pairs: 3, peek: 1500 }, { pairs: 4, peek: 1500 }, { pairs: 5, peek: 1200 }, { pairs: 6, peek: 1000 },
    { pairs: 6, peek: 0 }, { pairs: 8, peek: 1500 }, { pairs: 8, peek: 0 }, { pairs: 10, peek: 0 },
    { pairs: 10, peek: 0 }, { pairs: 12, peek: 0 },
  ],
  config: { maxTrials: 6, upAfter: 1, downAfter: 1, practice: 1 },

  makeTrial(s) {
    const cfg = this.levels[s.level - 1];
    const faces = sample(s.rnd, FACES, cfg.pairs);
    const cards = shuffle(s.rnd, [...faces, ...faces]);
    // số lượt "tốt": số cặp + 60% (cộng thêm cho phần phải dò)
    const good = cfg.pairs + Math.ceil(cfg.pairs * 0.6);
    return { cards, pairs: cfg.pairs, peek: cfg.peek, good, ok: cfg.pairs * 2 + 2, needsAnswer: true, prompt: '🃏 Find the pairs' };
  },
  // answer = số lượt lật (mỗi lượt = 2 thẻ)
  check: (t, tries) => (tries <= t.good ? true : tries <= t.ok ? 'partial' : false),
  points: (t, tries, s, res) => Math.round(t.pairs * 12 * s.level * (res === 'partial' ? 0.5 : 1) + Math.max(0, t.good - tries) * 10),
  resultText: (r, t, tries) => `${r.result === 'correct' ? '✓' : r.result === 'partial' ? '≈' : '✗'} ${tries} tries${r.points ? ` +${r.points}` : ''}`,
  hint: (t) => `Try to finish in ${t.good} tries or fewer.`,
};
