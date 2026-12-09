// Logic Tục Ngữ Khuyết Chữ: câu tục ngữ, ca dao quen thuộc bị thiếu một chữ — chọn chữ đúng.
import { levelCfg } from '../../core/engine.js';
// {_} là chỗ trống; \n xuống dòng (câu lục bát). Chữ sai chọn tay, tránh các dị bản hay gặp.
import { VI, tr } from '../../core/i18n.js';

// [saying, missing word, [3 wrong words], difficulty 1–3]
const PROVERBS_EN = [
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

const PROVERBS_VI = [
  ['Uống nước nhớ {_}', 'nguồn', ['sông', 'mưa', 'cây'], 1],
  ['Ăn quả nhớ kẻ trồng {_}', 'cây', ['hoa', 'rau', 'lúa'], 1],
  ['Có công mài sắt,\ncó ngày nên {_}', 'kim', ['dao', 'búa', 'cuốc'], 1],
  ['Một cây làm chẳng nên non,\nba cây chụm lại nên hòn núi {_}', 'cao', ['to', 'xanh', 'dài'], 1],
  ['Lá lành đùm lá {_}', 'rách', ['khô', 'xanh', 'vàng'], 1],
  ['Ăn cây nào, rào cây {_}', 'nấy', ['kia', 'khác', 'mới'], 1],
  ['Tốt gỗ hơn tốt nước {_}', 'sơn', ['vôi', 'màu', 'mưa'], 1],
  ['Đói cho sạch, rách cho {_}', 'thơm', ['đẹp', 'mới', 'gọn'], 1],
  ['Học thầy không tày học {_}', 'bạn', ['sách', 'chữ', 'trò'], 1],
  ['Nước chảy đá {_}', 'mòn', ['vỡ', 'trôi', 'lăn'], 1],
  ['Cái nết đánh chết cái {_}', 'đẹp', ['xấu', 'tốt', 'ngoan'], 1],
  ['Thương người như thể thương {_}', 'thân', ['con', 'nhà', 'bạn'], 1],
  ['Không thầy đố mày làm {_}', 'nên', ['giàu', 'vua', 'xong'], 2],
  ['Chị ngã em {_}', 'nâng', ['cười', 'chạy', 'khóc'], 2],
  ['Ăn trông nồi, ngồi trông {_}', 'hướng', ['cửa', 'bếp', 'trời'], 2],
  ['Một con ngựa đau,\ncả tàu bỏ {_}', 'cỏ', ['cơm', 'chạy', 'nước'], 2],
  ['Có chí thì {_}', 'nên', ['giàu', 'thua', 'chậm'], 2],
  ['Tấc đất tấc {_}', 'vàng', ['bạc', 'tiền', 'ngọc'], 2],
  ['Đi một ngày đàng,\nhọc một sàng {_}', 'khôn', ['chữ', 'gạo', 'vui'], 2],
  ['Ở hiền gặp {_}', 'lành', ['dữ', 'khó', 'buồn'], 2],
  ['Cha nào con {_}', 'nấy', ['đó', 'kia', 'ấy'], 2],
  ['Măng mọc có {_}', 'lứa', ['ngọn', 'gốc', 'đôi'], 2],
  ['Lời nói chẳng mất tiền mua,\nlựa lời mà nói cho vừa lòng {_}', 'nhau', ['cha', 'thầy', 'vua'], 2],
  ['Gieo gió gặt {_}', 'bão', ['mưa', 'lúa', 'giông'], 2],
  ['Kiến tha lâu cũng đầy {_}', 'tổ', ['hang', 'bụng', 'nhà'], 2],
  ['Sai một li, đi một {_}', 'dặm', ['bước', 'đường', 'ngày'], 2],
  ['Muốn ăn thì lăn vào {_}', 'bếp', ['nhà', 'nồi', 'chợ'], 2],
  ['Trâu chậm uống nước {_}', 'đục', ['trong', 'cạn', 'nóng'], 3],
  ['Một miếng khi đói\nbằng một gói khi {_}', 'no', ['giàu', 'sang', 'vui'], 3],
  ['Bán anh em xa,\nmua láng giềng {_}', 'gần', ['tốt', 'mới', 'giàu'], 3],
  ['Tre già măng {_}', 'mọc', ['lên', 'non', 'xanh'], 3],
  ['Ăn vóc học {_}', 'hay', ['to', 'chữ', 'nhiều'], 3],
  ['Nhất nước, nhì phân,\ntam cần, tứ {_}', 'giống', ['đất', 'mưa', 'công'], 3],
  ['Chuồn chuồn bay thấp thì mưa,\nbay cao thì nắng, bay vừa thì {_}', 'râm', ['mát', 'gió', 'tạnh'], 3],
  ['Đất lành chim {_}', 'đậu', ['bay', 'hót', 'về'], 3],
  ['Lửa thử vàng,\ngian nan thử {_}', 'sức', ['người', 'tiền', 'gạo'], 3],
  ['Uốn cây từ thuở còn non,\ndạy con từ thuở con còn ngây {_}', 'thơ', ['dại', 'ngô', 'ngốc'], 3],
  ['Có làm thì mới có {_}', 'ăn', ['tiền', 'của', 'nhà'], 3],
  ['Ăn chắc mặc {_}', 'bền', ['đẹp', 'ấm', 'sang'], 3],
  ['Nhiễu điều phủ lấy giá gương,\nngười trong một nước phải thương nhau {_}', 'cùng', ['nhiều', 'luôn', 'hoài'], 3],
  ['Bầu ơi thương lấy bí cùng,\ntuy rằng khác giống nhưng chung một {_}', 'giàn', ['nhà', 'vườn', 'gốc'], 3],
];

export const PROVERBS = VI ? PROVERBS_VI : PROVERBS_EN;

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
  title: tr('Finish the Proverb', 'Tục Ngữ Khuyết Chữ'),
  subtitle: tr('Trains language · 90 seconds', 'Rèn luyện ngôn ngữ · 90 giây'),
  howto: [
    tr('A well-known saying appears on a scroll with <b>one word missing</b>.', 'Một câu tục ngữ, ca dao hiện trên cuốn thư, bị thiếu <b>một chữ</b>.'),
    tr('Pick the missing word (keys 1–4).', 'Chọn chữ còn thiếu (phím 1–4).'),
    tr('Example: Practice makes … → <b>perfect</b>.', 'Ví dụ: Uống nước nhớ … → <b>nguồn</b>.'),
  ],
  // tiers: độ khó câu được chọn; n: số nút
  levels: [
    { tiers: [1], n: 3, responseMs: 13000 },
    { tiers: [1, 2], n: 3, responseMs: 13000 },
    { tiers: [1, 2], n: 4, responseMs: 12000 },
    { tiers: [2], n: 4, responseMs: 12000 },
    { tiers: [2, 3], n: 4, responseMs: 11000 },
    { tiers: [2, 3], n: 4, responseMs: 10000 },
    { tiers: [3], n: 4, responseMs: 10000 },
    { tiers: [3], n: 4, responseMs: 9000 },
    { tiers: [1, 2, 3], n: 4, responseMs: 8000 },
    { tiers: [2, 3], n: 4, responseMs: 7000 },
  ],
  config: { durationSec: 90 },

  init(s) { s.used = new Set(); },

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    s.used ??= new Set();
    let pool = PROVERBS.map((p, i) => i).filter((i) => cfg.tiers.includes(PROVERBS[i][3]));
    let fresh = pool.filter((i) => !s.used.has(i));
    if (!fresh.length) { pool.forEach((i) => s.used.delete(i)); fresh = pool; }
    const idx = fresh[Math.floor(s.rnd() * fresh.length)];
    s.used.add(idx);
    const [text, answer, wrong] = PROVERBS[idx];
    const options = shuffle([answer, ...shuffle(wrong, s.rnd).slice(0, cfg.n - 1)], s.rnd);
    return { text, answer, options, needsAnswer: true, prompt: tr('📜 Which word is missing?', '📜 Chữ nào còn thiếu?') };
  },

  buttons(s, trial) {
    return trial.options.map((w, i) => ({ value: w, key: String(i + 1), label: w, html: w, cls: 'word' }));
  },

  check: (trial, answer) => answer === trial.answer,
  hint: (t) => t.text.replace('{_}', t.answer.toUpperCase()).replace('\n', ' '),
};
