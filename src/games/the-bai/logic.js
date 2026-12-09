// Logic Thẻ Bài Hai Luật (task switching): nền TRỜI đoán chẵn/lẻ, nền ĐẤT đoán lớn/nhỏ hơn 5.
import { tr } from '../../core/i18n.js';
import { median, levelCfg } from '../../core/engine.js';

const NUMS = [1, 2, 3, 4, 6, 7, 8, 9];

export const cardGame = {
  key: 'the-bai',
  title: tr('Two-Rule Cards', 'Thẻ Bài Hai Luật'),
  subtitle: tr('Trains mental flexibility · 60 seconds', 'Rèn luyện sự linh hoạt · 60 giây'),
  howto: [
    tr('Each card shows a number. Look at the card\'s <b>background</b> to know the rule.', 'Mỗi thẻ có một con số. Nhìn <b>nền</b> của thẻ để biết luật.'),
    tr('<b>Blue SKY</b> background ☁: is the number <b>Odd</b> or <b>Even</b>?', 'Nền <b>TRỜI xanh</b> ☁: số đó <b>Lẻ</b> hay <b>Chẵn</b>?'),
    tr('<b>Brown GROUND</b> background 🌱: is it <b>Lower than 5</b> or <b>Higher than 5</b>? The left button is Odd/Low (← key), the right is Even/High (→ key).', 'Nền <b>ĐẤT nâu</b> 🌱: số đó <b>Nhỏ hơn 5</b> hay <b>Lớn hơn 5</b>? Nút bên trái là Lẻ/Nhỏ (phím ←), bên phải là Chẵn/Lớn (phím →).'),
  ],
  // run: đổi luật sau mỗi run lượt (0 = đổi ngẫu nhiên theo p), warn: báo trước khi đổi
  levels: [
    { run: 6, p: 0, warn: true, responseMs: 5500 },
    { run: 5, p: 0, warn: true, responseMs: 5000 },
    { run: 4, p: 0, warn: true, responseMs: 4500 },
    { run: 4, p: 0, warn: false, responseMs: 4000 },
    { run: 0, p: 0.25, warn: false, responseMs: 4000 },
    { run: 0, p: 0.3, warn: false, responseMs: 3500 },
    { run: 0, p: 0.4, warn: false, responseMs: 3200 },
    { run: 0, p: 0.45, warn: false, responseMs: 3000 },
    { run: 0, p: 0.5, warn: false, responseMs: 2600 },
    { run: 0, p: 0.5, warn: false, responseMs: 2200 },
  ],

  init(s) { s.rule = 'sky'; s.runCount = 0; s.lastNum = 0; },

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    const swap = s.runCount > 0 && (cfg.run ? s.runCount >= cfg.run : s.rnd() < cfg.p);
    if (swap) { s.rule = s.rule === 'sky' ? 'ground' : 'sky'; s.runCount = 0; }
    s.runCount++;
    let num;
    do num = NUMS[Math.floor(s.rnd() * NUMS.length)]; while (num === s.lastNum);
    s.lastNum = num;
    const rule = s.rule;
    // trái = Lẻ / Nhỏ, phải = Chẵn / Lớn
    const answer = rule === 'sky' ? (num % 2 ? 'left' : 'right') : (num < 5 ? 'left' : 'right');
    const base = rule === 'sky' ? tr('☁️ Odd or even?', '☁️ Lẻ hay chẵn?') : tr('🌱 Lower or higher than 5?', '🌱 Nhỏ hay lớn hơn 5?');
    const prompt = swap && cfg.warn ? `🔀 ${tr("New rule", "Đổi luật")}! ${base}` : base;
    return { num, rule, answer, type: swap ? 'switch' : 'repeat', needsAnswer: true, prompt };
  },

  buttons(s) {
    return s.rule === 'sky'
      ? [{ value: 'left', html: '◀ 1·3·5', key: 'ArrowLeft', cls: 'diff', label: tr('Odd', 'Lẻ') },
        { value: 'right', html: '2·4·6 ▶', key: 'ArrowRight', cls: 'same', label: tr('Even', 'Chẵn') }]
      : [{ value: 'left', html: '◀ &lt;5', key: 'ArrowLeft', cls: 'diff', label: tr('Low', 'Nhỏ') },
        { value: 'right', html: '&gt;5 ▶', key: 'ArrowRight', cls: 'same', label: tr('High', 'Lớn') }];
  },

  check: (trial, answer) => answer === trial.answer,
  hint: (t) => (t.rule === 'sky'
    ? `${tr("Sky", "Nền trời")}: ${t.num} ${tr("is", "là số")} ${t.num % 2 ? tr('ODD', 'LẺ') : tr('EVEN', 'CHẴN')}.`
    : `${tr("Ground", "Nền đất")}: ${t.num} ${tr("is ", "")}${t.num < 5 ? tr('LOWER', 'NHỎ') : tr('HIGHER', 'LỚN')} ${tr("than", "hơn")} 5.`),

  // Chi phí chuyển luật: lượt vừa đổi luật chậm hơn lượt giữ luật bao nhiêu
  extraStat(s) {
    const rts = (type) => s.trials.filter((t) => t.type === type && t.result === 'correct').map((t) => t.rtMs);
    const a = median(rts('switch')), b = median(rts('repeat'));
    if (a === null || b === null) return null;
    return { icon: '🐢 🔀', label: tr('Slower after a rule change', 'Chậm hơn khi đổi luật'), value: `${Math.max(0, a - b)} ms` };
  },
};
