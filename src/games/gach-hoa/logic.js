// Logic Ghép Gạch Hoa (xếp hình / form-board): chia khung sàn thành các mảnh gạch, người chơi xếp lại cho kín.
import { levelCfg } from '../../core/engine.js';
import { tr } from '../../core/i18n.js';
// Ô = [x, y]. Mảnh lưu dạng ô đã chuẩn hoá (góc trên trái = 0,0).

export const key = (x, y) => `${x},${y}`;

export function normalize(cells) {
  const mx = Math.min(...cells.map((c) => c[0])), my = Math.min(...cells.map((c) => c[1]));
  return cells.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
}
// Xoay 90° theo chiều kim đồng hồ, lặp r lần
export function rotate(cells, r = 1) {
  let c = cells;
  for (let i = 0; i < ((r % 4) + 4) % 4; i++) c = normalize(c.map(([x, y]) => [-y, x]));
  return normalize(c);
}

// Chia khung w×h thành k mảnh liền nhau, mỗi mảnh ≥ 2 ô
export function partition(w, h, k, rnd) {
  for (let tries = 0; tries < 200; tries++) {
    const owner = new Map();
    const all = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) all.push([x, y]);
    const seeds = [...all].sort(() => rnd() - 0.5).slice(0, k);
    const pieces = seeds.map((c, i) => { owner.set(key(...c), i); return [c]; });
    const nb = ([x, y]) => [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < w && b < h);
    while (owner.size < w * h) {
      // mảnh nhỏ nhất còn chỗ mọc được ưu tiên mọc trước để các mảnh đều nhau
      const cands = pieces.map((p, i) => ({ i, free: p.flatMap(nb).filter((c) => !owner.has(key(...c))) })).filter((x) => x.free.length);
      const minSize = Math.min(...cands.map((x) => pieces[x.i].length));
      const pool = cands.filter((x) => pieces[x.i].length === minSize);
      const pick = pool[Math.floor(rnd() * pool.length)];
      const cell = pick.free[Math.floor(rnd() * pick.free.length)];
      owner.set(key(...cell), pick.i);
      pieces[pick.i].push(cell);
    }
    if (pieces.every((p) => p.length >= 2 && p.length <= 6)) return pieces;
  }
  return null;
}

export const tileGame = {
  key: 'gach-hoa',
  title: tr('Tile Puzzle', 'Ghép Gạch Hoa'),
  subtitle: tr('Trains problem solving · 4 stages, no timer', 'Rèn luyện giải quyết vấn đề · 4 màn, không tính giờ'),
  howto: [
    tr('Fit the patterned tiles into the floor frame until it is <b>completely filled</b>.', 'Xếp các mảnh gạch bông vào khung sàn cho <b>kín hết</b>.'),
    tr('<b>Drag</b> a tile into the frame (or tap a tile, then tap a square). Drag a placed tile elsewhere to move it.', '<b>Kéo</b> mảnh gạch thả vào khung (hoặc chạm mảnh rồi chạm ô). Kéo mảnh đã đặt ra chỗ khác để đổi.'),
    tr('Press <b>⟳ Rotate</b> to turn the selected tile. Stuck? Press <b>💡 Hint</b>.', 'Bấm <b>⟳ Xoay</b> để xoay mảnh đang chọn. Bí quá thì bấm <b>💡 Gợi ý</b>.'),
  ],
  config: { maxTrials: 4, upAfter: 2, downAfter: 1 },
  // khung w×h, số mảnh, mảnh bị xoay sẵn. outline: viền nét đứt gợi ý lời giải (đã tắt ở mọi cấp)
  levels: [
    { w: 4, h: 3, k: 3, rot: false, outline: false },
    { w: 4, h: 3, k: 4, rot: false, outline: false },
    { w: 4, h: 4, k: 4, rot: false, outline: false },
    { w: 4, h: 4, k: 4, rot: true, outline: false },
    { w: 5, h: 4, k: 5, rot: true, outline: false },
    { w: 5, h: 4, k: 6, rot: true, outline: false },
    { w: 5, h: 5, k: 6, rot: true, outline: false },
    { w: 5, h: 5, k: 7, rot: true, outline: false },
    { w: 6, h: 5, k: 7, rot: true, outline: false },
    { w: 6, h: 5, k: 8, rot: true, outline: false },
  ],

  makeTrial(s) {
    const cfg = levelCfg(this, s);
    const parts = partition(cfg.w, cfg.h, cfg.k, s.rnd);
    const pieces = parts.map((cells, id) => {
      const shape = normalize(cells);
      const mx = Math.min(...cells.map((c) => c[0])), my = Math.min(...cells.map((c) => c[1]));
      const turn = cfg.rot ? 1 + Math.floor(s.rnd() * 3) : 0; // xoay sẵn 90/180/270°
      return { id, cells: rotate(shape, turn), solution: { at: [mx, my], cells: shape } };
    });
    return { ...cfg, pieces, needsAnswer: true, prompt: tr('🧩 Fill the frame ▦', '🧩 Ghép kín khung ▦') };
  },

  // answer = { done, hints }: tự xếp xong = đúng; có dùng gợi ý = gần đúng
  check: (trial, a) => (!a.done ? false : a.hints ? 'partial' : true),
  points: (trial, a, s, result) => (result === 'partial' ? 10 : 20) * s.level,
  resultText: (r, trial, a) => (a.hints ? `▦ ✓ · 💡×${a.hints} · +${r.points}` : `▦ ✓ +${r.points}`),
  hint: () => tr('Start from a corner with the biggest tile.', 'Bắt đầu từ góc khung với mảnh to nhất.'),
};

