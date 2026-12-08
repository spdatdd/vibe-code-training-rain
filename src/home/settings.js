// Trang Cài đặt: các nhóm nút to, chạm là áp dụng và lưu ngay.
import { tr, LANG, localizeDom } from '../core/i18n.js';
import { loadSettings, saveSettings, applySettings, DEFAULT_SETTINGS } from '../core/settings.js';

const GROUPS = [
  { key: 'lang', icon: '🌐', title: tr('Language', 'Ngôn ngữ'), opts: [['vi', '<b>VI</b>', 'Tiếng Việt'], ['en', '<b>EN</b>', 'English']] },
  // opts: [giá trị, icon hiển thị, tên đọc cho trình đọc màn hình]
  { key: 'size', icon: '🔠', title: tr('Text size', 'Cỡ chữ'), opts: [['md', '<span style="font-size:.8em">A</span>', tr('Medium', 'Vừa')], ['lg', 'A', tr('Large', 'Lớn')], ['xl', '<span style="font-size:1.35em">A</span>', tr('Extra large', 'Rất lớn')]] },
  { key: 'contrast', icon: '◐', title: tr('Contrast', 'Tương phản'), opts: [[false, '✕', tr('Off', 'Tắt')], [true, '✓', tr('On', 'Bật')]] },
  { key: 'sound', icon: '🔊', title: tr('Sound', 'Âm thanh'), opts: [[true, '🔊', tr('On', 'Bật')], [false, '🔇', tr('Off', 'Tắt')]] },
  { key: 'motion', icon: '✨', title: tr('Effects', 'Hiệu ứng'), opts: [['more', '✨✨✨', tr('More', 'Nhiều')], ['less', '✨', tr('Less', 'Ít')]] },
  { key: 'slow', icon: '⏱', title: tr('Speed', 'Tốc độ'), opts: [[false, '🐇', tr('Normal', 'Thường')], [true, '🐢', tr('Slow', 'Chậm')]] },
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
      // Đổi ngôn ngữ: tải lại trang để mọi chữ đổi theo
      if (loadSettings().lang !== LANG) { location.reload(); return; }
      render();
    };
  });
}

applySettings();
localizeDom();
render();
document.getElementById('reset').onclick = () => { saveSettings({ ...DEFAULT_SETTINGS }); if (DEFAULT_SETTINGS.lang !== LANG) location.reload(); else render(); };
