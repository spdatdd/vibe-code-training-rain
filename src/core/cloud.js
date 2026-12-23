// Đăng nhập Google + đồng bộ tiến trình chơi lên Firestore (chỉ trong app Android – Capacitor).
// Dữ liệu: document `brainTraining/{uid}` = { email, displayName, progress, updatedAt },
// progress = { <khoá localStorage bỏ tiền tố>: dữ liệu } cho mọi game.
// Trên trình duyệt thường (mở file html) không có đăng nhập; app vẫn chạy offline như cũ.
import { Capacitor, registerPlugin } from '@capacitor/core';
import { GAMES } from './catalog.js';
import { loadStore, saveStore } from './store.js';
import { tr } from './i18n.js';
import { mergeProgress } from './merge.js';
import { clearOwner, switchOwner } from './owner.js';

const COLLECTION = 'brainTraining';
const META_KEY = 'cloud-meta';
// Gọi plugin native trực tiếp (không kéo Firebase Web SDK vào bundle)
const Auth = registerPlugin('FirebaseAuthentication');
const Store = registerPlugin('FirebaseFirestore');

export const cloudAvailable = () => Capacitor.isNativePlatform() && Capacitor.isPluginAvailable('FirebaseAuthentication');

export const cloud = {
  user: null, // { uid, email, displayName, photoUrl }
  ready: false,
  busy: false,
  status: 'idle', // idle | syncing | synced | error
  lastSyncAt: loadStore(META_KEY).lastSyncAt || 0,
  error: '',
};

const listeners = new Set();
let onMerged = null;
let timer = null;
let running = null;

// Gọi fn(cloud) mỗi khi trạng thái đổi; trả hàm huỷ
export function onCloudChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
const notify = () => listeners.forEach((fn) => fn(cloud));

const syncKeys = () => GAMES.map((g) => g.key);
const stableJson = (v) => JSON.stringify(v, (_, x) => (x && typeof x === 'object' && !Array.isArray(x)
  ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, x[k]])) : x));

function localProgress() {
  const out = {};
  for (const k of syncKeys()) {
    const v = loadStore(k);
    if (Object.keys(v).length) out[k] = v;
  }
  return out;
}

function normUser(u) {
  if (!u?.uid) return null;
  return { uid: u.uid, email: u.email || '', displayName: u.displayName || u.email || tr('Google user', 'Người dùng Google'), photoUrl: u.photoUrl || '' };
}

function errText(err) {
  const msg = String(err?.message || err || '');
  const m = msg.toLowerCase();
  if (m.includes('cancel') || m.includes('12501')) return tr('Sign-in was cancelled.', 'Bạn đã huỷ đăng nhập.');
  if (m.includes('10:') || m.includes('developer_error') || m.includes('sha')) {
    return tr('Firebase setup is missing (SHA-1 or google-services.json).', 'Thiếu cấu hình Firebase (SHA-1 hoặc google-services.json).');
  }
  if (m.includes('network') || m.includes('offline') || m.includes('unavailable')) {
    return tr('No internet. Progress is kept on this phone and will sync later.', 'Không có mạng. Tiến trình vẫn lưu trên máy, sẽ đồng bộ sau.');
  }
  if (m.includes('storage full')) return tr('This phone is out of storage for the app.', 'Bộ nhớ của ứng dụng trên máy đã đầy.');
  if (m.includes('permission')) return tr('Firestore rules do not allow saving.', 'Firestore chưa cho phép ghi (kiểm tra Security Rules).');
  return msg || tr('Could not reach Google.', 'Không kết nối được Google.');
}

async function readRemote(uid) {
  const res = await Store.getDocument({ reference: `${COLLECTION}/${uid}` });
  return res?.snapshot?.data?.progress || null;
}

async function writeRemote(uid, progress) {
  await Store.setDocument({
    reference: `${COLLECTION}/${uid}`,
    // JSON: bỏ undefined (Firestore không nhận)
    data: JSON.parse(JSON.stringify({
      email: cloud.user?.email || '',
      displayName: cloud.user?.displayName || '',
      progress,
      updatedAt: Date.now(),
    })),
    merge: false, // ghi đè cả document: đã gộp ở máy trước khi ghi
  });
}

