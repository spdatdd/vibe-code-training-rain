// Quảng cáo AdMob (chỉ chạy trong app Android; trình duyệt không làm gì).
// - Banner thích ứng: hiện dưới thanh tab ở trang chủ / Tiến bộ / Cài đặt.
// - Interstitial: sau khi xong ván, cách nhau ít nhất INTERSTITIAL_GAP_MS.
// ĐANG DÙNG MÃ TEST của Google (tiền sẽ không về). Khi có tài khoản AdMob thật:
//   1) thay App ID trong android/app/src/main/AndroidManifest.xml
//   2) thay AD_UNITS bên dưới + đổi TESTING = false
import { Capacitor } from '@capacitor/core';
import { AdMob, BannerAdPluginEvents, BannerAdPosition, BannerAdSize } from '@capacitor-community/admob';
import { loadStore, saveStore } from './store.js';

const TESTING = true; // false khi đã thay App ID + mã đơn vị quảng cáo thật

export const AD_UNITS = {
  banner: 'ca-app-pub-3940256099942544/9214589741', // TEST: banner thích ứng
  interstitial: 'ca-app-pub-3940256099942544/1033173712', // TEST: interstitial
};

const LAST_INTERSTITIAL = 'admob-last-interstitial';
const INTERSTITIAL_GAP_MS = 90 * 1000; // giãn cách tối thiểu giữa 2 lần hiện

const isNative = () => Capacitor.isNativePlatform?.() && Capacitor.getPlatform?.() === 'android';

let ready = null; // Promise khởi tạo, dùng chung mọi trang
let bannerShown = false;
let interLoading = false;
let interReady = false;
let interRetry = 0;

function init() {
  if (!isNative()) return Promise.resolve(false);
  if (ready) return ready;
  ready = (async () => {
    try {
      await AdMob.initialize({ initializeForTesting: TESTING });
      AdMob.addListener(BannerAdPluginEvents.SizeChanged, (info) => {
        // Chừa chỗ dưới trang để banner không che thanh tab / nút
        document.documentElement.style.setProperty('--ad-offset', `${Math.round(info.height || 50)}px`);
        document.body.classList.add('has-banner');
      });
      AdMob.addListener(BannerAdPluginEvents.FailedToLoad, () => document.body.classList.remove('has-banner'));
      return true;
    } catch {
      return false;
    }
  })();
  return ready;
}

// Banner ở đáy màn hình; noBanner=true thì ẩn (vào trang chơi game cho đỡ phân tâm)
export async function setupBanner(noBanner = false) {
  if (!(await init())) return;
  try {
    if (noBanner) {
      if (bannerShown) { await AdMob.hideBanner(); bannerShown = false; document.body.classList.remove('has-banner'); }
      return;
    }
    if (bannerShown) return;
    // Trang trong thư mục games/ → ../index.html; trang gốc → index.html
    const isGame = /[\\/]games[\\/]/i.test(location.pathname);
    bannerShown = true;
    await AdMob.showBanner({
      adId: AD_UNITS.banner,
      adSize: BannerAdSize.ADAPTIVE_BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 0,
      isTesting: TESTING,
      npa: false,
      // GitHub Pages đặt app ở /<repo>/ ; file:// không chạy được quảng cáo nên bỏ trống
      adServerUrl: location.protocol.startsWith('http')
        ? new URL(isGame ? '../index.html' : 'index.html', location.href).origin
        : '',
    });
  } catch {
    bannerShown = false;
  }
}

// Gọi khi xong ván. before=false: hiện ngay; true: hiện sau, trước khi dời trang.
export function showInterstitial(before = false) {
  const go = async () => {
    if (!(await init())) return;
    const last = Number(loadStore(LAST_INTERSTITIAL).at || 0);
    if (Date.now() - last < INTERSTITIAL_GAP_MS) return;
    try {
      if (!interReady) await AdMob.prepareInterstitial({ adId: AD_UNITS.interstitial, isTesting: TESTING });
      interReady = false;
      await AdMob.showInterstitial();
      try { saveStore(LAST_INTERSTITIAL, { at: Date.now() }); } catch { /* bị chặn thì thôi */ }
      preloadInterstitial(); // nạp sẵn cái sau
    } catch {
      interReady = false;
      preloadInterstitial(); // thử lại nếu chưa quá 3 lần
    }
  };
  if (!before) { go(); return; }
  return go();
}

// Nạp sẵn interstitial trong lúc người chơi làm việc khác
export function preloadInterstitial() {
  if (interLoading || interReady || interRetry >= 3) return;
  interLoading = true;
  init().then(async (ok) => {
    if (!ok) { interLoading = false; return; }
    try {
      await AdMob.prepareInterstitial({ adId: AD_UNITS.interstitial, isTesting: TESTING });
      interReady = true;
    } catch {
      interRetry++;
    } finally {
      interLoading = false;
    }
  });
}
