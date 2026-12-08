import { sfx } from './sound.js';

// Đồng hồ có tạm dừng và chờ nhập liệu (nút / phím / hết giờ lượt).

export const clock = { paused: false, game: 0, trial: 0, last: 0 };

function tick(now) {
  // Khi tab bị ẩn/khoá màn hình, requestAnimationFrame ngừng chạy: quãng > 1,5 giây coi như
  // máy "ngủ", không cộng vào (tránh hết ván / hết lượt oan). Quãng ngắn hơn vẫn tính đủ để
  // máy chậm hoặc trình duyệt giảm khung hình (1–10 hình/giây) không làm đồng hồ chạy chậm.
  const gap = clock.last ? now - clock.last : 0;
  const dt = gap > 1500 ? 0 : gap;
  clock.last = now;
  if (!clock.paused) { clock.game += dt; clock.trial += dt; }
  requestAnimationFrame(tick);
}
export const startClock = () => requestAnimationFrame(tick);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Chờ ms mili-giây, không tính lúc tạm dừng
export async function wait(ms) {
  const end = clock.game + ms;
  while (clock.game < end) await sleep(30);
}

let pending = null; // { resolve, kind }

// kind: 'answer' | 'next'. limitMs: giới hạn thời gian (bỏ trống = chờ mãi). bar: thanh thời gian.
export function waitInput(kind, limitMs, bar) {
  return new Promise((resolve) => {
    pending = { resolve, kind };
    clock.trial = 0;
    if (!limitMs) return;
    const poll = () => {
      if (!pending || pending.resolve !== resolve) return;
      const left = Math.max(0, 1 - clock.trial / limitMs);
      if (bar) bar.style.transform = `scaleX(${left})`;
      if (left <= 0) { pending = null; resolve({ value: null, rt: limitMs }); return; }
      requestAnimationFrame(poll);
    };
    poll();
  });
}

export function input(kind, value) {
  if (!pending || pending.kind !== kind || clock.paused) return false;
  const p = pending;
  pending = null;
  if (kind === 'answer') sfx.tap(); // tiếng tách khi chạm/bấm được nhận
  p.resolve({ value, rt: clock.trial });
  return true;
}
