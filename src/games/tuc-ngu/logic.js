// Logic Tục Ngữ Khuyết Chữ: câu tục ngữ, ca dao quen thuộc bị thiếu một chữ — chọn chữ đúng.
// {_} là chỗ trống; \n xuống dòng (câu lục bát). Chữ sai chọn tay, tránh các dị bản hay gặp.

// [saying, missing word, [3 wrong words], difficulty 1–3]
export const PROVERBS = [
  ['An apple a day\nkeeps the {_} away', 'doctor', ['teacher', 'farmer', 'baker'], 1],
  ['Better late\nthan {_}', 'never', ['sorry', 'early', 'tomorrow'], 1],
  ['Practice makes {_}', 'perfect', ['tired', 'money', 'friends'], 1],
  ['Time is {_}', 'money', ['bread', 'water', 'silver'], 1],
  ['Actions speak louder\nthan {_}', 'words', ['music', 'thunder', 'bells'], 1],
  ['Home sweet {_}', 'home', ['house', 'garden', 'kitchen'], 1],
  ['Two heads are better\nthan {_}', 'one', ['four', 'three', 'ten'], 1],
  ['Look before\nyou {_}', 'leap', ['sleep', 'eat', 'sing'], 1],
  ['Every cloud has\na silver {_}', 'lining', ['spoon', 'coin', 'bell'], 1],
  ['Rome was not built\nin a {_}', 'day', ['week', 'year', 'hurry'], 1],
  ['The early bird\ncatches the {_}', 'worm', ['bus', 'train', 'fish'], 1],
  ['Where there is a will,\nthere is a {_}', 'way', ['wall', 'road', 'door'], 1],
  ['Honesty is\nthe best {_}', 'policy', ['friend', 'medicine', 'gift'], 1],
  ['Easy come,\neasy {_}', 'go', ['stay', 'sleep', 'run'], 1],
  ['A friend in need\nis a friend {_}', 'indeed', ['forever', 'today', 'again'], 2],
  ["Don't count your chickens\nbefore they {_}", 'hatch', ['sleep', 'sing', 'fly'], 2],
  ['Birds of a feather\nflock {_}', 'together', ['south', 'away', 'home'], 2],
  ['Still waters\nrun {_}', 'deep', ['fast', 'cold', 'dry'], 2],
  ['All that glitters\nis not {_}', 'gold', ['silver', 'bright', 'new'], 2],
  ['When in Rome,\ndo as the {_} do', 'Romans', ['Greeks', 'kings', 'children'], 2],
  ['Absence makes\nthe heart grow {_}', 'fonder', ['colder', 'older', 'weaker'], 2],
  ['Laughter is\nthe best {_}', 'medicine', ['music', 'gift', 'friend'], 2],
  ["Don't put all your eggs\nin one {_}", 'basket', ['box', 'pan', 'nest'], 2],
  ['The pen is mightier\nthan the {_}', 'sword', ['shield', 'king', 'pencil'], 2],
  ['Necessity is the mother\nof {_}', 'invention', ['wisdom', 'patience', 'science'], 2],
  ['A penny saved\nis a penny {_}', 'earned', ['spent', 'lost', 'found'], 2],
  ["You can't judge a book\nby its {_}", 'cover', ['title', 'pages', 'author'], 2],
  ['Out of sight,\nout of {_}', 'mind', ['heart', 'luck', 'town'], 2],
  ['Too many cooks\nspoil the {_}', 'broth', ['bread', 'cake', 'party'], 2],
  ['A stitch in time\nsaves {_}', 'nine', ['money', 'seven', 'ten'], 3],
  ['A bird in the hand\nis worth two in the {_}', 'bush', ['tree', 'nest', 'sky'], 3],
  ["Beggars can't be {_}", 'choosers', ['winners', 'kings', 'lazy'], 3],
  ['Fortune favors\nthe {_}', 'bold', ['rich', 'young', 'lucky'], 3],
  ['A rolling stone\ngathers no {_}', 'moss', ['dust', 'sand', 'grass'], 3],
  ['Curiosity killed\nthe {_}', 'cat', ['dog', 'mouse', 'bird'], 3],
  ['Great minds\nthink {_}', 'alike', ['fast', 'big', 'deep'], 3],
  ['The grass is always greener\non the other {_}', 'side', ['hill', 'farm', 'street'], 3],
  ["Don't bite the hand\nthat {_} you", 'feeds', ['helps', 'holds', 'pays'], 3],
  ['Many hands make\n{_} work', 'light', ['hard', 'heavy', 'good'], 3],
  ['An ounce of prevention\nis worth a pound of {_}', 'cure', ['gold', 'sugar', 'flour'], 3],
  ['Strike while\nthe iron is {_}', 'hot', ['cold', 'new', 'wet'], 3],
];

function shuffle(arr, rnd) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const proverbGame = {
  key: 'tuc-ngu',
  title: 'Finish the Proverb',
  subtitle: 'Trains language · 90 seconds',
  howto: [
    'A well-known saying appears on a scroll with <b>one word missing</b>.',
    'Pick the missing word (keys 1–4).',
    'Example: Practice makes … → <b>perfect</b>.',
  ],
  // tiers: độ khó câu được chọn; n: số nút
  levels: [
    { tiers: [1], n: 3, responseMs: 15000 },
    { tiers: [1], n: 3, responseMs: 13000 },
    { tiers: [1, 2], n: 3, responseMs: 13000 },
    { tiers: [1, 2], n: 4, responseMs: 12000 },
    { tiers: [2], n: 4, responseMs: 12000 },
    { tiers: [2, 3], n: 4, responseMs: 11000 },
    { tiers: [2, 3], n: 4, responseMs: 10000 },
    { tiers: [3], n: 4, responseMs: 10000 },
    { tiers: [1, 2, 3], n: 4, responseMs: 9000 },
    { tiers: [1, 2, 3], n: 4, responseMs: 8000 },
  ],
  config: { durationSec: 90 },

  init(s) { s.used = new Set(); },

  makeTrial(s) {
    const cfg = this.levels[s.level - 1];
    s.used ??= new Set();
    let pool = PROVERBS.map((p, i) => i).filter((i) => cfg.tiers.includes(PROVERBS[i][3]));
    let fresh = pool.filter((i) => !s.used.has(i));
    if (!fresh.length) { pool.forEach((i) => s.used.delete(i)); fresh = pool; }
    const idx = fresh[Math.floor(s.rnd() * fresh.length)];
    s.used.add(idx);
    const [text, answer, wrong] = PROVERBS[idx];
    const options = shuffle([answer, ...shuffle(wrong, s.rnd).slice(0, cfg.n - 1)], s.rnd);
    return { text, answer, options, needsAnswer: true, prompt: '📜 Which word is missing?' };
  },

  buttons(s, trial) {
    return trial.options.map((w, i) => ({ value: w, key: String(i + 1), label: w, html: w, cls: 'word' }));
  },

  check: (trial, answer) => answer === trial.answer,
  hint: (t) => t.text.replace('{_}', t.answer.toUpperCase()).replace('\n', ' '),
};
