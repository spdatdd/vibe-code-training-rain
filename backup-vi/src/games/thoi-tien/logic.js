// Logic Thối Tiền Ở Chợ (tính nhẩm): khách mua hàng, đưa tờ tiền — chọn số tiền thối lại đúng.
// Không phụ thuộc DOM / Three.js để test được bằng Node.

// Viết số tiền kiểu Việt Nam: 15000 → "15.000đ"
export const fmt = (n) => `${String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}đ`;

export const ITEMS = [
  { icon: '🍌', name: 'Nải chuối' }, { icon: '🥚', name: 'Chục trứng' }, { icon: '🐟', name: 'Con cá' },
  { icon: '🥬', name: 'Bó rau' }, { icon: '🍚', name: 'Ký gạo' }, { icon: '🧅', name: 'Ký hành' },
  { icon: '🍊', name: 'Ký cam' }, { icon: '🥖', name: 'Ổ bánh mì' }, { icon: '🍉', name: 'Trái dưa hấu' },
  { icon: '🧂', name: 'Gói muối' }, { icon: '🍜', name: 'Tô phở' }, { icon: '🥭', name: 'Ký xoài' },
  { icon: '🍅', name: 'Ký cà chua' }, { icon: '🌶️', name: 'Lạng ớt' }, { icon: '🥥', name: 'Trái dừa' },
];

const rint = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = (arr, rnd) => arr[Math.floor(rnd() * arr.length)];

function shuffle(arr, rnd) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Giá ngẫu nhiên trong [min, max], là bội của step
const price = (rnd, min, max, step) => rint(rnd, Math.ceil(min / step), Math.floor(max / step)) * step;

export const changeGame = {
  key: 'thoi-tien',
  title: 'Thối Tiền Ở Chợ',
  subtitle: 'Rèn luyện tính nhẩm · 90 giây',
  howto: [
    'Khách mua hàng và đưa tiền cho bạn.',
    'Tính nhẩm số tiền phải <b>thối lại</b> cho khách.',
    'Bấm nút có số tiền đúng (phím 1–4).',
  ],
  // min/max/step: khoảng giá; paid: tờ khách đưa; n: số nút; items: số món
  levels: [
    { min: 5000, max: 15000, step: 5000, paid: 20000, n: 3, items: 1, responseMs: 15000 },
    { min: 5000, max: 45000, step: 5000, paid: 50000, n: 3, items: 1, responseMs: 14000 },
    { min: 11000, max: 19000, step: 1000, paid: 20000, n: 4, items: 1, responseMs: 13000 },
    { min: 21000, max: 49000, step: 1000, paid: 50000, n: 4, items: 1, responseMs: 12000 },
    { min: 51000, max: 99000, step: 1000, paid: 100000, n: 4, items: 1, responseMs: 12000 },
    { min: 10500, max: 49500, step: 500, paid: 50000, n: 4, items: 1, responseMs: 11000 },
    { min: 12000, max: 48000, step: 1000, paid: 100000, n: 4, items: 1, responseMs: 11000 },
    { min: 101000, max: 199000, step: 1000, paid: 200000, n: 4, items: 1, responseMs: 11000 },
    { min: 8000, max: 45000, step: 1000, paid: 100000, n: 4, items: 2, responseMs: 12000 },
    { min: 15500, max: 95500, step: 500, paid: 200000, n: 4, items: 2, responseMs: 12000 },
  ],
  config: { durationSec: 90 },

  makeTrial(s) {
    const cfg = this.levels[s.level - 1];
    const goods = shuffle(ITEMS, s.rnd).slice(0, cfg.items).map((it) => ({
      ...it,
      price: price(s.rnd, cfg.min, cfg.items > 1 ? Math.min(cfg.max, cfg.paid / 2 - cfg.step) : cfg.max, cfg.step),
    }));
    const total = goods.reduce((n, g) => n + g.price, 0);
    const change = cfg.paid - total;
    // Đáp án nhiễu: lệch các mức hay nhầm (nghìn, năm nghìn, chục nghìn, 500 đồng)
    const deltas = cfg.step === 5000 ? [5000, -5000, 10000, -10000, 15000]
      : [1000, -1000, 5000, -5000, 10000, -10000, 2000, -2000];
    if (cfg.step === 500) deltas.unshift(500, -500, 1500, -1500);
    const wrong = shuffle(deltas, s.rnd).map((d) => change + d).filter((v, i, a) => v > 0 && v !== change && a.indexOf(v) === i);
    const options = [change, ...wrong.slice(0, cfg.n - 1)].sort((a, b) => a - b);
    return { goods, total, paid: cfg.paid, change, options, needsAnswer: true, prompt: '💵 Thối lại bao nhiêu?' };
  },

  buttons(s, trial) {
    return trial.options.map((v, i) => ({ value: v, key: String(i + 1), label: fmt(v), html: fmt(v), cls: 'money' }));
  },

  check: (trial, answer) => answer === trial.change,
  hint: (t) => `${fmt(t.paid)} − ${fmt(t.total)} = ${fmt(t.change)}`,
};
