// Trang Cài đặt: các nhóm nút to, chạm là áp dụng và lưu ngay.
import { tr, LANG, localizeDom } from '../core/i18n.js';
import { loadSettings, saveSettings, applySettings, DEFAULT_SETTINGS } from '../core/settings.js';
import { sfx } from '../core/sound.js';
import { cloud, cloudAvailable, deleteAccount, initCloud, onCloudChange, signIn, signOut, syncNow } from '../core/cloud.js';
import { clientId, googleUser, renderGoogleButton, signOutGoogle } from '../core/googleWeb.js';
import { setupBanner } from '../core/ads.js';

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
      if (b.dataset.k === 'sound' && loadSettings().sound) sfx.preview(); // bật lại thì phát thử
      render();
    };
  });
}

applySettings();
localizeDom();
render();
document.getElementById('reset').onclick = () => { saveSettings({ ...DEFAULT_SETTINGS }); if (DEFAULT_SETTINGS.lang !== LANG) location.reload(); else render(); };

// Thẻ Tài khoản Google: chỉ hiện trong app Android (có plugin Firebase)
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
function renderAccount(c) {
  const box = document.getElementById('account');
  if (!cloudAvailable()) { box.hidden = true; return; }
  box.hidden = false;
  const title = `<div class="set-title"><span class="set-ico" role="img" aria-hidden="true">☁️</span><span class="set-name">${tr('Google account & sync', 'Tài khoản Google & đồng bộ')}</span></div>`;
  const err = c.error ? `<p class="acc-err" role="alert">⚠️ ${esc(c.error)}</p>` : '';
  if (!c.ready) { box.innerHTML = title + `<p class="acc-note">…</p>`; return; }
  if (!c.user) {
    box.innerHTML = title + `<p class="acc-note">${tr('Sign in to keep your progress safe and use it on other phones.', 'Đăng nhập để giữ tiến trình an toàn và dùng được trên máy khác.')}</p>
      <button id="acc-in" class="big primary" ${c.busy ? 'disabled' : ''}>G&nbsp; ${c.busy ? tr('Signing in…', 'Đang đăng nhập…') : tr('Sign in with Google', 'Đăng nhập Google')}</button>` + err;
    document.getElementById('acc-in').onclick = () => signIn();
    return;
  }
  const u = c.user;
  const when = c.lastSyncAt ? new Date(c.lastSyncAt).toLocaleString(LANG === 'en' ? 'en-US' : 'vi-VN', { dateStyle: 'short', timeStyle: 'short' }) : '—';
  const status = { syncing: tr('Syncing…', 'Đang đồng bộ…'), synced: '✓ ' + tr('Synced', 'Đã đồng bộ'), error: '⚠️ ' + tr('Not synced', 'Chưa đồng bộ'), idle: '' }[c.status];
  box.innerHTML = title + `
    <div class="acc-user">${u.photoUrl ? `<img src="${esc(u.photoUrl)}" alt="" referrerpolicy="no-referrer">` : '<span class="acc-ava">👤</span>'}
      <div><b>${esc(u.displayName)}</b><small>${esc(u.email)}</small></div></div>
    <p class="acc-note">${status} · ${tr('Last sync', 'Lần cuối')}: ${when}</p>
    <div class="acc-btns">
      <button id="acc-sync" class="primary" ${c.status === 'syncing' || c.busy ? 'disabled' : ''}>🔄 ${tr('Sync now', 'Đồng bộ ngay')}</button>
      <button id="acc-out" class="ghost" ${c.busy ? 'disabled' : ''}>↩ ${tr('Sign out', 'Đăng xuất')}</button>
    </div>
    <button id="acc-del" class="acc-del" ${c.busy ? 'disabled' : ''}>🗑 ${tr('Delete account & cloud data', 'Xoá tài khoản và dữ liệu trên mạng')}</button>` + err;
  document.getElementById('acc-sync').onclick = () => syncNow();
  document.getElementById('acc-out').onclick = () => {
    if (confirm(tr('Sign out? Your progress stays on this phone.', 'Đăng xuất? Tiến trình vẫn được giữ trên máy này.'))) signOut();
  };
  document.getElementById('acc-del').onclick = async () => {
    if (!confirm(tr('Delete your account and the progress saved online? This cannot be undone. Progress on this phone is kept.',
      'Xoá tài khoản và tiến trình đã lưu trên mạng? Không thể hoàn tác. Tiến trình trên máy này vẫn được giữ.'))) return;
    if (await deleteAccount()) alert(tr('Your account and online data have been deleted.', 'Đã xoá tài khoản và dữ liệu trên mạng.'));
  };
}
onCloudChange(renderAccount);
renderAccount(cloud);
initCloud({ sync: true });
setupBanner(); // banner AdMob dưới thanh tab (chỉ trong app Android)

// Bản web (không có plugin Firebase): thẻ đăng nhập Google theo Google Identity Services
const titleG = `<div class="set-title"><span class="set-ico" role="img" aria-hidden="true">☁️</span><span class="set-name">${tr('Google account', 'Tài khoản Google')}</span></div>`;
function renderGoogleWeb(u) {
  const box = document.getElementById('account');
  if (cloudAvailable()) return; // app Android đã có thẻ ở trên
  box.hidden = false;
  if (u) {
    box.innerHTML = titleG + `
      <div class="acc-user">${u.photoUrl ? `<img src="${esc(u.photoUrl)}" alt="" referrerpolicy="no-referrer">` : '<span class="acc-ava">👤</span>'}
        <div><b>${esc(u.displayName)}</b><small>${esc(u.email)}</small></div></div>
      <p class="acc-note">${tr('Signed in on this device.', 'Đã đăng nhập trên máy này.')}</p>
      <div class="acc-btns"><button id="g-out" class="ghost">↩ ${tr('Sign out', 'Đăng xuất')}</button></div>`;
    document.getElementById('g-out').onclick = () => {
      if (confirm(tr('Sign out?', 'Đăng xuất?'))) { signOutGoogle(); renderGoogleWeb(null); }
    };
    return;
  }
  // Chưa đăng nhập: có mã khách hàng thì nút Google thật, chưa có thì hướng dẫn
  box.innerHTML = titleG + `<p class="acc-note">${tr('Sign in with Google to keep your progress with your account.',
    'Đăng nhập Google để gắn tiến trình với tài khoản của bạn.')}</p><div id="gsi-btn"></div>`;
  clientId().then((id) => {
    if (!id) {
      document.getElementById('gsi-btn').innerHTML =
        `<p class="acc-note">${tr('Google sign-in needs a Web client ID in google-web-client.json (served over http/https).',
          'Cần điền mã khách hàng OAuth loại Web vào google-web-client.json (mở qua http/https).')}</p>`;
      return;
    }
    renderGoogleButton(document.getElementById('gsi-btn'), id, (u) => renderGoogleWeb(u)).catch(() => {
      document.getElementById('gsi-btn').innerHTML = `<p class="acc-err">⚠️ ${tr('Could not load Google sign-in.', 'Không tải được đăng nhập Google.')}</p>`;
    });
  });
}
renderGoogleWeb(googleUser());
