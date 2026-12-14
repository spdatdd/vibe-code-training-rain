// Hàm vẽ 2D dùng chung cho mặt bảng (canvas): giấy, ô bo góc, chữ, hình cơ bản, lưới ô, kiểm tra chạm.

export const FONT = 'system-ui, -apple-system, Roboto, "Noto Sans", "Segoe UI", Arial, sans-serif';
export const EMOJI_FONT = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';

// Màu dễ phân biệt (kèm tên tiếng Anh để hiện gợi ý)
export const COLORS = [
  { name: 'red', hex: '#e53935' }, { name: 'blue', hex: '#1e88e5' }, { name: 'green', hex: '#43a047' },
  { name: 'yellow', hex: '#fdd835' }, { name: 'purple', hex: '#8e24aa' }, { name: 'orange', hex: '#fb8c00' },
];
export const SHAPES = ['circle', 'square', 'triangle', 'star', 'diamond', 'hexagon', 'heart', 'cross'];

export function paper(g, W, H, color = '#fffaf0') {
  g.fillStyle = color;
  g.fillRect(0, 0, W, H);
  // vân giấy rất nhẹ
  g.fillStyle = 'rgba(120,90,50,.035)';
  for (let y = 0; y < H; y += 24) g.fillRect(0, y, W, 2);
}

export function rr(g, x, y, w, h, r, fill, stroke, lw = 6) {
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.lineWidth = lw; g.strokeStyle = stroke; g.stroke(); }
}

// Chữ căn giữa; tự co cho vừa maxW (nếu có)
export function txt(g, s, x, y, size, color = '#2b2118', { weight = 'bold', align = 'center', maxW, font = FONT, stroke } = {}) {
  s = String(s);
  let px = size;
  g.font = `${weight} ${px}px ${font}`;
  if (maxW) while (px > 12 && g.measureText(s).width > maxW) { px -= 2; g.font = `${weight} ${px}px ${font}`; }
  g.textAlign = align;
  g.textBaseline = 'middle';
  if (stroke) { g.lineWidth = Math.max(4, px / 10); g.strokeStyle = stroke; g.lineJoin = 'round'; g.strokeText(s, x, y); }
  g.fillStyle = color;
  g.fillText(s, x, y);
  return px;
}

export const emoji = (g, s, x, y, size) => txt(g, s, x, y + size * 0.06, size, '#000', { weight: 'normal', font: EMOJI_FONT });

// Hình cơ bản tâm (cx, cy) bán kính r
export function shape(g, kind, cx, cy, r, fill, { stroke = '#2b2118', lw = Math.max(3, r * 0.09), rot = 0 } = {}) {
  g.save();
  g.translate(cx, cy);
  g.rotate(rot);
  g.beginPath();
  const poly = (n, r0 = r, a0 = -Math.PI / 2) => {
    for (let i = 0; i < n; i++) {
      const a = a0 + (i / n) * Math.PI * 2;
      g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r0, Math.sin(a) * r0);
    }
    g.closePath();
  };
  switch (kind) {
    case 'circle': g.arc(0, 0, r, 0, Math.PI * 2); break;
    case 'square': g.roundRect(-r * 0.85, -r * 0.85, r * 1.7, r * 1.7, r * 0.15); break;
    case 'triangle': g.moveTo(0, -r); g.lineTo(r * 0.95, r * 0.75); g.lineTo(-r * 0.95, r * 0.75); g.closePath(); break;
    case 'diamond': g.moveTo(0, -r); g.lineTo(r * 0.75, 0); g.lineTo(0, r); g.lineTo(-r * 0.75, 0); g.closePath(); break;
    case 'hexagon': poly(6, r, 0); break;
    case 'star':
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i / 10) * Math.PI * 2, rr0 = i % 2 ? r * 0.45 : r;
        g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr0, Math.sin(a) * rr0);
      }
      g.closePath();
      break;
    case 'heart':
      g.moveTo(0, r * 0.85);
      g.bezierCurveTo(-r * 1.3, -r * 0.05, -r * 0.6, -r * 1.05, 0, -r * 0.4);
      g.bezierCurveTo(r * 0.6, -r * 1.05, r * 1.3, -r * 0.05, 0, r * 0.85);
      break;
    case 'cross': {
      const a = r * 0.34;
      g.moveTo(-a, -r); g.lineTo(a, -r); g.lineTo(a, -a); g.lineTo(r, -a); g.lineTo(r, a); g.lineTo(a, a);
      g.lineTo(a, r); g.lineTo(-a, r); g.lineTo(-a, a); g.lineTo(-r, a); g.lineTo(-r, -a); g.lineTo(-a, -a); g.closePath();
      break;
    }
    default: g.arc(0, 0, r, 0, Math.PI * 2);
  }
  g.fillStyle = fill; g.fill();
  if (stroke) { g.lineWidth = lw; g.strokeStyle = stroke; g.lineJoin = 'round'; g.stroke(); }
  g.restore();
}

