// Logic Màu hay Chữ (Stroop): chọn MÀU MỰC của chữ, không theo nghĩa chữ.
import { tr } from '../../core/i18n.js';
import { median } from '../../core/engine.js';

// Thứ tự = thứ tự mở khoá theo cấp. Tránh xanh lá/tím (người lớn tuổi dễ nhầm).
export const COLORS = [
  { id: 'do', word: tr('RED', 'ĐỎ'), hex: '#d32f2f', name: tr('Red', 'Đỏ'), shape: 'heart' },
  { id: 'xanh', word: tr('BLUE', 'XANH'), hex: '#1565c0', name: tr('Blue', 'Xanh dương'), shape: 'drop' },
  { id: 'vang', word: tr('YELLOW', 'VÀNG'), hex: '#e0a400', name: tr('Yellow', 'Vàng'), shape: 'sun' },
  { id: 'den', word: tr('BLACK', 'ĐEN'), hex: '#1a1a1a', name: tr('Black', 'Đen'), shape: 'block' },
];

// Hình ký hiệu trên nút để không chỉ dựa vào màu
const SHAPES = {
  heart: '<path d="M24 42 6 24A10 10 0 0 1 24 12a10 10 0 0 1 18 12Z"/>',
  drop: '<path d="M24 4C24 4 10 22 10 31a14 14 0 0 0 28 0C38 22 24 4 24 4Z"/>',
  sun: '<circle cx="24" cy="24" r="9"/><g stroke-width="4" stroke-linecap="round">' +
    [0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
      const r = (a * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r);
      return `<line x1="${24 + c * 14}" y1="${24 + s * 14}" x2="${24 + c * 20}" y2="${24 + s * 20}"/>`;
    }).join('') + '</g>',
  block: '<rect x="9" y="9" width="30" height="30" rx="4"/>',
};

const pick = (arr, rnd) => arr[Math.floor(rnd() * arr.length)];

function shuffle(arr, rnd) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const colorWordGame = {
  key: 'mau-hay-chu',
  title: tr('Color or Word', 'Màu hay Chữ'),
  subtitle: tr('Trains mental flexibility · 60 seconds', 'Rèn luyện sự linh hoạt · 60 giây'),
  howto: [
    tr('A word appears on the sign.', 'Một chữ hiện trên tấm biển.'),
    tr('Press the button for the <b>ink color</b> of the word (keys 1–4).', 'Bấm nút có <b>màu mực</b> của chữ (phím 1–4).'),
    tr('Don\'t read the word! If <b style="color:#1565c0">RED</b> is written in blue, press <b>blue</b>.', 'Đừng đọc chữ! Chữ <b style="color:#1565c0">ĐỎ</b> viết mực xanh thì bấm nút <b>màu xanh</b>.'),
  ],
  // số màu, tỉ lệ lượt xung đột, thời gian trả lời, có xáo vị trí nút không
  levels: [
    { colors: 2, conflict: 0.2, responseMs: 4000, neutral: 0.25, shuffle: false },
    { colors: 2, conflict: 0.28, responseMs: 3700, neutral: 0.25, shuffle: false },
    { colors: 3, conflict: 0.35, responseMs: 3500, neutral: 0, shuffle: false },
    { colors: 3, conflict: 0.42, responseMs: 3200, neutral: 0, shuffle: false },
    { colors: 4, conflict: 0.5, responseMs: 3000, neutral: 0, shuffle: false },
    { colors: 4, conflict: 0.55, responseMs: 2800, neutral: 0, shuffle: false },
    { colors: 4, conflict: 0.6, responseMs: 2700, neutral: 0, shuffle: false },
    { colors: 4, conflict: 0.65, responseMs: 2500, neutral: 0, shuffle: false },
    { colors: 4, conflict: 0.7, responseMs: 2200, neutral: 0, shuffle: false },
    { colors: 4, conflict: 0.75, responseMs: 2000, neutral: 0, shuffle: true },
  ],

  init(s) {
    s.order = null; // thứ tự nút đã xáo (chỉ dùng ở cấp có shuffle), giữ nguyên trong cả ván
  },

  makeTrial(s) {
    const cfg = this.levels[s.level - 1];
    const pool = COLORS.slice(0, cfg.colors);
    const ink = pick(pool, s.rnd);
    const r = s.rnd();
    let type, word;
    if (r < cfg.neutral) {
      type = 'neutral'; word = 'XXXX';
    } else if (r < cfg.neutral + cfg.conflict) {
      type = 'conflict'; word = pick(pool.filter((c) => c.id !== ink.id), s.rnd).word;
    } else {
      type = 'congruent'; word = ink.word;
    }
    return { ink, word, type, needsAnswer: true, prompt: tr('🎨 What color is the ink?', '🎨 Chữ màu gì?') };
  },

  buttons(s) {
    const cfg = this.levels[s.level - 1];
    let list = COLORS.slice(0, cfg.colors);
    if (cfg.shuffle) {
      if (!s.order) s.order = shuffle(list.map((c) => c.id), s.rnd);
      list = s.order.map((id) => COLORS.find((c) => c.id === id));
    }
    return list.map((c, i) => ({
      value: c.id,
      key: String(i + 1),
      cls: 'swatch',
      label: c.name,
      html: `<svg viewBox="0 0 48 48" width="56" height="56" fill="${c.hex}" stroke="${c.hex}" aria-hidden="true">${SHAPES[c.shape]}</svg>` +
        `<span class="key">${i + 1}</span>`,
    }));
  },

  check: (trial, answer) => answer === trial.ink.id,
  hint: (t) => `${tr("The ink is", "Mực màu")} ${t.ink.name.toUpperCase()} (${tr("don't read the word", "đừng đọc chữ")}).`,

  // Hiệu ứng Stroop: phản xạ lượt xung đột chậm hơn lượt khớp bao nhiêu (càng nhỏ càng tốt)
  extraStat(s) {
    const rts = (type) => s.trials.filter((t) => t.type === type && t.result === 'correct').map((t) => t.rtMs);
    const a = median(rts('conflict')), b = median(rts('congruent'));
    if (a === null || b === null) return null;
    return { icon: '🐢 🎨', label: tr('Slower when the word misleads', 'Chậm hơn khi chữ gây nhiễu'), value: `${Math.max(0, a - b)} ms` };
  },
};
