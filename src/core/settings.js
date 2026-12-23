// Cài đặt dễ dùng cho người lớn tuổi: cỡ chữ, tương phản cao, âm thanh, chế độ chậm. Lưu localStorage.
const KEY = 'ren-luyen-nao:settings';
// motion: 'more' (nhiều hiệu ứng) | 'less' (ít); mặc định theo cài đặt giảm chuyển động của máy
const reduce = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
// Cỡ chữ mặc định theo cỡ chữ hệ thống Android (MainActivity.java ghi vào 'sys-font'; web không có → Vừa)
function sysSize() {
  try {
    const f = +localStorage.getItem('ren-luyen-nao:sys-font');
    return f >= 1.3 ? 'xl' : f >= 1.15 ? 'lg' : 'md';
  } catch { return 'md'; }
}
// lang: 'vi' (mặc định) | 'en'
export const DEFAULT_SETTINGS = { lang: 'vi', size: sysSize(), contrast: false, sound: true, slow: false, motion: reduce() ? 'less' : 'more' };

export function loadSettings() {
  try { return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return { ...DEFAULT_SETTINGS }; }
}

export function saveSettings(st) {
  try { localStorage.setItem(KEY, JSON.stringify(st)); } catch { /* bị chặn thì thôi */ }
  applySettings(st);
}

// Gắn lớp CSS lên <html>: fs-lg / fs-xl (cỡ chữ), hc (tương phản cao)
export function applySettings(st = loadSettings()) {
  const c = document.documentElement.classList;
  c.toggle('fs-lg', st.size === 'lg');
  c.toggle('fs-xl', st.size === 'xl');
  c.toggle('hc', !!st.contrast);
  c.toggle('less-motion', st.motion === 'less');
  document.documentElement.lang = st.lang === 'en' ? 'en' : 'vi';
}

// Hệ số thời gian: chế độ chậm cho thêm 50% thời gian, vật chạy chậm lại
export const timeScale = () => (loadSettings().slow ? 1.5 : 1);
export const soundOn = () => loadSettings().sound;
// Biên độ chuyển động nền cho cảnh 3D: 1 = đầy đủ, 0.3 = nhẹ
let motionCache = null;
export const motionAmp = () => (motionCache ??= loadSettings().motion === 'less' ? 0.3 : 1);
export const lessMotion = () => loadSettings().motion === 'less';
