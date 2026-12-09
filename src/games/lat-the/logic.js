// Logic Lật Thẻ Tìm Cặp: lật hai thẻ một lần, tìm hết các cặp giống nhau với ít lượt lật nhất.
import { levelCfg } from '../../core/engine.js';
import { shuffle, sample } from '../../core/draw2d.js';
import { tr } from '../../core/i18n.js';

const FACES = '🌸 🍊 🐟 🏮 🎋 🐓 🍉 🌙 ⭐ 🐢 🍄 🦋 🔔 🎈 🍇 🐝'.split(' ');

export const LAYOUT = { 3: [3, 2], 4: [4, 2], 5: [5, 2], 6: [4, 3], 8: [4, 4], 10: [5, 4], 12: [6, 4] };

export const pairsGame = {
  key: 'lat-the',
  title: tr('Matching Pairs', 'Lật Thẻ Tìm Cặp'),
  howto: [
    tr('All cards are face down. <b>Tap two cards</b> to turn them over.', 'Mọi thẻ đều úp. <b>Chạm hai thẻ</b> để lật lên.'),
    tr('If they match they stay open; if not they turn back. Remember where each picture was!', 'Nếu giống nhau thì thẻ mở luôn; nếu không thì úp lại. Hãy nhớ vị trí từng hình!'),
    tr('Clear the board in as <b>few tries</b> as you can.', 'Lật hết bảng với <b>ít lượt</b> nhất có thể.'),
  ],
  // pairs: số cặp; peek: ms xem trước toàn bộ thẻ (cấp thấp)
  levels: [
    { pairs: 4, peek: 1500 }, { pairs: 5, peek: 1200 }, { pairs: 6, peek: 1000 }, { pairs: 6, peek: 0 },
    { pairs: 8, peek: 1200 }, { pairs: 8, peek: 0 }, { pairs: 10, peek: 800 }, { pairs: 10, peek: 0 },
    { pairs: 12, peek: 600 }, { pairs: 12, peek: 0 },
  ],
  config: { maxTrials: 6, upAfter: 1, downAfter: 1, practice: 1 },

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    const faces = sample(s.rnd, FACES, cfg.pairs);
    const cards = shuffle(s.rnd, [...faces, ...faces]);
    // số lượt "tốt": số cặp + 60% (cộng thêm cho phần phải dò)
    const good = cfg.pairs + Math.ceil(cfg.pairs * 0.6);
    return { cards, pairs: cfg.pairs, peek: cfg.peek, good, ok: cfg.pairs * 2 + 2, needsAnswer: true, prompt: tr('🃏 Find the pairs', '🃏 Tìm các cặp') };
  },
  // answer = số lượt lật (mỗi lượt = 2 thẻ)
  check: (t, tries) => (tries <= t.good ? true : tries <= t.ok ? 'partial' : false),
  points: (t, tries, s, res) => Math.round(t.pairs * 12 * s.level * (res === 'partial' ? 0.5 : 1) + Math.max(0, t.good - tries) * 10),
  resultText: (r, t, tries) => `${r.result === 'correct' ? '✓' : r.result === 'partial' ? '≈' : '✗'} ${tries} ${tr('tries', 'lượt')}${r.points ? ` +${r.points}` : ''}`,
  hint: (t) => tr(`Try to finish in ${t.good} tries or fewer.`, `Cố gắng xong trong ${t.good} lượt hoặc ít hơn.`),
};
