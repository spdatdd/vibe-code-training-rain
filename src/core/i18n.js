// Ngôn ngữ giao diện: 'vi' (mặc định) hoặc 'en'. Đọc một lần khi tải trang; đổi ngôn ngữ thì trang tự tải lại.
const KEY = 'ren-luyen-nao:settings';

function readLang() {
  // Chạy test bằng Node: có thể đặt globalThis.__LANG để thử từng ngôn ngữ
  if (typeof globalThis.__LANG === 'string') return globalThis.__LANG;
  try {
    const st = JSON.parse(globalThis.localStorage?.getItem(KEY) ?? 'null');
    return st?.lang === 'en' ? 'en' : 'vi';
  } catch { return 'vi'; }
}

export const LANG = readLang();
export const VI = LANG === 'vi';
// tr('English', 'Tiếng Việt') → chuỗi theo ngôn ngữ đang chọn
export const tr = (en, vi) => (VI ? vi : en);

// Dịch phần HTML tĩnh: phần tử có data-vi (nội dung) / data-vi-label (aria-label + title)
export function localizeDom(root = globalThis.document) {
  if (!root) return;
  root.documentElement && (root.documentElement.lang = LANG);
  if (!VI) return;
  root.querySelectorAll('[data-vi]').forEach((el) => { el.innerHTML = el.dataset.vi; });
  root.querySelectorAll('[data-vi-label]').forEach((el) => {
    el.setAttribute('aria-label', el.dataset.viLabel);
    el.title = el.dataset.viLabel;
  });
  root.querySelectorAll('[data-vi-title]').forEach((el) => { el.title = el.dataset.viTitle; });
}
