// Lưu tiến trình từng game trên trình duyệt (localStorage). Lỗi thì bỏ qua.
import { soundOn } from './settings.js';

const PREFIX = 'ren-luyen-nao:';

export function loadStore(key) {
  try { return JSON.parse(localStorage.getItem(PREFIX + key)) || {}; } catch { return {}; }
}

export function saveStore(key, data) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(data)); } catch { /* bị chặn thì thôi */ }
}

// Âm thanh phản hồi nhẹ bằng WebAudio
let ctx = null;
export function beep(correct) {
  if (!soundOn()) return;
  try {
    ctx = ctx || new AudioContext();
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.value = correct ? 880 : 220;
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.4);
  } catch { /* không có âm thanh cũng không sao */ }
}

export function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}
