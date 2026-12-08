// Logic Đã Thấy Chưa (nhận diện liên tục): đồ vật hiện từng cái — Mới hay Đã thấy?
// Cấp cao: khoảng cách lặp lại xa hơn và có "song sinh" (🍎/🍏) để đánh lừa — song sinh tính là Mới.
import { rint, pick } from '../../core/draw2d.js';

export const ITEMS = '🍎 🍌 🍇 🍉 🍓 🍍 🥕 🌽 🍄 🥐 🧀 🍩 🍪 🎂 ☕ 🍵 🧺 🪴 🌵 🌻 🌹 🍁 🐟 🐢 🐇 🐓 🦆 🐄 🐖 🐑 🐕 🐈 🦉 🐝 🦋 🐌 🚲 🛵 🚗 🚌 ⛵ 🏠 ⛪ 🏮 🎈 🎁 🧸 📚 📷 📻 ⏰ 🔑 🔔 🧭 🧵 🧶 👒 👓 🧤 🧦 👞 🎸 🎻 🥁 🪁 ⚽ 🎲 🧩 📌 🔨 🪣 🧹 🪑 🍳 🥄 🥚 🥥 🫐 🥝 🍐 🍑 🍒 🥑 🍆 🥔 🧅 🧄 🥜'.split(' ');
// Cặp trông giống nhau
export const TWINS = [['🍎', '🍅'], ['🍋', '🍌'], ['🐢', '🐊'], ['🐇', '🐁'], ['🌹', '🌷'], ['🚗', '🚕'], ['☕', '🍵'], ['🐄', '🐂'], ['🦆', '🐓'], ['📚', '📖'], ['🎸', '🎻'], ['🧤', '🧦'], ['🍒', '🫐'], ['🥔', '🥜']];

export const seenGame = {
  key: 'da-thay',
  title: 'Seen It Before?',
  howto: [
    'Things appear <b>one at a time</b>.',
    'If it is the first time you see it, press <b>◀ New</b>. If it already came up, press <b>Seen ▶</b>.',
    'Careful: later a <b>look-alike</b> (red apple vs tomato) is <b>New</b>, not Seen.',
  ],
  // lag: số lượt giữa lần đầu và lần lặp; twin: tỉ lệ đưa song sinh
  levels: [
    { lag: [1, 2], twin: 0, responseMs: 4000 }, { lag: [1, 3], twin: 0, responseMs: 3800 },
    { lag: [2, 4], twin: 0, responseMs: 3600 }, { lag: [2, 5], twin: 0.15, responseMs: 3500 },
    { lag: [3, 6], twin: 0.2, responseMs: 3400 }, { lag: [3, 8], twin: 0.25, responseMs: 3300 },
    { lag: [4, 9], twin: 0.25, responseMs: 3200 }, { lag: [5, 11], twin: 0.3, responseMs: 3000 },
    { lag: [6, 13], twin: 0.3, responseMs: 2800 }, { lag: [8, 16], twin: 0.35, responseMs: 2600 },
  ],

  init(s) { s.shown = []; },

  makeTrial(s) {
    const cfg = this.levels[s.level - 1];
    const k = s.shown.length;
    let item = null, type = 'new';
    if (k > cfg.lag[0] && s.rnd() < 0.45) {
      const lag = Math.min(rint(s.rnd, cfg.lag[0], cfg.lag[1]), k);
      item = s.shown[k - lag];
      type = 'seen';
    } else if (s.rnd() < cfg.twin) {
      // song sinh của một món đã thấy mà chính song sinh chưa xuất hiện
      const cands = TWINS.flatMap(([a, b]) => [[a, b], [b, a]]).filter(([a, b]) => s.shown.includes(a) && !s.shown.includes(b));
      if (cands.length) { item = pick(s.rnd, cands)[1]; type = 'twin'; }
    }
    if (!item) {
      const pool = ITEMS.filter((x) => !s.shown.includes(x));
      item = pick(s.rnd, pool.length ? pool : ITEMS);
      if (!pool.length) s.shown = [];
    }
    s.shown.push(item);
    return { item, answer: type === 'seen' ? 'seen' : 'new', type, needsAnswer: true, prompt: '🤔 New or seen?' };
  },
  buttons: () => [
    { value: 'new', html: '◀ 🆕', key: 'ArrowLeft', cls: 'diff', label: 'New' },
    { value: 'seen', html: '👁 ▶', key: 'ArrowRight', cls: 'same', label: 'Seen' },
  ],
  check: (t, a) => a === t.answer,
  hint: (t) => (t.type === 'seen' ? 'You saw that one earlier.' : t.type === 'twin' ? 'A look-alike! This exact one is new.' : 'This was the first time.'),
};