// Mũi tên chỉ hướng dir ('left'|'right'|'up'|'down') tâm (cx, cy), cỡ r
export function arrow(g, dir, cx, cy, r, fill = '#2b2118') {
  const rot = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 }[dir];
  g.save(); g.translate(cx, cy); g.rotate(rot);
  g.beginPath();
  g.moveTo(r, 0); g.lineTo(0, -r * 0.8); g.lineTo(0, -r * 0.32); g.lineTo(-r, -r * 0.32);
  g.lineTo(-r, r * 0.32); g.lineTo(0, r * 0.32); g.lineTo(0, r * 0.8); g.closePath();
  g.fillStyle = fill; g.fill();
  g.restore();
}

// Lưới cols × rows ô vuông, căn giữa trong vùng (x, y, w, h)
export function grid(cols, rows, { x = 0, y = 0, w, h, gap = 0.12 } = {}) {
  const size = Math.min(w / (cols + (cols - 1) * gap), h / (rows + (rows - 1) * gap));
  const step = size * (1 + gap);
  const x0 = x + (w - (cols * size + (cols - 1) * size * gap)) / 2;
  const y0 = y + (h - (rows * size + (rows - 1) * size * gap)) / 2;
  const cells = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const cx = x0 + c * step, cy = y0 + r * step;
    cells.push({ i: cells.length, r, c, x: cx, y: cy, w: size, h: size, cx: cx + size / 2, cy: cy + size / 2 });
  }
  return cells;
}

// Ô chứa điểm (x, y), hoặc null. pad: nới vùng chạm thêm (theo tỉ lệ cỡ ô)
export function hit(cells, x, y, pad = 0.06) {
  return cells.find((c) => {
    const p = c.w * pad;
    return x >= c.x - p && x <= c.x + c.w + p && y >= c.y - p && y <= c.y + c.h + p;
  }) ?? null;
}

// Hàng ngang n ô đều nhau (cho thẻ, ô chữ...)
export const row = (n, { y, w, h, W, gap = 0.15 }) => grid(n, 1, { x: (W - w) / 2, y, w, h, gap });

// Vẽ dấu ✓ / ✗ lớn trên một ô
export function mark(g, ok, cx, cy, r) {
  g.save();
  g.lineWidth = r * 0.22; g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = ok ? '#2e7d32' : '#c62828';
  g.beginPath();
  if (ok) { g.moveTo(cx - r * 0.6, cy); g.lineTo(cx - r * 0.15, cy + r * 0.45); g.lineTo(cx + r * 0.65, cy - r * 0.5); }
  else { g.moveTo(cx - r * 0.5, cy - r * 0.5); g.lineTo(cx + r * 0.5, cy + r * 0.5); g.moveTo(cx + r * 0.5, cy - r * 0.5); g.lineTo(cx - r * 0.5, cy + r * 0.5); }
  g.stroke();
  g.restore();
}

// Tiện ích ngẫu nhiên dùng chung cho logic (nhận rnd để test được)
export const rint = (rnd, a, b) => a + Math.floor(rnd() * (b - a + 1));
export const pick = (rnd, xs) => xs[Math.floor(rnd() * xs.length)];
export function shuffle(rnd, xs) {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export const sample = (rnd, xs, n) => shuffle(rnd, xs).slice(0, n);
