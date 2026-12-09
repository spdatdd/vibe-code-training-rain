// Logic Ai Cao Nhất (suy luận bắc cầu): đọc các gợi ý "A cao hơn B", rồi trả lời ai cao nhất / thấp nhất / đứng thứ hai.
import { levelCfg } from '../../core/engine.js';
import { shuffle, sample } from '../../core/draw2d.js';
import { tr } from '../../core/i18n.js';

export const ANIMALS = [['🐻', tr('Bear', 'Gấu')], ['🐰', tr('Rabbit', 'Thỏ')], ['🐱', tr('Cat', 'Mèo')], ['🐶', tr('Dog', 'Chó')], ['🦊', tr('Fox', 'Cáo')], ['🐼', tr('Panda', 'Gấu trúc')], ['🐸', tr('Frog', 'Ếch')], ['🐵', tr('Monkey', 'Khỉ')]];

export const tallGame = {
  key: 'ai-cao',
  title: tr("Who's Tallest?", 'Ai Cao Nhất?'),
  howto: [
    tr('Read the clues about who is <b>taller</b> or <b>shorter</b> than whom.', 'Đọc các gợi ý xem ai <b>cao hơn</b> hay <b>thấp hơn</b> ai.'),
    tr('Then answer the question: who is the tallest, the shortest, or second tallest?', 'Rồi trả lời câu hỏi: ai cao nhất, ai thấp nhất, hay ai cao thứ nhì?'),
    tr('Tip: line them up in your head from tallest to shortest as you read.', 'Mẹo: vừa đọc vừa xếp hàng trong đầu từ cao nhất đến thấp nhất.'),
  ],
  // n: số con vật; mixed: có câu "thấp hơn"; ask: loại câu hỏi
  levels: [
    { n: 3, mixed: false, ask: ['tallest', 'shortest'] }, { n: 3, mixed: true, ask: ['tallest', 'shortest'] },
    { n: 4, mixed: true, ask: ['tallest', 'shortest'] }, { n: 4, mixed: true, ask: ['second'] },
    { n: 5, mixed: true, ask: ['tallest', 'shortest'] }, { n: 5, mixed: true, ask: ['second', 'shortest'] },
    { n: 5, mixed: true, ask: ['second', 'middle'] }, { n: 6, mixed: true, ask: ['tallest', 'shortest'] },
    { n: 6, mixed: true, ask: ['second', 'middle'] }, { n: 6, mixed: true, ask: ['second', 'middle'], fast: true },
  ].map((l) => ({ ...l, responseMs: (9000 + l.n * 3000) * (l.fast ? 0.7 : 1) })),
  config: { durationSec: 120 },

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    const order = sample(s.rnd, ANIMALS.map((_, i) => i), cfg.n); // order[0] cao nhất
    const clues = [];
    for (let k = 0; k < cfg.n - 1; k++) {
      const tall = order[k], short = order[k + 1];
      clues.push(cfg.mixed && s.rnd() < 0.5 ? [short, 'shorter', tall] : [tall, 'taller', short]);
    }
    const ask = cfg.ask[Math.floor(s.rnd() * cfg.ask.length)];
    const idx = { tallest: 0, shortest: cfg.n - 1, second: 1, middle: Math.floor(cfg.n / 2) }[ask];
    const q = { tallest: tr('Who is the TALLEST?', 'Ai CAO NHẤT?'), shortest: tr('Who is the SHORTEST?', 'Ai THẤP NHẤT?'), second: tr('Who is SECOND tallest?', 'Ai cao THỨ NHÌ?'), middle: tr('Who is in the MIDDLE?', 'Ai ở GIỮA?') }[ask];
    return { order, clues: shuffle(s.rnd, clues), options: shuffle(s.rnd, order), ask, q, answer: order[idx], needsAnswer: true, prompt: `📏 ${q}` };
  },
  buttons: (s, t) => t.options.map((a, i) => ({ value: a, html: ANIMALS[a][0], key: String(i + 1), cls: 'swatch', label: ANIMALS[a][1] })),
  check: (t, a) => a === t.answer,
  hint: (t) => tr(`Tallest to shortest: ${t.order.map((a) => ANIMALS[a][0]).join(' > ')}`, `Từ cao đến thấp: ${t.order.map((a) => ANIMALS[a][0]).join(' > ')}`),
};
