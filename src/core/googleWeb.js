// Đăng nhập Google trên trình duyệt (Google Identity Services) – chỉ dùng cho trang Cài đặt web.
// Cần mã khách hàng OAuth loại Web: điền vào google-web-client.json (để trống thì thẻ chỉ hiện hướng dẫn).
// Tài khoản được lưu trên máy này; đồng bộ tiến trình chỉ có trong app Android (src/core/cloud.js).
import { loadStore, saveStore } from './store.js';

const KEY = 'google-user';
export const googleUser = () => loadStore(KEY).email ? loadStore(KEY) : null;

// Mã khách hàng: đọc file cấu hình (không có thì bỏ qua, không chặn trang)
export async function clientId() {
  if (location.protocol === 'file:') return ''; // file:// không dùng OAuth được
  try {
    const r = await fetch('google-web-client.json', { cache: 'no-store' });
    return (await r.json()).clientId || '';
  } catch { return ''; }
}

// Tải thư viện Google rồi vẽ nút chuẩn của Google vào ô #gsi-btn
export function renderGoogleButton(el, id, onUser) {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.async = true;
    s.onerror = () => reject(new Error('Google sign-in failed to load'));
    s.onload = () => {
      const gid = window.google?.accounts?.id;
      if (!gid) return reject(new Error('Google sign-in unavailable'));
      gid.initialize({
        client_id: id,
        callback: (res) => {
          // Chỉ giải mã phần thông tin hiển thị (JWT) – không xác thực, không gửi đi đâu
          try {
            const p = JSON.parse(decodeURIComponent(escape(atob(res.credential.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')))));
            const u = { email: p.email || '', displayName: p.name || p.email || '', photoUrl: p.picture || '' };
            saveStore(KEY, u);
            onUser(u);
          } catch { /* mã lỗi thì thôi */ }
        },
      });
      gid.renderButton(el, { theme: 'outline', size: 'large', shape: 'pill', text: 'signin_with', locale: 'vi', width: 320 });
      resolve(true);
    };
    document.head.appendChild(s);
  });
}

export function signOutGoogle() {
  try { window.google?.accounts?.id?.disableAutoSelect(); } catch { /* chưa tải thì thôi */ }
  saveStore(KEY, {});
}
