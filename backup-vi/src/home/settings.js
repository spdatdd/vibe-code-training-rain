// Trang Cài đặt: các nhóm nút to, chạm là áp dụng và lưu ngay.
import { loadSettings, saveSettings, applySettings, DEFAULT_SETTINGS } from '../core/settings.js';

const GROUPS = [
  // opts: [giá trị, icon hiển thị, tên đọc cho trình đọc màn hình]
  { key: 'size', icon: '🔠', title: 'Cỡ chữ', opts: [['md', '<span style="font-size:.8em">A</span>', 'Vừa'], ['lg', 'A', 'Lớn'], ['xl', '<span style="font-size:1.35em">A</span>', 'Rất lớn']] },
  { key: 'contrast', icon: '◐', title: 'Tương phản', opts: [[false, '✕', 'Tắt'], [true, '✓', 'Bật']] },
  { key: 'sound', icon: '🔊', title: 'Âm thanh', opts: [[true, '🔊', 'Bật'], [false, '🔇', 'Tắt']] },
  { key: 'motion', icon: '✨', title: 'Hiệu ứng', opts: [['more', '✨✨✨', 'Nhiều'], ['less', '✨', 'Ít']] },
  { key: 'slow', icon: '⏱', title: 'Tốc độ', opts: [[false, '🐇', 'Thường'], [true, '🐢', 'Chậm']] },
];

function render() {
  const st = loadSettings();
  document.getElementById('settings').innerHTML = GROUPS.map((g) => `
    <div class="set-row">
      <div class="set-title" title="${g.title}"><span class="set-ico" role="img" aria-label="${g.title}">${g.icon}</span><span class="set-name">${g.title}</span></div>
      <div class="seg" role="radiogroup" aria-label="${g.title}">
        ${g.opts.map(([v, icon, name]) => `<button role="radio" aria-checked="${st[g.key] === v}" class="${st[g.key] === v ? 'on' : ''}"
          aria-label="${name}" title="${name}" data-k="${g.key}" data-v='${JSON.stringify(v)}'>${icon}<small class="cap">${name}</small></button>`).join('')}
      </div>
    </div>`).join('');
  document.querySelectorAll('.seg button').forEach((b) => {
    b.onclick = () => {
      saveSettings({ ...loadSettings(), [b.dataset.k]: JSON.parse(b.dataset.v) });
      render();
    };
  });
}

applySettings();
render();
document.getElementById('reset').onclick = () => { saveSettings({ ...DEFAULT_SETTINGS }); render(); };
