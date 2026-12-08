// Logic Từ Sinh Đôi (đồng nghĩa / trái nghĩa): chọn từ cùng nghĩa (🟰) hoặc trái nghĩa (↔️) với từ trên bảng.
import { pick, shuffle, sample } from '../../core/draw2d.js';

// [từ, đồng nghĩa, độ khó 1–3]
const SYN = [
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
const ANT = [
  ['hot', 'cold', 1], ['up', 'down', 1], ['day', 'night', 1], ['old', 'young', 1], ['full', 'empty', 1], ['wet', 'dry', 1],
  ['open', 'closed', 1], ['early', 'late', 1], ['heavy', 'light', 1], ['loud', 'quiet', 1], ['win', 'lose', 1], ['buy', 'sell', 1],
  ['brave', 'cowardly', 2], ['cheap', 'expensive', 2], ['rough', 'smooth', 2], ['shallow', 'deep', 2], ['polite', 'rude', 2],
  ['arrive', 'leave', 2], ['remember', 'forget', 2], ['accept', 'refuse', 2], ['generous', 'selfish', 2], ['victory', 'defeat', 2],
  ['ancient', 'modern', 3], ['scarce', 'plentiful', 3], ['humble', 'proud', 3], ['vague', 'clear', 3], ['permanent', 'temporary', 3],
  ['expand', 'shrink', 3], ['reveal', 'hide', 3], ['optimist', 'pessimist', 3],
];
// Từ nhiễu cùng loại
const FILL = ['table', 'green', 'window', 'sing', 'paper', 'river', 'soft', 'jump', 'bread', 'tall', 'happy', 'slow', 'bright',
  'sweet', 'warm', 'thin', 'kind', 'empty', 'early', 'heavy', 'smooth', 'proud', 'clean', 'sharp', 'strong', 'noisy', 'gentle',
  'busy', 'lazy', 'calm', 'hungry', 'lucky', 'honest', 'careful', 'cheerful', 'curious', 'fresh', 'narrow', 'wide', 'plain'];

// Từ nhiễu có nghĩa gần với từ hỏi — không được dùng làm lựa chọn sai
const NEAR = {
  happy: ['cheerful', 'lucky'], glad: ['cheerful'], quiet: ['calm', 'gentle'], tidy: ['clean'], big: ['tall', 'wide', 'strong'],
  small: ['thin', 'narrow'], little: ['thin', 'narrow'], easy: ['plain'], simple: ['plain'], frail: ['thin'], huge: ['wide', 'tall', 'strong'],
  enormous: ['wide', 'tall'], loud: ['noisy'], brave: ['strong'], smart: ['curious'], tired: ['lazy'], polite: ['kind', 'gentle'],
  courteous: ['kind', 'gentle'], rough: ['sharp'], light: ['bright'], heavy: ['strong'], cheap: ['plain'], humble: ['gentle', 'plain'],
  vague: ['plain'], scarce: ['empty'], weary: ['lazy'], strange: ['curious'], funny: ['cheerful'], angry: ['noisy'],
};

export const synGame = {
  key: 'dong-nghia',
  title: 'Word Twins',
  howto: [
    'A word appears on the board. Pick the word that means <b>the same</b> 🟰.',
    'From level 5, some cards ask for the <b>opposite</b> ↔️ instead. Check the sign!',
    'Use the buttons or keys 1–4.',
  ],
  // diff: độ khó tối đa; ant: tỉ lệ hỏi trái nghĩa
  levels: [
    { diff: 1, ant: 0 }, { diff: 1, ant: 0 }, { diff: 2, ant: 0 }, { diff: 2, ant: 0 }, { diff: 2, ant: 0.3 },
    { diff: 2, ant: 0.4 }, { diff: 3, ant: 0.3 }, { diff: 3, ant: 0.4 }, { diff: 3, ant: 0.5 }, { diff: 3, ant: 0.5 },
  ].map((l, i) => ({ ...l, responseMs: 8000 - i * 200 })),

  init(s) { s.used = []; },

  makeTrial(s) {
    const cfg = this.levels[s.level - 1];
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
    return { word, mode, options, answer: ans, type: mode, needsAnswer: true, prompt: mode === 'syn' ? '🟰 Same meaning?' : '↔️ Opposite?' };
  },
  buttons: (s, t) => t.options.map((w, i) => ({ value: w, html: w, key: String(i + 1), cls: 'swatch word' })),
  check: (t, a) => a === t.answer,
  hint: (t) => `"${t.word}" ${t.mode === 'syn' ? 'means the same as' : 'is the opposite of'} "${t.answer}".`,
  resultText: (r, t) => `${r.result === 'correct' ? '✓' : '✗'} ${t.word} ${t.mode === 'syn' ? '=' : '↔'} ${t.answer}${r.points ? ` +${r.points}` : ''}`,
};
