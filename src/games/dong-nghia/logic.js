// Logic Từ Sinh Đôi (đồng nghĩa / trái nghĩa): chọn từ cùng nghĩa (🟰) hoặc trái nghĩa (↔️) với từ trên bảng.
import { levelCfg } from '../../core/engine.js';
import { pick, shuffle, sample } from '../../core/draw2d.js';
import { VI, tr } from '../../core/i18n.js';

// [từ, đồng nghĩa, độ khó 1–3]
const SYN_EN = [
  ['big', 'large', 1], ['happy', 'glad', 1], ['fast', 'quick', 1], ['small', 'little', 1], ['start', 'begin', 1],
  ['end', 'finish', 1], ['shut', 'close', 1], ['smart', 'clever', 1], ['scared', 'afraid', 1], ['sick', 'ill', 1],
  ['gift', 'present', 1], ['rock', 'stone', 1], ['talk', 'speak', 1], ['look', 'see', 1], ['road', 'street', 1],
  ['rich', 'wealthy', 2], ['angry', 'mad', 2], ['tired', 'sleepy', 2], ['quiet', 'silent', 2], ['strange', 'odd', 2],
  ['funny', 'amusing', 2], ['easy', 'simple', 2], ['hard', 'difficult', 2], ['buy', 'purchase', 2], ['brave', 'bold', 2],
  ['choose', 'select', 2], ['huge', 'enormous', 2], ['correct', 'right', 2], ['repair', 'fix', 2], ['shout', 'yell', 2],
  ['ancient', 'old', 3], ['weary', 'exhausted', 3], ['vanish', 'disappear', 3], ['frail', 'weak', 3], ['gloomy', 'dark', 3],
  ['swift', 'rapid', 3], ['tidy', 'neat', 3], ['assist', 'help', 3], ['ponder', 'think', 3], ['damp', 'moist', 3],
  ['enormous', 'gigantic', 3], ['courteous', 'polite', 3], ['furious', 'enraged', 3], ['commence', 'begin', 3], ['dwell', 'live', 3],
];
// [từ, trái nghĩa, độ khó]
const ANT_EN = [
  ['hot', 'cold', 1], ['up', 'down', 1], ['day', 'night', 1], ['old', 'young', 1], ['full', 'empty', 1], ['wet', 'dry', 1],
  ['open', 'closed', 1], ['early', 'late', 1], ['heavy', 'light', 1], ['loud', 'quiet', 1], ['win', 'lose', 1], ['buy', 'sell', 1],
  ['brave', 'cowardly', 2], ['cheap', 'expensive', 2], ['rough', 'smooth', 2], ['shallow', 'deep', 2], ['polite', 'rude', 2],
  ['arrive', 'leave', 2], ['remember', 'forget', 2], ['accept', 'refuse', 2], ['generous', 'selfish', 2], ['victory', 'defeat', 2],
  ['ancient', 'modern', 3], ['scarce', 'plentiful', 3], ['humble', 'proud', 3], ['vague', 'clear', 3], ['permanent', 'temporary', 3],
  ['expand', 'shrink', 3], ['reveal', 'hide', 3], ['optimist', 'pessimist', 3],
];
// Từ nhiễu cùng loại
const FILL_EN = ['table', 'green', 'window', 'sing', 'paper', 'river', 'soft', 'jump', 'bread', 'tall', 'happy', 'slow', 'bright',
  'sweet', 'warm', 'thin', 'kind', 'empty', 'early', 'heavy', 'smooth', 'proud', 'clean', 'sharp', 'strong', 'noisy', 'gentle',
  'busy', 'lazy', 'calm', 'hungry', 'lucky', 'honest', 'careful', 'cheerful', 'curious', 'fresh', 'narrow', 'wide', 'plain'];

