// Logic Ai Cao Nhất (suy luận bắc cầu): đọc các gợi ý "A cao hơn B", rồi trả lời ai cao nhất / thấp nhất / đứng thứ hai.
import { shuffle, sample } from '../../core/draw2d.js';

export const ANIMALS = [['🐻', 'Bear'], ['🐰', 'Rabbit'], ['🐱', 'Cat'], ['🐶', 'Dog'], ['🦊', 'Fox'], ['🐼', 'Panda'], ['🐸', 'Frog'], ['🐵', 'Monkey']];

export const tallGame = {
  key: 'ai-cao',
  title: "Who's Tallest?",
  howto: [
    'Read the clues about who is <b>taller</b> or <b>shorter</b> than whom.',
    'Then answer the question: who is the tallest, the shortest, or second tallest?',
    'Tip: line them up in your head from tallest to shortest as you read.',
  ],
  // n: số con vật; mixed: có câu "thấp hơn"; ask: loại câu hỏi
  levels: [
    { n: 3, mixed: false, ask: ['tallest'] }, { n: 3, mixed: false, ask: ['tallest', 'shortest'] },
    { n: 3, mixed: true, ask: ['tallest', 'shortest'] }, { n: 4, mixed: false, ask: ['tallest', 'shortest'] },
    { n: 4, mixed: true, ask: ['tallest', 'shortest'] }, { n: 4, mixed: true, ask: ['second'] },
    { n: 5, mixed: true, ask: ['tallest', 'shortest'] }, { n: 5, mixed: true, ask: ['second', 'shortest'] },
    { n: 5, mixed: true, ask: ['second', 'middle'] }, { n: 6, mixed: true, ask: ['second', 'middle'] },
  ].map((l) => ({ ...l, responseMs: 9000 + l.n * 3000 })),
  config: { durationSec: 120 },

  makeTrial(s) {
    const cfg = this.levels[s.level - 1];
    const order = sample(s.rnd, ANIMALS.map((_, i) => i), cfg.n); // order[0] cao nhất
    const clues = [];
    for (let k = 0; k < cfg.n - 1; k++) {
      const tall = order[k], short = order[k + 1];
      clues.push(cfg.mixed && s.rnd() < 0.5 ? [short, 'shorter', tall] : [tall, 'taller', short]);
    }
    const ask = cfg.ask[Math.floor(s.rnd() * cfg.ask.length)];
    const idx = { tallest: 0, shortest: cfg.n - 1, second: 1, middle: Math.floor(cfg.n / 2) }[ask];
    const q = { tallest: 'Who is the TALLEST?', shortest: 'Who is the SHORTEST?', second: 'Who is SECOND tallest?', middle: 'Who is in the MIDDLE?' }[ask];
    return { order, clues: shuffle(s.rnd, clues), options: shuffle(s.rnd, order), ask, q, answer: order[idx], needsAnswer: true, prompt: `📏 ${q}` };
  },
  buttons: (s, t) => t.options.map((a, i) => ({ value: a, html: ANIMALS[a][0], key: String(i + 1), cls: 'swatch', label: ANIMALS[a][1] })),
  check: (t, a) => a === t.answer,
  hint: (t) => `Tallest to shortest: ${t.order.map((a) => ANIMALS[a][0]).join(' > ')}`,
};
