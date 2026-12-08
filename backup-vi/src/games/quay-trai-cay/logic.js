// Logic Quầy Trái Cây (n-back): danh sách trái, 10 cấp, sinh đề, chấm.
// Staircase và điểm nằm ở core/engine.js.

// "group" dùng để chọn trái dễ nhầm (cùng màu)
export const FRUITS = [
  { id: 'cam', name: 'Cam', group: 'cam' },
  { id: 'chuoi', name: 'Chuối', group: 'vang' },
  { id: 'xoai', name: 'Xoài', group: 'vang' },
  { id: 'duahau', name: 'Dưa hấu', group: 'xanh' },
  { id: 'tao', name: 'Táo', group: 'do' },
  { id: 'thanhlong', name: 'Thanh long', group: 'do' },
  { id: 'nho', name: 'Nho', group: 'tim' },
  { id: 'chanh', name: 'Chanh', group: 'xanh' },
];

const SAME_RATE = 0.45;
const MAX_RUN = 3; // không quá 3 lượt cùng đáp án liên tiếp

const pick = (arr, rnd) => arr[Math.floor(rnd() * arr.length)];

export const fruitGame = {
  key: 'quay-trai-cay',
  title: 'Quầy Trái Cây',
  subtitle: 'Rèn luyện tốc độ xử lý · 60 giây',
  howto: [
    'Nhìn trái cây trên quầy.',
    'Giống trái vừa rồi: bấm <b>Giống ▶</b> (phím →).',
    'Khác: bấm <b>◀ Khác</b> (phím ←).',
  ],
  // n-back, thời gian trả lời, số loại trái, tỉ lệ trái dễ nhầm
  levels: [
    { n: 1, responseMs: 4000, kinds: 4, lureRate: 0 },
    { n: 1, responseMs: 3500, kinds: 5, lureRate: 0.05 },
    { n: 1, responseMs: 3000, kinds: 6, lureRate: 0.1 },
    { n: 1, responseMs: 2600, kinds: 7, lureRate: 0.2 },
    { n: 1, responseMs: 2200, kinds: 8, lureRate: 0.3 },
    { n: 1, responseMs: 2000, kinds: 8, lureRate: 0.35 },
    { n: 2, responseMs: 3000, kinds: 6, lureRate: 0.2 },
    { n: 2, responseMs: 2600, kinds: 7, lureRate: 0.3 },
    { n: 2, responseMs: 2300, kinds: 8, lureRate: 0.4 },
    { n: 2, responseMs: 2000, kinds: 8, lureRate: 0.5 },
  ],

  init(s) {
    s.history = [];  // id các trái đã hiện
    s.answers = [];  // đáp án đúng các lượt gần đây
    s.lastN = 1;
  },

  // Báo trước khi đổi giữa 1-back và 2-back
  notice(s) {
    const n = this.levels[s.level - 1].n;
    if (n === s.lastN) return null;
    s.lastN = n;
    return n === 2
      ? '⬆ So với quả cách 2'
      : 'So với quả ngay trước';
  },

  makeTrial(s) {
    const cfg = this.levels[s.level - 1];
    const pool = FRUITS.slice(0, cfg.kinds);
    if (s.history.length < cfg.n) {
      return { fruit: pick(pool, s.rnd), needsAnswer: false, isSame: null, n: cfg.n, prompt: '👀 Nhớ quả này' };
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
    const prompt = cfg.n === 1 ? 'Giống quả trước?' : 'Giống quả cách 2?';
    return { fruit, needsAnswer: true, isSame, n: cfg.n, type: isSame ? 'same' : 'diff', prompt };
  },

  afterShow(s, trial) {
    s.history.push(trial.fruit.id);
    if (trial.needsAnswer) s.answers.push(trial.isSame);
  },

  buttons() {
    return [
      { value: false, html: '◀ ≠', key: 'ArrowLeft', cls: 'diff', label: 'Khác' },
      { value: true, html: '= ▶', key: 'ArrowRight', cls: 'same', label: 'Giống' },
    ];
  },

  check: (trial, answer) => answer === trial.isSame,
  // Gợi ý khi chơi thử trả lời sai
  hint: (t) => `Trái này ${t.isSame ? 'GIỐNG' : 'KHÁC'} trái ${t.n === 1 ? 'vừa rồi' : 'cách đây 2 lượt'}.`,

  // Đổi n-back thì xoá lịch sử để người chơi nhớ lại từ đầu
  onLevelChange(s, before) {
    if (this.levels[s.level - 1].n !== this.levels[before - 1].n) s.history = [];
  },
};