// Từ nhiễu có nghĩa gần với từ hỏi — không được dùng làm lựa chọn sai
const NEAR_EN = {
  happy: ['cheerful', 'lucky'], glad: ['cheerful'], quiet: ['calm', 'gentle'], tidy: ['clean'], big: ['tall', 'wide', 'strong'],
  small: ['thin', 'narrow'], little: ['thin', 'narrow'], easy: ['plain'], simple: ['plain'], frail: ['thin'], huge: ['wide', 'tall', 'strong'],
  enormous: ['wide', 'tall'], loud: ['noisy'], brave: ['strong'], smart: ['curious'], tired: ['lazy'], polite: ['kind', 'gentle'],
  courteous: ['kind', 'gentle'], rough: ['sharp'], light: ['bright'], heavy: ['strong'], cheap: ['plain'], humble: ['gentle', 'plain'],
  vague: ['plain'], scarce: ['empty'], weary: ['lazy'], strange: ['curious'], funny: ['cheerful'], angry: ['noisy'],
};

// Bộ tiếng Việt
const SYN_VI = [['to', 'lớn', 1], ['nhỏ', 'bé', 1], ['nhanh', 'lẹ', 1], ['ốm', 'bệnh', 1], ['nói', 'bảo', 1], ['nhìn', 'ngó', 1], ['đẹp', 'xinh', 1], ['heo', 'lợn', 1], ['ngô', 'bắp', 1], ['bát', 'chén', 1], ['mũ', 'nón', 1], ['quả', 'trái', 1], ['ăn', 'xơi', 1], ['giận', 'tức', 2], ['mệt', 'mỏi', 2], ['im lặng', 'yên lặng', 2], ['dễ', 'đơn giản', 2], ['khó khăn', 'gian nan', 2], ['mua', 'sắm', 2], ['dũng cảm', 'gan dạ', 2], ['chọn', 'lựa', 2], ['to lớn', 'khổng lồ', 2], ['sửa', 'chữa', 2], ['hét', 'la', 2], ['siêng năng', 'chăm chỉ', 2], ['lười', 'biếng', 2], ['cổ', 'xưa', 3], ['mệt mỏi', 'uể oải', 3], ['yếu ớt', 'mỏng manh', 3], ['u ám', 'ảm đạm', 3], ['ngăn nắp', 'gọn gàng', 3], ['giúp đỡ', 'hỗ trợ', 3], ['suy nghĩ', 'cân nhắc', 3], ['ẩm', 'ướt', 3], ['lịch sự', 'nhã nhặn', 3], ['giận dữ', 'phẫn nộ', 3], ['cư trú', 'sinh sống', 3], ['mênh mông', 'bao la', 3], ['hạnh phúc', 'sung sướng', 3], ['cần cù', 'chịu khó', 3], ['thật thà', 'trung thực', 3]];
const ANT_VI = [['nóng', 'lạnh', 1], ['lên', 'xuống', 1], ['ngày', 'đêm', 1], ['già', 'trẻ', 1], ['đầy', 'vơi', 1], ['ướt', 'khô', 1], ['mở', 'đóng', 1], ['sớm', 'muộn', 1], ['nặng', 'nhẹ', 1], ['ồn', 'yên', 1], ['thắng', 'thua', 1], ['mua', 'bán', 1], ['cao', 'thấp', 1], ['béo', 'gầy', 1], ['dũng cảm', 'hèn nhát', 2], ['rẻ', 'đắt', 2], ['thô ráp', 'mịn màng', 2], ['nông', 'sâu', 2], ['lễ phép', 'hỗn láo', 2], ['đến', 'đi', 2], ['nhớ', 'quên', 2], ['nhận', 'từ chối', 2], ['hào phóng', 'keo kiệt', 2], ['chiến thắng', 'thất bại', 2], ['siêng năng', 'lười biếng', 2], ['sạch', 'bẩn', 2], ['cổ xưa', 'hiện đại', 3], ['khan hiếm', 'dồi dào', 3], ['khiêm tốn', 'kiêu ngạo', 3], ['mơ hồ', 'rõ ràng', 3], ['vĩnh viễn', 'tạm thời', 3], ['mở rộng', 'thu hẹp', 3], ['tiết lộ', 'che giấu', 3], ['lạc quan', 'bi quan', 3]];
const FILL_VI = ['cái bàn', 'xanh lá', 'cửa sổ', 'hát', 'tờ giấy', 'dòng sông', 'mềm', 'nhảy', 'bánh mì', 'cao', 'chậm', 'sáng sủa', 'ngọt', 'ấm', 'mỏng', 'tốt bụng', 'trống rỗng', 'nặng nề', 'trơn tru', 'tự hào', 'sạch sẽ', 'sắc bén', 'mạnh mẽ', 'ồn ào', 'dịu dàng', 'bận rộn', 'bình tĩnh', 'đói', 'may mắn', 'cẩn thận', 'vui vẻ', 'tò mò', 'tươi', 'hẹp', 'rộng', 'giản dị'];
const NEAR_VI = {'to': ['cao', 'rộng', 'mạnh mẽ'], 'lớn': ['cao', 'rộng', 'mạnh mẽ'], 'to lớn': ['cao', 'rộng', 'mạnh mẽ'], 'khổng lồ': ['cao', 'rộng'], 'nhỏ': ['mỏng', 'hẹp'], 'bé': ['mỏng', 'hẹp'], 'dễ': ['giản dị'], 'đơn giản': ['giản dị'], 'yếu ớt': ['mỏng'], 'mỏng manh': ['mỏng'], 'ồn': ['ồn ào'], 'yên': ['bình tĩnh', 'dịu dàng'], 'im lặng': ['bình tĩnh', 'dịu dàng'], 'yên lặng': ['bình tĩnh', 'dịu dàng'], 'dũng cảm': ['mạnh mẽ'], 'gan dạ': ['mạnh mẽ'], 'mệt': ['bận rộn'], 'mỏi': ['bận rộn'], 'lịch sự': ['tốt bụng', 'dịu dàng'], 'nhã nhặn': ['tốt bụng', 'dịu dàng'], 'lễ phép': ['tốt bụng', 'dịu dàng'], 'thô ráp': ['sắc bén', 'trơn tru', 'mềm'], 'mịn màng': ['mềm', 'trơn tru'], 'nhẹ': ['mềm', 'mỏng', 'nặng nề'], 'nặng': ['nặng nề', 'mạnh mẽ'], 'rẻ': ['giản dị'], 'khiêm tốn': ['dịu dàng', 'giản dị'], 'kiêu ngạo': ['tự hào'], 'mơ hồ': ['sáng sủa'], 'rõ ràng': ['sáng sủa'], 'khan hiếm': ['trống rỗng'], 'đầy': ['trống rỗng'], 'vơi': ['trống rỗng'], 'giận': ['ồn ào'], 'tức': ['ồn ào'], 'giận dữ': ['ồn ào'], 'phẫn nộ': ['ồn ào'], 'hạnh phúc': ['vui vẻ', 'may mắn'], 'sung sướng': ['vui vẻ', 'may mắn'], 'siêng năng': ['bận rộn', 'cẩn thận'], 'chăm chỉ': ['bận rộn', 'cẩn thận'], 'cần cù': ['bận rộn', 'cẩn thận'], 'chịu khó': ['bận rộn', 'cẩn thận'], 'sạch': ['sạch sẽ'], 'bẩn': ['sạch sẽ'], 'nóng': ['ấm'], 'lạnh': ['ấm'], 'mở rộng': ['rộng', 'hẹp'], 'thu hẹp': ['rộng', 'hẹp'], 'mênh mông': ['rộng', 'cao'], 'bao la': ['rộng', 'cao'], 'ngăn nắp': ['sạch sẽ'], 'gọn gàng': ['sạch sẽ'], 'nhanh': ['chậm'], 'lẹ': ['chậm'], 'đẹp': ['tươi'], 'xinh': ['tươi'], 'u ám': ['sáng sủa'], 'ảm đạm': ['sáng sủa'], 'thật thà': ['tốt bụng'], 'trung thực': ['tốt bụng'], 'ẩm': ['mềm'], 'ướt': ['mềm'], 'lười': ['chậm'], 'biếng': ['chậm']};
const SYN = VI ? SYN_VI : SYN_EN, ANT = VI ? ANT_VI : ANT_EN, FILL = VI ? FILL_VI : FILL_EN, NEAR = VI ? NEAR_VI : NEAR_EN;

