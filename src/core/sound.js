// Hiệu ứng âm thanh tổng hợp bằng WebAudio (không cần file âm thanh, chạy cả offline/APK).
// Âm nhẹ, ấm, không chói – hợp người lớn tuổi. Tắt được trong Cài đặt (settings.sound).
import { soundOn } from './settings.js';

let ctx = null;
let master = null;

function audio() {
  if (!soundOn()) return null;
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      // Nén nhẹ để nhiều tiếng chồng nhau không bị rè
      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -18;
      comp.ratio.value = 4;
      master = ctx.createGain();
      master.gain.value = 0.9;
      master.connect(comp).connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

// Điện thoại chỉ cho phát tiếng sau lần chạm đầu: mở khoá AudioContext ở lần chạm đầu tiên
if (typeof window !== 'undefined') {
  const unlock = () => {
    const c = audio();
    if (c) {
      // phát một mẫu im lặng để iOS/Android mở loa
      const b = c.createBuffer(1, 1, 22050), s = c.createBufferSource();
      s.buffer = b; s.connect(master); s.start();
    }
    window.removeEventListener('pointerdown', unlock, true);
    window.removeEventListener('keydown', unlock, true);
  };
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);
}

// Một nốt: tần số f (Hz), bắt đầu sau at giây, dài dur giây. slide: trượt tới tần số khác.
function tone(f, { at = 0, dur = 0.25, type = 'sine', vol = 0.18, slide, attack = 0.012 } = {}) {
  const c = audio();
  if (!c) return;
  const t = c.currentTime + at;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

// Tiếng chuông: nốt chính + bồi âm quãng tám nhỏ cho trong trẻo
function bell(f, at = 0, dur = 0.5, vol = 0.16) {
  tone(f, { at, dur, vol, type: 'sine' });
  tone(f * 2, { at, dur: dur * 0.6, vol: vol * 0.25, type: 'sine' });
  tone(f * 3, { at, dur: dur * 0.35, vol: vol * 0.08, type: 'triangle' });
}

// Tiếng xì ngắn (nhiễu trắng lọc) – cho tiếng "vút" khi bắt đầu
function whoosh(at = 0, dur = 0.35, vol = 0.08) {
  const c = audio();
  if (!c) return;
  const t = c.currentTime + at;
  const n = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, n, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  src.buffer = buf;
  f.type = 'bandpass'; f.Q.value = 1.2;
  f.frequency.setValueAtTime(400, t);
  f.frequency.exponentialRampToValueAtTime(3000, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.4);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t);
  src.stop(t + dur + 0.02);
}

// Nốt nhạc (Hz)
const N = { C5: 523.25, D5: 587.33, E5: 659.25, G5: 783.99, A5: 880, C6: 1046.5, E6: 1318.5, G6: 1568, A4: 440, E4: 329.63, C4: 261.63, G4: 392 };

export const sfx = {
  // Chạm / bấm nút: tiếng "tách" rất ngắn
  tap: () => tone(1200, { dur: 0.05, vol: 0.06, type: 'triangle', slide: 900, attack: 0.003 }),
  // Đúng: hai nốt chuông đi lên
  correct: () => { bell(N.E5, 0, 0.35); bell(N.A5, 0.09, 0.5); },
  // Gần đúng: một nốt chuông
  partial: () => bell(N.E5, 0, 0.4, 0.13),
  // Sai: tiếng "bùm" trầm, mềm, không chói
  wrong: () => { tone(N.E4 * 0.75, { dur: 0.32, vol: 0.16, type: 'triangle', slide: 150 }); tone(196, { at: 0.02, dur: 0.28, vol: 0.06, type: 'sine', slide: 110 }); },
  // Hết giờ lượt: hai tiếng tích nhỏ
  timeout: () => { tone(660, { dur: 0.08, vol: 0.08, type: 'square' }); tone(520, { at: 0.14, dur: 0.12, vol: 0.07, type: 'square' }); },
  // Lên cấp: hợp âm rải đi lên
  levelUp: () => [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => bell(f, i * 0.09, 0.45, 0.13)),
  // Bắt đầu ván
  start: () => { whoosh(0, 0.3, 0.06); bell(N.G5, 0.18, 0.3, 0.12); bell(N.C6, 0.3, 0.45, 0.12); },
  // Đếm ngược 5 giây cuối
  tick: (last = false) => tone(last ? 1000 : 800, { dur: 0.06, vol: 0.07, type: 'square', attack: 0.003 }),
  // Tạm dừng / chơi tiếp
  pause: () => tone(N.G5, { dur: 0.18, vol: 0.09, slide: N.C5 }),
  resume: () => tone(N.C5, { dur: 0.18, vol: 0.09, slide: N.G5 }),
  // Hết ván: hợp âm ngắn mở màn kết quả (sau đó từng ngôi sao kêu)
  finish: () => { whoosh(0, 0.25, 0.05); bell(N.C5, 0.05, 0.5, 0.1); bell(N.G5, 0.05, 0.5, 0.07); },
  // Sao hiện ở màn kết quả (i = 1..3, cao dần)
  star: (i) => bell([N.G5, N.C6, N.E6][i - 1] ?? N.C6, 0, 0.5, 0.12),
  // Kỷ lục mới: chuỗi lấp lánh
  record: () => [N.C6, N.E6, N.G6, N.E6, N.G6].forEach((f, i) => tone(f, { at: i * 0.07, dur: 0.3, vol: 0.07, type: 'sine' })),
  // Thử tiếng (trang Cài đặt)
  preview: () => { bell(N.E5, 0, 0.35); bell(N.A5, 0.09, 0.5); },
};