// Bàn xếp: theo dõi mảnh nào đang ở đâu. Không phụ thuộc Three.js để test được.
export class Board {
  constructor(w, h, pieces) {
    this.w = w; this.h = h;
    this.pieces = pieces.map((p) => ({ ...p, cells: [...p.cells], at: null }));
    this.occ = new Map(); // key ô → id mảnh
  }
  get(id) { return this.pieces.find((p) => p.id === id); }
  abs(p, at = p.at) { return p.cells.map(([x, y]) => [x + at[0], y + at[1]]); }
  fits(p, at) {
    return this.abs(p, at).every(([x, y]) => x >= 0 && y >= 0 && x < this.w && y < this.h && (!this.occ.has(key(x, y)) || this.occ.get(key(x, y)) === p.id));
  }
  // Đặt mảnh sao cho ô "tâm" của mảnh rơi vào ô chạm; lệch 1 ô nếu cần (dễ cho người lớn tuổi)
  place(id, cell) {
    const p = this.get(id);
    const [cx, cy] = anchor(p.cells);
    const base = [cell[0] - cx, cell[1] - cy];
    const offs = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
    for (const [dx, dy] of offs) {
      const at = [base[0] + dx, base[1] + dy];
      if (this.fits(p, at)) { this.take(id); p.at = at; this.abs(p).forEach(([x, y]) => this.occ.set(key(x, y), id)); return true; }
    }
    return false;
  }
  // Thả mảnh bằng kéo: at = vị trí góc mảnh; lệch 1 ô nếu cần
  placeAt(id, at) {
    const p = this.get(id);
    const offs = [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
    for (const [dx, dy] of offs) {
      const a = [at[0] + dx, at[1] + dy];
      if (this.fits(p, a)) { this.take(id); p.at = a; this.abs(p).forEach(([x, y]) => this.occ.set(key(x, y), id)); return true; }
    }
    return false;
  }
  take(id) {
    const p = this.get(id);
    if (p.at) this.abs(p).forEach(([x, y]) => this.occ.delete(key(x, y)));
    p.at = null;
  }
  turn(id) { const p = this.get(id); if (!p.at) p.cells = rotate(p.cells, 1); }
  full() { return this.occ.size === this.w * this.h; }
  // Gợi ý: đặt một mảnh chưa đúng chỗ vào đúng vị trí lời giải, lấy ra các mảnh đang chắn
  hint() {
    const p = this.pieces.find((q) => !q.at || key(...q.at) !== key(...q.solution.at) || JSON.stringify(q.cells) !== JSON.stringify(q.solution.cells));
    if (!p) return null;
    this.take(p.id);
    p.cells = [...p.solution.cells];
    for (const [x, y] of this.abs(p, p.solution.at)) {
      const other = this.occ.get(key(x, y));
      if (other !== undefined) this.take(other);
    }
    p.at = [...p.solution.at];
    this.abs(p).forEach(([x, y]) => this.occ.set(key(x, y), p.id));
    return p.id;
  }
}

// Ô gần trọng tâm mảnh nhất
export function anchor(cells) {
  const mx = cells.reduce((s, c) => s + c[0], 0) / cells.length, my = cells.reduce((s, c) => s + c[1], 0) / cells.length;
  return cells.reduce((b, c) => (Math.hypot(c[0] - mx, c[1] - my) < Math.hypot(b[0] - mx, b[1] - my) ? c : b));
}
