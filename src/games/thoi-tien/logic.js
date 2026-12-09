// Logic Thối Tiền Ở Chợ (tính nhẩm): khách mua hàng, đưa tờ tiền — chọn số tiền thối lại đúng.
import { levelCfg } from '../../core/engine.js';
// Không phụ thuộc DOM / Three.js để test được bằng Node.
import { VI, tr } from '../../core/i18n.js';

// Tiếng Anh: tính bằng cent: 1550 → "$15.50". Tiếng Việt: đồng: 15000 → "15.000đ"
export const vnd = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
export const fmt = VI ? (n) => `${vnd(n)}đ` : (n) => `$${(n / 100).toFixed(n % 100 ? 2 : 0)}`;

const ITEMS_VI = [
  { icon: '🍌', name: 'Nải chuối' }, { icon: '🥚', name: 'Chục trứng' }, { icon: '🐟', name: 'Con cá' },
  { icon: '🥬', name: 'Bó rau' }, { icon: '🍚', name: 'Ký gạo' }, { icon: '🧅', name: 'Ký hành' },
  { icon: '🍊', name: 'Ký cam' }, { icon: '🥖', name: 'Ổ bánh mì' }, { icon: '🍉', name: 'Trái dưa hấu' },
  { icon: '🧂', name: 'Gói muối' }, { icon: '🍜', name: 'Tô phở' }, { icon: '🥭', name: 'Ký xoài' },
  { icon: '🍅', name: 'Ký cà chua' }, { icon: '🌶️', name: 'Lạng ớt' }, { icon: '🥥', name: 'Trái dừa' },
];
const ITEMS_EN = [
  { icon: '🍌', name: 'Bananas' }, { icon: '🥚', name: 'Eggs' }, { icon: '🐟', name: 'Fish' },
  { icon: '🥬', name: 'Lettuce' }, { icon: '🍚', name: 'Rice' }, { icon: '🧅', name: 'Onions' },
  { icon: '🍊', name: 'Oranges' }, { icon: '🥖', name: 'Bread' }, { icon: '🍉', name: 'Watermelon' },
  { icon: '🧂', name: 'Salt' }, { icon: '🍜', name: 'Noodle soup' }, { icon: '🥭', name: 'Mangoes' },
  { icon: '🍅', name: 'Tomatoes' }, { icon: '🌶️', name: 'Chilies' }, { icon: '🥥', name: 'Coconut' },
];
export const ITEMS = VI ? ITEMS_VI : ITEMS_EN;

// Cấp độ theo đơn vị tiền: tiếng Việt dùng tiền đồng (tờ 20.000–200.000đ)
const LEVELS_VI = [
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
  title: tr('Making Change', 'Thối Tiền Ở Chợ'),
  subtitle: tr('Trains mental math · 90 seconds', 'Rèn luyện tính nhẩm · 90 giây'),
  howto: [
    tr('A customer buys something and hands you a bill.', 'Khách mua hàng và đưa tiền cho bạn.'),
    tr('Work out the <b>change</b> to give back, in your head.', 'Tính nhẩm số tiền phải <b>thối lại</b> cho khách.'),
    tr('Press the button with the right amount (keys 1–4).', 'Bấm nút có số tiền đúng (phím 1–4).'),
  ],
  // min/max/step: khoảng giá; paid: tờ khách đưa; n: số nút; items: số món
  levels: VI ? LEVELS_VI : [
    { min: 500, max: 1500, step: 500, paid: 2000, n: 3, items: 1, responseMs: 15000 },
    { min: 500, max: 4500, step: 500, paid: 5000, n: 3, items: 1, responseMs: 14000 },
    { min: 1100, max: 1900, step: 100, paid: 2000, n: 4, items: 1, responseMs: 13000 },
    { min: 2100, max: 4900, step: 100, paid: 5000, n: 4, items: 1, responseMs: 12000 },
    { min: 5100, max: 9900, step: 100, paid: 10000, n: 4, items: 1, responseMs: 12000 },
    { min: 1050, max: 4950, step: 50, paid: 5000, n: 4, items: 1, responseMs: 11000 },
    { min: 1200, max: 4800, step: 100, paid: 10000, n: 4, items: 1, responseMs: 11000 },
    { min: 125, max: 975, step: 25, paid: 1000, n: 4, items: 1, responseMs: 11000 },
    { min: 800, max: 4500, step: 100, paid: 10000, n: 4, items: 2, responseMs: 12000 },
    { min: 1050, max: 4950, step: 50, paid: 10000, n: 4, items: 2, responseMs: 12000 },
  ],
  config: { durationSec: 90 },

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    const goods = shuffle(ITEMS, s.rnd).slice(0, cfg.items).map((it) => ({
      ...it,
      price: price(s.rnd, cfg.min, cfg.items > 1 ? Math.min(cfg.max, cfg.paid / 2 - cfg.step) : cfg.max, cfg.step),
    }));
    const total = goods.reduce((n, g) => n + g.price, 0);
    const change = cfg.paid - total;
    // Đáp án nhiễu: lệch các mức hay nhầm (nghìn, năm nghìn, chục nghìn, 500 đồng)
    const deltas = VI ? (cfg.step === 5000 ? [5000, -5000, 10000, -10000, 15000] : [1000, -1000, 5000, -5000, 10000, -10000, 2000, -2000])
      : cfg.step === 500 ? [500, -500, 1000, -1000, 1500]
      : cfg.step === 25 ? [25, -25, 50, -50, 75, -75, 100, -100]
      : [100, -100, 500, -500, 1000, -1000, 200, -200];
    if (cfg.step === (VI ? 500 : 50)) deltas.unshift(...(VI ? [500, -500, 1500, -1500] : [50, -50, 150, -150]));
    const wrong = shuffle(deltas, s.rnd).map((d) => change + d).filter((v, i, a) => v > 0 && v !== change && a.indexOf(v) === i);
    const options = [change, ...wrong.slice(0, cfg.n - 1)].sort((a, b) => a - b);
    return { goods, total, paid: cfg.paid, change, options, needsAnswer: true, prompt: tr('💵 How much change?', '💵 Thối lại bao nhiêu?') };
  },

  buttons(s, trial) {
    return trial.options.map((v, i) => ({ value: v, key: String(i + 1), label: fmt(v), html: fmt(v), cls: 'money' }));
  },

  check: (trial, answer) => answer === trial.change,
  hint: (t) => `${fmt(t.paid)} − ${fmt(t.total)} = ${fmt(t.change)}`,
};
