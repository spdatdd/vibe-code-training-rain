// Logic Ngã Tư Xe Máy (theo dõi nhiều vật): gạt hướng ở ngã rẽ để mỗi xe về đúng hẻm cùng màu.
import { levelCfg } from '../../core/engine.js';
import { tr } from '../../core/i18n.js';
// Mỗi lượt là một đợt xe; xe chạy theo cây đường, tới ngã rẽ thì đi theo hướng đang gạt.

export const COLORS = [
  { id: 'do', hex: '#d32f2f', name: tr('Red', 'Đỏ') },
  { id: 'xanh', hex: '#1565c0', name: 'Xanh' },
  { id: 'vang', hex: '#f9a825', name: tr('Yellow', 'Vàng') },
  { id: 'den', hex: '#263238', name: tr('Black', 'Đen') },
];

// Bản đồ theo số hẻm. Nút: x,z; kids = [trái, phải] nếu là ngã rẽ; color nếu là hẻm. Xe vào từ 'start'.
const n = (x, z, extra = {}) => ({ x, z, ...extra });
export const LAYOUTS = {
  2: { start: n(0, 6, { next: 'j0' }), j0: n(0, 1.5, { kids: ['a', 'b'], sw: 0 }), a: n(-3.5, -4, { leaf: 0 }), b: n(3.5, -4, { leaf: 1 }) },
  3: { start: n(0, 6, { next: 'j0' }), j0: n(0, 2.5, { kids: ['a', 'j1'], sw: 0 }), a: n(-4.5, -4, { leaf: 0 }),
    j1: n(2.5, -0.5, { kids: ['b', 'c'], sw: 1 }), b: n(0.5, -4, { leaf: 1 }), c: n(5, -4, { leaf: 2 }) },
  4: { start: n(0, 6, { next: 'j0' }), j0: n(0, 3, { kids: ['j1', 'j2'], sw: 0 }),
    j1: n(-3, 0, { kids: ['a', 'b'], sw: 1 }), j2: n(3, 0, { kids: ['c', 'd'], sw: 2 }),
    a: n(-4.8, -4, { leaf: 0 }), b: n(-1.4, -4, { leaf: 1 }), c: n(1.4, -4, { leaf: 2 }), d: n(4.8, -4, { leaf: 3 }) },
};
export const switchCount = (dests) => Object.values(LAYOUTS[dests]).filter((x) => x.kids).length;

// Nút kế tiếp của xe đang ở nút id, theo trạng thái gạt (0 = trái, 1 = phải)
export function nextNode(layout, id, switches) {
  const node = layout[id];
  if (node.next) return node.next;
  if (node.kids) return node.kids[switches[node.sw]];
  return null;
}

// Cho xe chạy thêm quãng d. bike = { from, to, t (0–1 trên đoạn), done, leaf }
export function stepBike(layout, bike, d, switches) {
  while (d > 0 && !bike.done) {
    const a = layout[bike.from], b = layout[bike.to];
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    const left = (1 - bike.t) * len;
    if (d < left) { bike.t += d / len; return bike; }
    d -= left;
    bike.from = bike.to; bike.t = 0;
    const nx = nextNode(layout, bike.from, switches);
    if (nx === null) { bike.done = true; bike.leaf = layout[bike.from].leaf; bike.t = 1; }
    else bike.to = nx;
  }
  return bike;
}

export function bikePos(layout, bike) {
  const a = layout[bike.from], b = layout[bike.to];
  return { x: a.x + (b.x - a.x) * bike.t, z: a.z + (b.z - a.z) * bike.t, dir: Math.atan2(b.x - a.x, b.z - a.z) };
}

export const trafficGame = {
  key: 'nga-tu',
  title: tr('Scooter Crossroads', 'Ngã Tư Xe Máy'),
  subtitle: tr('Trains attention · 5 waves', 'Rèn luyện sự chú ý · 5 đợt xe'),
  howto: [
    tr('Scooters ride up from the bottom. Each must reach the <b>alley of the same color</b>.', 'Xe máy chạy từ dưới lên. Mỗi xe phải về <b>hẻm cùng màu</b>.'),
    tr('Tap the <b>round arrow</b> at a junction (or the number buttons below, keys 1, 2, 3) to switch direction.', 'Chạm vào <b>mũi tên tròn</b> ở ngã rẽ (hoặc nút số bên dưới, phím 1, 2, 3) để đổi hướng.'),
    tr('Keep an eye on several scooters at once. They ride slowly, so stay calm!', 'Để ý nhiều xe cùng lúc. Xe chạy chậm thôi, cứ bình tĩnh!'),
  ],
  config: { maxTrials: 5 },
  // số hẻm, số xe mỗi đợt, tốc độ (đơn vị/giây), khoảng cách giữa hai xe (giây)
  levels: [
    { dests: 2, bikes: 4, speed: 1.7, gap: 3.0 },
    { dests: 3, bikes: 4, speed: 1.7, gap: 3.2 },
    { dests: 3, bikes: 5, speed: 1.9, gap: 2.8 },
    { dests: 3, bikes: 6, speed: 2.1, gap: 2.4 },
    { dests: 4, bikes: 6, speed: 2.1, gap: 2.6 },
    { dests: 4, bikes: 7, speed: 2.3, gap: 2.2 },
    { dests: 4, bikes: 8, speed: 2.5, gap: 2.0 },
    { dests: 4, bikes: 9, speed: 2.7, gap: 1.8 },
    { dests: 4, bikes: 10, speed: 2.9, gap: 1.6 },
    { dests: 4, bikes: 11, speed: 3.1, gap: 1.45 },
  ],

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    let colors;
    do colors = Array.from({ length: cfg.bikes }, () => Math.floor(s.rnd() * cfg.dests));
    while (new Set(colors).size < Math.min(2, cfg.dests));
    return { ...cfg, colors, needsAnswer: true, prompt: tr('🛵 Send each scooter to its color', '🛵 Đưa xe về hẻm cùng màu') };
  },

  // answer = { ok, total }: đúng hết = đúng; được nửa trở lên = gần đúng
  check(trial, a) {
    if (a.ok === a.total) return true;
    return a.ok * 2 >= a.total ? 'partial' : false;
  },
  points: (trial, a, s) => 5 * s.level * a.ok,
  resultText: (r, trial, a) => `🛵 ✓ ${a.ok}/${a.total}${r.points ? ` · +${r.points}` : ''}`,
  hint: () => tr('Check the color of the next scooter at a junction and switch the arrow early.', 'Nhìn màu xe sắp tới ngã rẽ rồi gạt mũi tên trước.'),
  extraStat(s) {
    const ok = s.trials.reduce((k, t) => k + (t.answer?.ok || 0), 0);
    const all = s.trials.reduce((k, t) => k + (t.answer?.total || 0), 0);
    return all ? { icon: '🛵 ✓', label: tr('Scooters home', 'Xe về đúng hẻm'), value: `${ok}/${all}` } : null;
  },
};
