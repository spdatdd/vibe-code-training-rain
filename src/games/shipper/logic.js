// Logic Shipper Phố Cổ (bài toán lấy–giao hàng): sinh màn, luật di chuyển, giải tối ưu.
import { levelCfg } from '../../core/engine.js';
import { tr } from '../../core/i18n.js';
// Luật: mỗi đoạn đường tốn 1 xăng. Đi qua quán thì tự lấy hàng (nếu thùng còn chỗ),
// đi qua đúng nhà thì tự giao. Hàm arrive() dùng chung cho cả game lẫn bộ giải.

export const shipperGame = {
  key: 'shipper',
  title: tr('Delivery Rider', 'Shipper Phố Cổ'),
  subtitle: tr('Trains problem solving · 3 stages, no timer', 'Rèn luyện giải quyết vấn đề · 3 màn, không tính giờ'),
  howto: [
    tr('Tap a glowing green corner next to you to ride there. Each stretch uses 1 bar of fuel.', 'Chạm vào ngã rẽ sáng xanh bên cạnh để chạy xe tới đó. Mỗi đoạn tốn 1 vạch xăng.'),
    tr('Pass <b>Shop 1</b> to pick up its parcel, then reach <b>Home 1</b> to deliver it.', 'Chạy qua <b>Quán số 1</b> sẽ tự lấy hàng, chạy tới <b>Nhà số 1</b> sẽ tự giao.'),
    tr('Deliver every order before the fuel runs out. Use <b>↶ Undo</b> to try another way.', 'Giao hết đơn trước khi hết xăng. Có nút <b>↶ Đi lại</b> nếu muốn thử cách khác.'),
  ],
  // lên cấp khi được ≥ 2 sao không dùng Đi lại; xuống cấp khi thử 3 lần vẫn hết xăng
  config: { maxTrials: 3, upAfter: 1, downAfter: 1, practice: 1 },
  // cột × hàng ngã rẽ, số đơn, sức chứa thùng, xăng dư so với tối ưu, hẻm cụt, đường một chiều
  levels: [
    { cols: 3, rows: 3, orders: 1, cap: 1, slack: 0.8, deadEnds: 0, oneWay: 0 },
    { cols: 4, rows: 4, orders: 2, cap: 2, slack: 0.6, deadEnds: 0, oneWay: 0 },
    { cols: 4, rows: 4, orders: 2, cap: 2, slack: 0.5, deadEnds: 0, oneWay: 0 },
    { cols: 4, rows: 4, orders: 3, cap: 2, slack: 0.4, deadEnds: 0, oneWay: 0 },
    { cols: 5, rows: 4, orders: 3, cap: 2, slack: 0.3, deadEnds: 0, oneWay: 0 },
    { cols: 5, rows: 5, orders: 4, cap: 2, slack: 0.2, deadEnds: 0.15, oneWay: 0 },
    { cols: 5, rows: 5, orders: 4, cap: 2, slack: 0.1, deadEnds: 0.15, oneWay: 0 },
    { cols: 6, rows: 5, orders: 5, cap: 2, slack: 0.05, deadEnds: 0.15, oneWay: 0 },
    { cols: 6, rows: 5, orders: 5, cap: 2, slack: 0, deadEnds: 0.15, oneWay: 3 },
    { cols: 6, rows: 5, orders: 6, cap: 2, slack: 0, deadEnds: 0.2, oneWay: 4 },
  ],

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    const puzzle = generatePuzzle(cfg, s.rnd, s.level >= 5);
    return { puzzle, needsAnswer: true, prompt: tr('🛵 Pick up 📦, deliver 🏠', '🛵 Lấy 📦 rồi giao 🏠') };
  },

  // answer = { done, stars, undos, fails }
  check(trial, a) {
    if (!a.done) return false;                       // thử 3 lần vẫn hết xăng
    if (a.stars >= 2 && a.undos === 0) return true;  // đủ điều kiện lên cấp
    return 'partial';                                // qua màn nhưng chưa đủ để lên cấp
  },

  points: (trial, a, s) => (a.done ? 100 * s.level * a.stars : 0),

  resultText(r, trial, a) {
    if (!a.done) return '📦 ✗';
    return `${'★'.repeat(a.stars)}${'☆'.repeat(3 - a.stars)}  🏠 ✓ +${r.points}`;
  },

  extraStat(s) {
    const done = s.trials.filter((t) => t.answer?.done);
    if (!done.length) return null;
    const stars = done.reduce((n, t) => n + t.answer.stars, 0);
    return { icon: '★', label: tr('Total stars', 'Tổng số sao'), value: `${stars} / ${s.trials.length * 3}` };
  },
};

// ---------- Mô hình bản đồ ----------
// Ngã rẽ đánh số id = r * cols + c. adj[id] = danh sách ngã đi tới được (có hướng).

export const bit = (i) => 1 << i;
const popcount = (x) => { let n = 0; while (x) { n += x & 1; x >>= 1; } return n; };

export const initialState = (p) => arrive(p, { pos: p.start, picked: 0, delivered: 0 }, p.start);

// Tới ngã `node`: giao các đơn đang chở có nhà ở đây, rồi lấy đơn có quán ở đây nếu còn chỗ
export function arrive(p, st, node) {
  let { picked, delivered } = st;
  p.orders.forEach((o, i) => {
    if (o.house === node && (picked & bit(i)) && !(delivered & bit(i))) delivered |= bit(i);
  });
  p.orders.forEach((o, i) => {
    const inBag = popcount(picked & ~delivered);
    if (o.shop === node && !(picked & bit(i)) && inBag < p.cap) picked |= bit(i);
  });
  return { pos: node, picked, delivered };
}

