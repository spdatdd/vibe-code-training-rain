// Logic Ghép Tiếng Thành Từ: cho một tiếng, chọn tiếng ghép vào để thành từ có nghĩa.
import { levelCfg } from '../../core/engine.js';
// Mỗi mục có 3 tiếng sai chọn tay sẵn (ghép vào không thành từ) để tránh trường hợp "sai mà vẫn đúng".
import { VI, tr } from '../../core/i18n.js';

// [first part, correct second part, [3 wrong parts that do not form a word]]
const WORDS_EN = [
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

const WORDS_VI = [
  ['bàn', 'tay', ['sữa', 'mưa', 'gạo']],
  ['áo', 'dài', ['cơm', 'đá', 'mèo']],
  ['nhà', 'cửa', ['bút', 'mây', 'cá']],
  ['cá', 'vàng', ['ghế', 'núi', 'sách']],
  ['hoa', 'hồng', ['bếp', 'xe', 'giày']],
  ['bánh', 'mì', ['sông', 'ghế', 'đèn']],
  ['trăng', 'rằm', ['cá', 'ghế', 'bút']],
  ['mặt', 'trời', ['dép', 'cơm', 'gà']],
  ['cây', 'cối', ['mũ', 'dép', 'mưa']],
  ['ông', 'bà', ['ghế', 'nồi', 'mây']],
  ['cơm', 'nước', ['dép', 'núi', 'bút']],
  ['sông', 'núi', ['bàn', 'áo', 'chén']],
  ['trường', 'học', ['dép', 'cá', 'mưa']],
  ['bác', 'sĩ', ['gạo', 'nồi', 'mây']],
  ['xe', 'đạp', ['gối', 'mưa', 'sách']],
  ['đồng', 'hồ', ['gối', 'chén', 'mèo']],
  ['kính', 'mắt', ['gạo', 'ghế', 'mưa']],
  ['quê', 'hương', ['bút', 'dép', 'nồi']],
  ['gia', 'đình', ['mưa', 'cá', 'ghế']],
  ['bếp', 'núc', ['sách', 'mây', 'dép']],
  ['sức', 'khỏe', ['bàn', 'dép', 'cá']],
  ['tiền', 'bạc', ['mây', 'ghế', 'dép']],
  ['chợ', 'búa', ['sữa', 'mây', 'kính']],
  ['vui', 'vẻ', ['bàn', 'gạo', 'cửa']],
  ['sạch', 'sẽ', ['cá', 'mây', 'ghế']],
  ['mưa', 'phùn', ['ghế', 'sách', 'dép']],
  ['ruộng', 'lúa', ['sách', 'ghế', 'kính']],
  ['trà', 'xanh', ['ghế', 'dép', 'nồi']],
  ['thể', 'dục', ['cá', 'mây', 'nồi']],
  ['điện', 'thoại', ['cá', 'gối', 'dép']],
  ['máy', 'bay', ['sữa', 'gối', 'cơm']],
  ['bãi', 'biển', ['gối', 'dép', 'sách']],
  ['học', 'trò', ['nồi', 'gối', 'mây']],
  ['bạn', 'bè', ['nồi', 'gạo', 'đèn']],
  ['ngày', 'tết', ['bút', 'gối', 'chén']],
  ['tóc', 'bạc', ['cửa', 'nồi', 'sách']],
  ['bánh', 'chưng', ['núi', 'ghế', 'dép']],
  ['phở', 'bò', ['sách', 'ghế', 'mây']],
  ['nón', 'lá', ['gạo', 'sữa', 'mèo']],
  ['hạnh', 'phúc', ['gạo', 'ghế', 'mây']],
  ['mùa', 'xuân', ['bút', 'gối', 'dép']],
  ['công', 'viên', ['cá', 'ghế', 'dép']],
  ['thời', 'tiết', ['ghế', 'cá', 'gạo']],
  ['cầu', 'vồng', ['ghế', 'gạo', 'dép']],
  ['sân', 'vườn', ['gối', 'chén', 'mây']],
  ['cửa', 'sổ', ['gạo', 'nồi', 'mây']],
  ['bờ', 'sông', ['gối', 'nồi', 'sách']],
  ['thầy', 'giáo', ['nồi', 'dép', 'mây']],
  ['lịch', 'sử', ['ghế', 'cá', 'dép']],
  ['âm', 'nhạc', ['gạo', 'dép', 'ghế']],
];

export const WORDS = VI ? WORDS_VI : WORDS_EN;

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
  title: tr('Compound Words', 'Ghép Tiếng Thành Từ'),
  subtitle: tr('Trains language · 60 seconds', 'Rèn luyện ngôn ngữ · 60 giây'),
  howto: [
    tr('A word appears on a wooden tile, next to a <b>?</b> tile.', 'Một tiếng hiện trên miếng gỗ, bên cạnh là ô <b>?</b>.'),
    tr('Pick the part that joins it to make a <b>real word</b> (keys 1–4).', 'Chọn tiếng ghép vào để thành <b>từ có nghĩa</b> (phím 1–4).'),
    tr('Example: <b>sun</b> + <b>flower</b> = sunflower.', 'Ví dụ: <b>áo</b> + <b>dài</b> = áo dài.'),
  ],
  // n: số nút; responseMs: thời gian mỗi lượt
  levels: [
    { n: 2, responseMs: 8000 },
    { n: 2, responseMs: 6500 },
    { n: 3, responseMs: 8000 },
    { n: 3, responseMs: 6500 },
    { n: 3, responseMs: 5500 },
    { n: 4, responseMs: 7000 },
    { n: 4, responseMs: 6000 },
    { n: 4, responseMs: 5000 },
    { n: 4, responseMs: 4200 },
    { n: 4, responseMs: 3500 },
  ],

  init(s) { s.deck = []; },

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    // Rút lần lượt từ bộ đã xáo để không lặp lại từ trong một ván
    if (!s.deck?.length) s.deck = shuffle(WORDS.map((_, i) => i), s.rnd);
    const [first, answer, wrong] = WORDS[s.deck.pop()];
    const options = shuffle([answer, ...shuffle(wrong, s.rnd).slice(0, cfg.n - 1)], s.rnd);
    return { first, answer, options, needsAnswer: true, prompt: tr('🧩 Which makes a word?', '🧩 Ghép thành từ?') };
  },

  buttons(s, trial) {
    return trial.options.map((w, i) => ({ value: w, key: String(i + 1), label: w, html: w, cls: 'word' }));
  },

  check: (trial, answer) => answer === trial.answer,
  hint: (t) => (VI ? `${t.first} ${t.answer}` : `${t.first} + ${t.answer} = ${t.first}${t.answer}`),
};
