// Lưu tiến trình từng game trên trình duyệt (localStorage). Lỗi thì bỏ qua.
import { sfx } from './sound.js';

const PREFIX = 'ren-luyen-nao:';

export function loadStore(key) {
  try { return JSON.parse(localStorage.getItem(PREFIX + key)) || {}; } catch { return {}; }
}

export function saveStore(key, data) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(data)); } catch { /* bị chặn thì thôi */ }
}

// Âm phản hồi đúng/sai (giữ tên cũ cho các game đang gọi)
export const beep = (correct) => (correct ? sfx.correct() : sfx.wrong());

export function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}