export const isDone = (p, st) => st.delivered === (1 << p.orders.length) - 1;
export const bagCount = (st) => popcount(st.picked & ~st.delivered);

// Số bước ít nhất để giao hết (BFS trên trạng thái). Không giải được → Infinity.
export function solve(p) {
  const start = initialState(p);
  if (isDone(p, start)) return 0;
  const key = (st) => (st.pos << 10) | (st.picked << 5) | st.delivered;
  const seen = new Set([key(start)]);
  let frontier = [start];
  for (let d = 1; frontier.length; d++) {
    const next = [];
    for (const st of frontier) {
      for (const nb of p.adj[st.pos]) {
        const ns = arrive(p, st, nb);
        if (isDone(p, ns)) return d;
        const k = key(ns);
        if (!seen.has(k)) { seen.add(k); next.push(ns); }
      }
    }
    frontier = next;
  }
  return Infinity;
}

// Cách đi "tham lam": luôn chạy tới điểm có việc gần nhất. Dùng để loại màn quá dễ.
export function greedySteps(p) {
  let st = initialState(p), steps = 0;
  while (!isDone(p, st) && steps < 500) {
    const goals = new Set();
    p.orders.forEach((o, i) => {
      if (!(st.picked & bit(i)) && bagCount(st) < p.cap) goals.add(o.shop);
      if ((st.picked & bit(i)) && !(st.delivered & bit(i))) goals.add(o.house);
    });
    const path = bfsPath(p, st.pos, goals);
    if (!path) return Infinity;
    for (const n of path) { st = arrive(p, st, n); steps++; }
  }
  return steps;
}

function bfsPath(p, from, goals) {
  const prev = new Map([[from, null]]);
  const q = [from];
  while (q.length) {
    const u = q.shift();
    if (goals.has(u) && u !== from) {
      const path = [];
      for (let x = u; x !== from; x = prev.get(x)) path.unshift(x);
      return path;
    }
    for (const v of p.adj[u]) if (!prev.has(v)) { prev.set(v, u); q.push(v); }
  }
  return null;
}

// ---------- Sinh màn ----------
export function generatePuzzle(cfg, rnd, avoidGreedy) {
  let fallback = null;
  for (let attempt = 0; attempt < 60; attempt++) {
    const p = buildRandom(cfg, rnd);
    const opt = solve(p);
    if (!Number.isFinite(opt) || opt < 2) continue;
    p.optimal = opt;
    p.fuel = Math.ceil(opt * (1 + cfg.slack));
    fallback = fallback || p;
    if (avoidGreedy && greedySteps(p) <= opt) continue; // màn phải cần suy nghĩ
    return p;
  }
  return fallback || generatePuzzle({ ...cfg, deadEnds: 0, oneWay: 0 }, rnd, false);
}

function buildRandom(cfg, rnd) {
  const { cols, rows } = cfg;
  const n = cols * rows;
  const id = (r, c) => r * cols + c;
  // Cạnh vô hướng giữa các ngã kề nhau
  let edges = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (c + 1 < cols) edges.push([id(r, c), id(r, c + 1)]);
      if (r + 1 < rows) edges.push([id(r, c), id(r + 1, c)]);
    }
  }
  // Bỏ bớt cạnh tạo hẻm cụt nhưng giữ bản đồ liền mạch
  const removeTarget = Math.floor(edges.length * cfg.deadEnds);
  for (let k = 0, tries = 0; k < removeTarget && tries < 200; tries++) {
    const i = Math.floor(rnd() * edges.length);
    const rest = edges.filter((_, j) => j !== i);
    if (connected(n, rest)) { edges = rest; k++; }
  }
  // Đường một chiều: chỉ được đi theo chiều a → b
  const oneWay = [];
  const pool = edges.map((_, i) => i);
  for (let k = 0; k < cfg.oneWay && pool.length; k++) {
    const i = pool.splice(Math.floor(rnd() * pool.length), 1)[0];
    oneWay.push(rnd() < 0.5 ? edges[i] : [edges[i][1], edges[i][0]]);
  }
  const isOneWay = (a, b) => oneWay.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  const adj = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) {
    if (isOneWay(a, b)) {
      const [x, y] = oneWay.find(([u, v]) => (u === a && v === b) || (u === b && v === a));
      adj[x].push(y);
    } else { adj[a].push(b); adj[b].push(a); }
  }
  // Đặt xuất phát, quán, nhà ở các ngã khác nhau
  const nodes = [...Array(n).keys()];
  for (let i = nodes.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [nodes[i], nodes[j]] = [nodes[j], nodes[i]];
  }
  const start = nodes.pop();
  const orders = [];
  for (let i = 0; i < cfg.orders; i++) orders.push({ shop: nodes.pop(), house: nodes.pop() });
  return { cols, rows, edges, oneWay, adj, start, orders, cap: cfg.cap };
}

function connected(n, edges) {
  const adj = Array.from({ length: n }, () => []);
  for (const [a, b] of edges) { adj[a].push(b); adj[b].push(a); }
  const seen = new Set([0]);
  const q = [0];
  while (q.length) for (const v of adj[q.shift()]) if (!seen.has(v)) { seen.add(v); q.push(v); }
  return seen.size === n;
}

// Số sao: đúng tối ưu = 3, thừa ≤ 2 bước = 2, còn lại = 1
export const starsFor = (used, optimal) => (used <= optimal ? 3 : used <= optimal + 2 ? 2 : 1);
