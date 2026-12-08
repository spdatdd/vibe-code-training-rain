// Logic Ghép Tiếng Thành Từ: cho một tiếng, chọn tiếng ghép vào để thành từ có nghĩa.
// Mỗi mục có 3 tiếng sai chọn tay sẵn (ghép vào không thành từ) để tránh trường hợp "sai mà vẫn đúng".

// [first part, correct second part, [3 wrong parts that do not form a word]]
export const WORDS = [
  ['sun', 'flower', ['spoon', 'goat', 'ladder']],
  ['rain', 'bow', ['sock', 'desk', 'carrot']],
  ['foot', 'ball', ['cup', 'pear', 'onion']],
  ['tooth', 'brush', ['goat', 'lamp', 'carrot']],
  ['butter', 'fly', ['desk', 'sock', 'ladder']],
  ['bed', 'room', ['goat', 'pear', 'kite']],
  ['bath', 'tub', ['kite', 'onion', 'tiger']],
  ['snow', 'man', ['desk', 'pear', 'button']],
  ['fire', 'place', ['pear', 'sock', 'pillow']],
  ['pop', 'corn', ['desk', 'goat', 'pillow']],
  ['pan', 'cake', ['goat', 'sock', 'kite']],
  ['cup', 'board', ['onion', 'goat', 'river']],
  ['door', 'bell', ['pear', 'onion', 'tiger']],
  ['home', 'work', ['pear', 'kite', 'onion']],
  ['sea', 'shell', ['desk', 'onion', 'button']],
  ['wheel', 'chair', ['onion', 'kite', 'pear']],
  ['post', 'card', ['onion', 'goat', 'carrot']],
  ['news', 'paper', ['goat', 'onion', 'tiger']],
  ['grand', 'father', ['desk', 'onion', 'kite']],
  ['arm', 'chair', ['kite', 'onion', 'pillow']],
  ['hand', 'bag', ['pear', 'kite', 'carrot']],
  ['head', 'ache', ['pear', 'goat', 'onion']],
  ['week', 'end', ['pear', 'goat', 'sock']],
  ['birth', 'day', ['goat', 'pear', 'desk']],
  ['moon', 'light', ['goat', 'desk', 'sock']],
  ['star', 'fish', ['desk', 'sock', 'onion']],
  ['cow', 'boy', ['desk', 'pear', 'kite']],
  ['tea', 'pot', ['goat', 'kite', 'tiger']],
  ['water', 'fall', ['goat', 'pear', 'desk']],
  ['air', 'plane', ['goat', 'pear', 'onion']],
  ['rail', 'way', ['goat', 'onion', 'pillow']],
  ['sand', 'castle', ['pear', 'goat', 'sock']],
  ['key', 'hole', ['pear', 'goat', 'onion']],
  ['book', 'shelf', ['goat', 'onion', 'pear']],
  ['lady', 'bug', ['desk', 'onion', 'kite']],
  ['pine', 'apple', ['desk', 'sock', 'goat']],
  ['honey', 'moon', ['desk', 'sock', 'goat']],
  ['eye', 'brow', ['pear', 'goat', 'kite']],
  ['hair', 'cut', ['pear', 'goat', 'kite']],
  ['grape', 'fruit', ['desk', 'sock', 'goat']],
  ['table', 'cloth', ['goat', 'pear', 'onion']],
  ['life', 'boat', ['pear', 'onion', 'desk']],
  ['note', 'book', ['goat', 'onion', 'kite']],
  ['day', 'dream', ['goat', 'onion', 'pear']],
  ['horse', 'shoe', ['desk', 'pear', 'onion']],
  ['bird', 'cage', ['desk', 'onion', 'sock']],
  ['cheese', 'cake', ['goat', 'kite', 'sock']],
  ['ear', 'ring', ['goat', 'desk', 'kite']],
  ['sauce', 'pan', ['goat', 'kite', 'desk']],
  ['flower', 'pot', ['goat', 'desk', 'sock']],
];

function shuffle(arr, rnd) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const syllableGame = {
  key: 'ghep-tieng',
  title: 'Compound Words',
  subtitle: 'Trains language · 60 seconds',
  howto: [
    'A word appears on a wooden tile, next to a <b>?</b> tile.',
    'Pick the part that joins it to make a <b>real word</b> (keys 1–4).',
    'Example: <b>sun</b> + <b>flower</b> = sunflower.',
  ],
  // n: số nút; responseMs: thời gian mỗi lượt
  levels: [
    { n: 2, responseMs: 9000 },
    { n: 2, responseMs: 7500 },
    { n: 3, responseMs: 8000 },
    { n: 3, responseMs: 7000 },
    { n: 3, responseMs: 6000 },
    { n: 4, responseMs: 7000 },
    { n: 4, responseMs: 6000 },
    { n: 4, responseMs: 5200 },
    { n: 4, responseMs: 4600 },
    { n: 4, responseMs: 4000 },
  ],

  init(s) { s.deck = []; },

  makeTrial(s) {
    const cfg = this.levels[s.level - 1];
    // Rút lần lượt từ bộ đã xáo để không lặp lại từ trong một ván
    if (!s.deck?.length) s.deck = shuffle(WORDS.map((_, i) => i), s.rnd);
    const [first, answer, wrong] = WORDS[s.deck.pop()];
    const options = shuffle([answer, ...shuffle(wrong, s.rnd).slice(0, cfg.n - 1)], s.rnd);
    return { first, answer, options, needsAnswer: true, prompt: '🧩 Which makes a word?' };
  },

  buttons(s, trial) {
    return trial.options.map((w, i) => ({ value: w, key: String(i + 1), label: w, html: w, cls: 'word' }));
  },

  check: (trial, answer) => answer === trial.answer,
  hint: (t) => `${t.first} + ${t.answer} = ${t.first}${t.answer}`,
};