// Đọc cloud → gộp với máy → lưu lại máy (nếu khác) → ghi cloud
export function syncNow() {
  if (!cloud.user?.uid) return Promise.resolve(false);
  if (running) return running;
  running = (async () => {
    cloud.status = 'syncing';
    cloud.error = '';
    notify();
    let changed = false;
    try {
      const uid = cloud.user.uid;
      // Tài khoản khác lần trước: cất tiến trình người trước, không gộp vào tài khoản này
      changed = switchOwner(uid, syncKeys(), loadStore, saveStore);
      const remote = await readRemote(uid);
      // Đọc máy SAU khi chờ mạng để không mất thay đổi vừa xảy ra
      const local = localProgress();
      const merged = remote ? mergeProgress(local, remote) : local;
      for (const [k, v] of Object.entries(merged)) {
        if (!syncKeys().includes(k)) continue; // khoá của bản app cũ: để nguyên trên cloud
        if (stableJson(v) !== stableJson(local[k])) { saveStore(k, v); changed = true; }
      }
      const needsWrite = remote ? stableJson(merged) !== stableJson(remote) : Object.keys(merged).length > 0;
      if (needsWrite) await writeRemote(uid, merged);
      cloud.status = 'synced';
      cloud.lastSyncAt = Date.now();
      saveStore(META_KEY, { lastSyncAt: cloud.lastSyncAt });
      notify();
      if (changed) onMerged?.();
      return true;
    } catch (err) {
      cloud.status = 'error';
      cloud.error = errText(err);
      notify();
      if (changed) onMerged?.();
      return false;
    } finally {
      running = null;
    }
  })();
  return running;
}

// Gọi sau khi lưu kết quả ván: gom lại rồi đồng bộ sau 1 giây
export function scheduleSync() {
  if (!cloud.user?.uid) return;
  clearTimeout(timer);
  timer = setTimeout(syncNow, 1000);
}

export async function signIn() {
  if (cloud.busy || !cloudAvailable()) return false;
  cloud.busy = true;
  cloud.error = '';
  notify();
  try {
    let res;
    try {
      res = await Auth.signInWithGoogle();
    } catch (e) {
      // Máy không có tài khoản cho Credential Manager → mở hộp chọn tài khoản Google kiểu cũ
      const m = String(e?.message || e).toLowerCase();
      if (m.includes('no credential') || m.includes('nocredential')) res = await Auth.signInWithGoogle({ useCredentialManager: false });
      else throw e;
    }
    cloud.user = normUser(res?.user);
    cloud.busy = false;
    notify();
    if (cloud.user) await syncNow();
    return !!cloud.user;
  } catch (err) {
    cloud.busy = false;
    cloud.error = errText(err);
    notify();
    return false;
  }
}

export async function signOut() {
  if (cloud.busy) return false;
  clearTimeout(timer);
  cloud.busy = true;
  notify();
  try {
    await Auth.signOut();
    cloud.user = null;
    cloud.status = 'idle';
    return true;
  } catch (err) {
    cloud.error = errText(err);
    return false;
  } finally {
    cloud.busy = false;
    notify();
  }
}

// Xoá tài khoản (Google Play yêu cầu): xác nhận lại đăng nhập Google đúng tài khoản đang dùng
// (tránh mất dữ liệu Firestore khi huỷ re-auth hoặc xoá nhầm tài khoản khác), rồi xoá Firestore và Firebase Auth.
// Tiến trình trên máy này vẫn giữ (người dùng có thể đặt lại riêng).
export async function deleteAccount() {
  if (cloud.busy || !cloud.user?.uid) return false;
  const uid = cloud.user.uid;
  clearTimeout(timer);
  cloud.busy = true;
  cloud.error = '';
  notify();
  try {
    await running?.catch(() => {});
    const res = await Auth.signInWithGoogle({ useCredentialManager: false });
    const reauthUser = normUser(res?.user);
    if (!reauthUser || reauthUser.uid !== uid) {
      if (reauthUser) cloud.user = reauthUser;
      throw new Error(tr('Please sign in with the same Google account to delete it.', 'Hãy đăng nhập đúng tài khoản Google cần xoá.'));
    }
    await Store.deleteDocument({ reference: `${COLLECTION}/${uid}` });
    await Auth.deleteUser();
    clearOwner(saveStore);
    cloud.user = null;
    cloud.status = 'idle';
    cloud.lastSyncAt = 0;
    saveStore(META_KEY, {});
    return true;
  } catch (err) {
    cloud.error = errText(err);
    return false;
  } finally {
    cloud.busy = false;
    notify();
  }
}

// Gọi 1 lần mỗi trang. sync: đồng bộ ngay nếu đã đăng nhập. merged: chạy khi dữ liệu máy vừa được cập nhật từ cloud.
export async function initCloud({ sync = false, merged = null } = {}) {
  onMerged = merged;
  if (cloudAvailable()) {
    try {
      const res = await Auth.getCurrentUser();
      cloud.user = normUser(res?.user);
    } catch (err) {
      cloud.error = errText(err);
    }
  }
  cloud.ready = true;
  notify();
  if (sync && cloud.user) syncNow();
}