export const synGame = {
  key: 'dong-nghia',
  title: tr('Word Twins', 'Từ Song Sinh'),
  howto: [
    tr('A word appears on the board. Pick the word that means <b>the same</b> 🟰.', 'Một từ hiện trên bảng. Chọn từ <b>cùng nghĩa</b> 🟰.'),
    tr('From level 5, some cards ask for the <b>opposite</b> ↔️ instead. Check the sign!', 'Từ cấp 5, có thẻ lại hỏi từ <b>trái nghĩa</b> ↔️. Nhìn kỹ biển báo!'),
    tr('Use the buttons or keys 1–4.', 'Dùng nút bấm hoặc phím 1–4.'),
  ],
  // diff: độ khó tối đa; ant: tỉ lệ hỏi trái nghĩa
  levels: [
    { diff: 1, ant: 0 }, { diff: 1, ant: 0.3 }, { diff: 2, ant: 0 }, { diff: 2, ant: 0.3 }, { diff: 2, ant: 0.5 },
    { diff: 3, ant: 0 }, { diff: 3, ant: 0.3 }, { diff: 3, ant: 0.5 }, { diff: 3, ant: 0.5 }, { diff: 3, ant: 0.6 },
  ].map((l, i) => ({ ...l, responseMs: 8000 - i * 350 })),

  init(s) { s.used = []; },

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    const mode = s.rnd() < cfg.ant ? 'ant' : 'syn';
    const list = (mode === 'ant' ? ANT : SYN).filter((x) => x[2] <= cfg.diff && x[2] >= cfg.diff - 1);
    const fresh = list.filter((x) => !s.used.includes(x[0]));
    const [word, ans] = pick(s.rnd, fresh.length ? fresh : list);
    s.used.push(word);
    // nhiễu: tránh từ đồng/trái nghĩa của chính từ này
    const bad = new Set([word, ans, ...(NEAR[word] || []), ...(NEAR[ans] || []), ...SYN.concat(ANT).filter((x) => x[0] === word || x[1] === word).flatMap((x) => [x[0], x[1]])]);
    let wrong = sample(s.rnd, FILL.filter((w) => !bad.has(w)), 3);
    // trái nghĩa: cho thêm một từ ĐỒNG nghĩa làm bẫy (nếu có)
    if (mode === 'ant') { const trap = SYN.find((x) => x[0] === word); if (trap) wrong = [trap[1], ...wrong.slice(0, 2)]; }
    const options = shuffle(s.rnd, [ans, ...wrong]);
    return { word, mode, options, answer: ans, type: mode, needsAnswer: true, prompt: mode === 'syn' ? tr('🟰 Same meaning?', '🟰 Cùng nghĩa?') : tr('↔️ Opposite?', '↔️ Trái nghĩa?') };
  },
  buttons: (s, t) => t.options.map((w, i) => ({ value: w, html: w, key: String(i + 1), cls: 'swatch word' })),
  check: (t, a) => a === t.answer,
  hint: (t) => tr(`"${t.word}" ${t.mode === 'syn' ? 'means the same as' : 'is the opposite of'} "${t.answer}".`, `"${t.word}" ${t.mode === 'syn' ? 'cùng nghĩa với' : 'trái nghĩa với'} "${t.answer}".`),
  resultText: (r, t) => `${r.result === 'correct' ? '✓' : '✗'} ${t.word} ${t.mode === 'syn' ? '=' : '↔'} ${t.answer}${r.points ? ` +${r.points}` : ''}`,
};
