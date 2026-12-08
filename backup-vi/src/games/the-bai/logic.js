// Logic Thẻ Bài Hai Luật (task switching): nền TRỜI đoán chẵn/lẻ, nền ĐẤT đoán lớn/nhỏ hơn 5.
import { median } from '../../core/engine.js';

const NUMS = [1, 2, 3, 4, 6, 7, 8, 9];

export const cardGame = {
  key: 'the-bai',
  title: 'Thẻ Bài Hai Luật',
  subtitle: 'Rèn luyện sự linh hoạt · 60 giây',
  howto: [
    'Mỗi thẻ có một con số. Nhìn <b>nền</b> của thẻ để biết luật.',
    'Nền <b>TRỜI xanh</b> ☁: số đó <b>Lẻ</b> hay <b>Chẵn</b>?',
    'Nền <b>ĐẤT nâu</b> 🌱: số đó <b>Nhỏ hơn 5</b> hay <b>Lớn hơn 5</b>? Nút bên trái là Lẻ/Nhỏ (phím ←), bên phải là Chẵn/Lớn (phím →).',
  ],
  // run: đổi luật sau mỗi run lượt (0 = đổi ngẫu nhiên theo p), warn: báo trước khi đổi
  levels: [
    { run: 8, p: 0, warn: true, responseMs: 6000 },
    { run: 6, p: 0, warn: true, responseMs: 5500 },
    { run: 5, p: 0, warn: true, responseMs: 5000 },
    { run: 4, p: 0, warn: true, responseMs: 4500 },
    { run: 4, p: 0, warn: false, responseMs: 4000 },
    { run: 0, p: 0.25, warn: false, responseMs: 4000 },
    { run: 0, p: 0.3, warn: false, responseMs: 3500 },
    { run: 0, p: 0.4, warn: false, responseMs: 3200 },
    { run: 0, p: 0.45, warn: false, responseMs: 3000 },
    { run: 0, p: 0.5, warn: false, responseMs: 2600 },
  ],

  init(s) { s.rule = 'sky'; s.runCount = 0; s.lastNum = 0; },

  makeTrial(s) {
    const cfg = this.levels[s.level - 1];
    const swap = s.runCount > 0 && (cfg.run ? s.runCount >= cfg.run : s.rnd() < cfg.p);
    if (swap) { s.rule = s.rule === 'sky' ? 'ground' : 'sky'; s.runCount = 0; }
    s.runCount++;
    let num;
    do num = NUMS[Math.floor(s.rnd() * NUMS.length)]; while (num === s.lastNum);
    s.lastNum = num;
    const rule = s.rule;
    // trái = Lẻ / Nhỏ, phải = Chẵn / Lớn
    const answer = rule === 'sky' ? (num % 2 ? 'left' : 'right') : (num < 5 ? 'left' : 'right');
    const base = rule === 'sky' ? '☁️ Lẻ hay chẵn?' : '🌱 Nhỏ hay lớn hơn 5?';
    const prompt = swap && cfg.warn ? `🔀 Đổi luật! ${base}` : base;
    return { num, rule, answer, type: swap ? 'switch' : 'repeat', needsAnswer: true, prompt };
  },

  buttons(s) {
    return s.rule === 'sky'
      ? [{ value: 'left', html: '◀ 1·3·5', key: 'ArrowLeft', cls: 'diff', label: 'Lẻ' },
        { value: 'right', html: '2·4·6 ▶', key: 'ArrowRight', cls: 'same', label: 'Chẵn' }]
      : [{ value: 'left', html: '◀ &lt;5', key: 'ArrowLeft', cls: 'diff', label: 'Nhỏ' },
        { value: 'right', html: '&gt;5 ▶', key: 'ArrowRight', cls: 'same', label: 'Lớn' }];
  },

  check: (trial, answer) => answer === trial.answer,
  hint: (t) => (t.rule === 'sky'
    ? `Nền trời: ${t.num} là số ${t.num % 2 ? 'LẺ' : 'CHẴN'}.`
    : `Nền đất: ${t.num} ${t.num < 5 ? 'NHỎ' : 'LỚN'} hơn 5.`),

  // Chi phí chuyển luật: lượt vừa đổi luật chậm hơn lượt giữ luật bao nhiêu
  extraStat(s) {
    const rts = (type) => s.trials.filter((t) => t.type === type && t.result === 'correct').map((t) => t.rtMs);
    const a = median(rts('switch')), b = median(rts('repeat'));
    if (a === null || b === null) return null;
    return { icon: '🐢 🔀', label: 'Chậm hơn khi đổi luật', value: `${Math.max(0, a - b)} ms` };
  },
};
