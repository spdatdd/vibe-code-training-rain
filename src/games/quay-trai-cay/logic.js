// Logic Quầy Trái Cây (n-back): danh sách trái, 10 cấp, sinh đề, chấm.
import { levelCfg } from '../../core/engine.js';
import { tr } from '../../core/i18n.js';
// Staircase và điểm nằm ở core/engine.js.

// "group" dùng để chọn trái dễ nhầm (cùng màu)
export const FRUITS = [
  { id: 'cam', name: 'Cam', group: 'cam' },
  { id: 'chuoi', name: tr('Banana', 'Chuối'), group: 'vang' },
  { id: 'xoai', name: tr('Mango', 'Xoài'), group: 'vang' },
  { id: 'duahau', name: tr('Watermelon', 'Dưa hấu'), group: 'xanh' },
  { id: 'tao', name: tr('Apple', 'Táo'), group: 'do' },
  { id: 'thanhlong', name: 'Thanh long', group: 'do' },
  { id: 'nho', name: 'Nho', group: 'tim' },
  { id: 'chanh', name: 'Chanh', group: 'xanh' },
];

const SAME_RATE = 0.45;
const MAX_RUN = 3; // không quá 3 lượt cùng đáp án liên tiếp

const pick = (arr, rnd) => arr[Math.floor(rnd() * arr.length)];

export const fruitGame = {
  key: 'quay-trai-cay',
  title: tr('Fruit Stand', 'Quầy Trái Cây'),
  subtitle: tr('Trains processing speed · 60 seconds', 'Rèn luyện tốc độ xử lý · 60 giây'),
  howto: [
    tr('Look at the fruit on the stand.', 'Nhìn trái cây trên quầy.'),
    tr('Same as the one before: press <b>Same ▶</b> (→ key).', 'Giống trái vừa rồi: bấm <b>Giống ▶</b> (phím →).'),
    tr('Different: press <b>◀ Different</b> (← key).', 'Khác: bấm <b>◀ Khác</b> (phím ←).'),
  ],
  // n-back, thời gian trả lời, số loại trái, tỉ lệ trái dễ nhầm
  levels: [
    { n: 1, responseMs: 3500, kinds: 5, lureRate: 0.05 },
    { n: 1, responseMs: 3000, kinds: 6, lureRate: 0.1 },
    { n: 1, responseMs: 2600, kinds: 7, lureRate: 0.2 },
    { n: 1, responseMs: 2200, kinds: 8, lureRate: 0.3 },
    { n: 1, responseMs: 1900, kinds: 8, lureRate: 0.4 },
    { n: 2, responseMs: 3000, kinds: 6, lureRate: 0.2 },
    { n: 2, responseMs: 2600, kinds: 7, lureRate: 0.3 },
    { n: 2, responseMs: 2300, kinds: 8, lureRate: 0.4 },
    { n: 2, responseMs: 2000, kinds: 8, lureRate: 0.5 },
    { n: 2, responseMs: 1700, kinds: 8, lureRate: 0.6 },
  ],

  init(s) {
    s.history = [];  // id các trái đã hiện
    s.answers = [];  // đáp án đúng các lượt gần đây
    s.lastN = 1;
  },

  // Báo trước khi đổi giữa 1-back và 2-back
  notice(s) {
    const n = levelCfg(this, s).n;
    if (n === s.lastN) return null;
    s.lastN = n;
    return n === 2
      ? tr('⬆ Compare with 2 fruits back', '⬆ So với quả cách 2')
      : tr('Compare with the one just before', 'So với quả ngay trước');
  },

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    const pool = FRUITS.slice(0, cfg.kinds);
    if (s.history.length < cfg.n) {
      return { fruit: pick(pool, s.rnd), needsAnswer: false, isSame: null, n: cfg.n, prompt: tr('👀 Remember this fruit', '👀 Nhớ quả này') };
    }
    const target = FRUITS.find((f) => f.id === s.history[s.history.length - cfg.n]);
    let isSame = s.rnd() < SAME_RATE;
    const recent = s.answers.slice(-MAX_RUN);
    if (recent.length === MAX_RUN && recent.every((a) => a === isSame)) isSame = !isSame;

    let fruit = target;
    if (!isSame) {
      const others = pool.filter((f) => f.id !== target.id);
      const lures = others.filter((f) => f.group === target.group);
      fruit = lures.length && s.rnd() < cfg.lureRate ? pick(lures, s.rnd) : pick(others, s.rnd);
    }
    const prompt = cfg.n === 1 ? tr('Same as the last one?', 'Giống quả trước?') : tr('Same as 2 back?', 'Giống quả cách 2?');
    return { fruit, needsAnswer: true, isSame, n: cfg.n, type: isSame ? 'same' : 'diff', prompt };
  },

  afterShow(s, trial) {
    s.history.push(trial.fruit.id);
    if (trial.needsAnswer) s.answers.push(trial.isSame);
  },

  buttons() {
    return [
      { value: false, html: '◀ ≠', key: 'ArrowLeft', cls: 'diff', label: tr('Different', 'Khác') },
      { value: true, html: '= ▶', key: 'ArrowRight', cls: 'same', label: tr('Same', 'Giống') },
    ];
  },

  check: (trial, answer) => answer === trial.isSame,
  // Gợi ý khi chơi thử trả lời sai
  hint: (t) => `${tr("This fruit is", "Trái này")} ${t.isSame ? tr('the SAME as', 'GIỐNG') : tr('DIFFERENT from', 'KHÁC')} ${tr("", "trái ")}${t.n === 1 ? tr('the last one', 'vừa rồi') : tr('the one 2 turns ago', 'cách đây 2 lượt')}.`,

  // Đổi n-back thì xoá lịch sử để người chơi nhớ lại từ đầu
  onLevelChange(s, before) {
    if (levelCfg(this, s).n !== this.levels[before - 1].n) s.history = [];
  },
};
