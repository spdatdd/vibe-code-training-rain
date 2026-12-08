// Logic Ghép Tiếng Thành Từ: cho một tiếng, chọn tiếng ghép vào để thành từ có nghĩa.
// Mỗi mục có 3 tiếng sai chọn tay sẵn (ghép vào không thành từ) để tránh trường hợp "sai mà vẫn đúng".

// [tiếng đầu, tiếng ghép đúng, [3 tiếng sai]]
export const WORDS = [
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
  title: 'Ghép Tiếng Thành Từ',
  subtitle: 'Rèn luyện ngôn ngữ · 60 giây',
  howto: [
    'Một tiếng hiện trên miếng gỗ, bên cạnh là ô <b>?</b>.',
    'Chọn tiếng ghép vào để thành <b>từ có nghĩa</b> (phím 1–4).',
    'Ví dụ: <b>áo</b> + <b>dài</b> = áo dài.',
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
    return { first, answer, options, needsAnswer: true, prompt: '🧩 Ghép thành từ?' };
  },

  buttons(s, trial) {
    return trial.options.map((w, i) => ({ value: w, key: String(i + 1), label: w, html: w, cls: 'word' }));
  },

  check: (trial, answer) => answer === trial.answer,
  hint: (t) => `${t.first} ${t.answer}`,
};
