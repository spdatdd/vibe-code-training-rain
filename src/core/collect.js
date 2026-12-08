// Thu câu trả lời bằng cách chạm trên bảng (dùng cho game BoardScene).
import { timeScale } from './settings.js';
import { hit } from './draw2d.js';

// Chờ một lần chạm vào một ô trong cells (hoặc bấm nút). limitMs: giới hạn giờ (nhân chế độ chậm).
// Trả về { value: chỉ số ô | giá trị nút | null nếu hết giờ, rt }
export async function tapOnce(scene, ui, cells, { limitMs, buttons = [] } = {}) {
  ui.setButtons(buttons);
  ui.setMode(limitMs ? 'answer' : 'free');
  scene.onTap = (x, y) => {
    const c = hit(cells, x, y);
    if (c) ui.input('answer', c.i);
  };
  const r = await ui.waitInput('answer', limitMs ? limitMs * timeScale() : undefined, limitMs ? ui.bar() : undefined);
  scene.onTap = null;
  return r;
}

// Chạm nhiều lần: mỗi lần chạm/bấm gọi step(value) → trả về true để kết thúc.
// Dùng cho game nhiều bước (gõ số, xếp đĩa, trượt ô...). Không giới hạn giờ trừ khi có limitMs.
export async function tapMany(scene, ui, cells, step, { limitMs, buttons = [] } = {}) {
  ui.setButtons(buttons);
  ui.setMode(limitMs ? 'answer' : 'free');
  let rtTotal = 0;
  const deadline = limitMs ? limitMs * timeScale() : 0;
  for (;;) {
    scene.onTap = (x, y) => {
      const c = typeof cells === 'function' ? cells(x, y) : hit(cells, x, y);
      if (c !== null && c !== undefined) ui.input('answer', typeof c === 'object' ? c.i : c);
    };
    const left = deadline ? Math.max(1, deadline - rtTotal) : undefined;
    // Thanh thời gian thể hiện tổng giờ còn lại của cả lượt (không đầy lại sau mỗi lần chạm)
    const bar = ui.bar();
    const proxy = deadline && { style: { set transform(v) { bar.style.transform = `scaleX(${parseFloat(v.slice(7)) * (left / deadline)})`; } } };
    const r = await ui.waitInput('answer', left, proxy || undefined);
    rtTotal += r.rt;
    scene.onTap = null;
    if (r.value === null) return { timeout: true, rt: rtTotal };
    if (await step(r.value)) return { timeout: false, rt: rtTotal };
  }
}
