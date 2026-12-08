// Logic Thối Tiền Ở Chợ (tính nhẩm): khách mua hàng, đưa tờ tiền — chọn số tiền thối lại đúng.
// Không phụ thuộc DOM / Three.js để test được bằng Node.

// Amounts are in cents: 1550 → "$15.50", 2000 → "$20"
export const fmt = (n) => `$${(n / 100).toFixed(n % 100 ? 2 : 0)}`;

export const ITEMS = [
  { icon: '🍌', name: 'Bananas' }, { icon: '🥚', name: 'Eggs' }, { icon: '🐟', name: 'Fish' },
  { icon: '🥬', name: 'Lettuce' }, { icon: '🍚', name: 'Rice' }, { icon: '🧅', name: 'Onions' },
  { icon: '🍊', name: 'Oranges' }, { icon: '🥖', name: 'Bread' }, { icon: '🍉', name: 'Watermelon' },
  { icon: '🧂', name: 'Salt' }, { icon: '🍜', name: 'Noodle soup' }, { icon: '🥭', name: 'Mangoes' },
  { icon: '🍅', name: 'Tomatoes' }, { icon: '🌶️', name: 'Chilies' }, { icon: '🥥', name: 'Coconut' },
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
  title: 'Making Change',
  subtitle: 'Trains mental math · 90 seconds',
  howto: [
    'A customer buys something and hands you a bill.',
    'Work out the <b>change</b> to give back, in your head.',
    'Press the button with the right amount (keys 1–4).',
  ],
  // min/max/step: khoảng giá; paid: tờ khách đưa; n: số nút; items: số món
  levels: [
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
    const cfg = this.levels[s.level - 1];
    const goods = shuffle(ITEMS, s.rnd).slice(0, cfg.items).map((it) => ({
      ...it,
      price: price(s.rnd, cfg.min, cfg.items > 1 ? Math.min(cfg.max, cfg.paid / 2 - cfg.step) : cfg.max, cfg.step),
    }));
    const total = goods.reduce((n, g) => n + g.price, 0);
    const change = cfg.paid - total;
    // Đáp án nhiễu: lệch các mức hay nhầm (nghìn, năm nghìn, chục nghìn, 500 đồng)
    const deltas = cfg.step === 500 ? [500, -500, 1000, -1000, 1500]
      : cfg.step === 25 ? [25, -25, 50, -50, 75, -75, 100, -100]
      : [100, -100, 500, -500, 1000, -1000, 200, -200];
    if (cfg.step === 50) deltas.unshift(50, -50, 150, -150);
    const wrong = shuffle(deltas, s.rnd).map((d) => change + d).filter((v, i, a) => v > 0 && v !== change && a.indexOf(v) === i);
    const options = [change, ...wrong.slice(0, cfg.n - 1)].sort((a, b) => a - b);
    return { goods, total, paid: cfg.paid, change, options, needsAnswer: true, prompt: '💵 How much change?' };
  },

  buttons(s, trial) {
    return trial.options.map((v, i) => ({ value: v, key: String(i + 1), label: fmt(v), html: fmt(v), cls: 'money' }));
  },

  check: (trial, answer) => answer === trial.change,
  hint: (t) => `${fmt(t.paid)} − ${fmt(t.total)} = ${fmt(t.change)}`,
};
