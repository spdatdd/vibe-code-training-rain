// Quảng cáo AdMob (chỉ chạy trong app Android; trình duyệt không làm gì).
// - Banner thích ứng: hiện dưới thanh tab ở trang chủ / Tiến bộ / Cài đặt.
// - KHÔNG dùng quảng cáo toàn màn hình / video tự bật (người dùng là người lớn tuổi, dễ bị rối).
// - Người mua gói mở khoá toàn bộ (isPremium) không thấy quảng cáo nào.
// ĐANG DÙNG MÃ TEST của Google (tiền sẽ không về). Khi có tài khoản AdMob thật:
//   1) thay App ID trong android/app/src/main/AndroidManifest.xml
//   2) thay AD_UNITS bên dưới + đổi TESTING = false
import { Capacitor } from '@capacitor/core';
import { AdMob, BannerAdPluginEvents, BannerAdPosition, BannerAdSize } from '@capacitor-community/admob';
import { loadStore, saveStore } from './store.js';
import { isPremium } from './billing.js';

const TESTING = true; // false khi đã thay App ID + mã đơn vị quảng cáo thật

export const AD_UNITS = {
  banner: 'ca-app-pub-3940256099942544/9214589741', // TEST: banner thích ứng
};

const HEIGHT_KEY = 'ad-height';
const DEFAULT_HEIGHT = 60; // lần đầu chưa biết banner cao bao nhiêu

const isNative = () => Capacitor.isNativePlatform?.() && Capacitor.getPlatform?.() === 'android';

let ready = null; // Promise khởi tạo, dùng chung trong một trang

// Xin đồng ý theo luật từng vùng (Google UMP; nơi không yêu cầu thì không hiện gì).
// Trả true nếu được phép tải quảng cáo.
async function askConsent() {
  try {
    let info = await AdMob.requestConsentInfo();
    if (!info.canRequestAds && info.isConsentFormAvailable) info = { ...info, ...await AdMob.showConsentForm() };
    return info.canRequestAds === true;
  } catch {
    return TESTING; // mất mạng / chưa tạo thông báo đồng ý trên AdMob: chỉ quảng cáo thử mới được chạy tiếp
  }
}

function init() {
  if (!isNative()) return Promise.resolve(false);
  if (ready) return ready;
  ready = (async () => {
    try {
      if (!(await askConsent())) return false;
      await AdMob.initialize({ initializeForTesting: TESTING });
      return true;
    } catch {
      return false;
    }
  })();
  return ready;
}

// Banner ở đáy màn hình; noBanner=true thì gỡ (vào trang chơi game cho đỡ phân tâm).
// Banner là view native, còn nguyên khi WebView chuyển trang, nên luôn gỡ chứ không dựa vào biến JS của trang.
// Vì vậy cũng phải chừa chỗ cho nó NGAY khi mở trang: chờ quảng cáo tải lại thì thanh tab nằm dưới banner cả giây.
export async function setupBanner(noBanner = false) {
  if (!isNative()) return;
  try {
    if (noBanner || isPremium()) {
      if (!noBanner) reserveSpace(0);
      await AdMob.removeBanner();
      return;
    }
    reserveSpace(loadStore(HEIGHT_KEY).px ?? DEFAULT_HEIGHT);
    if (!(await init())) { reserveSpace(0); return; }
    // Không tải được quảng cáo thì plugin cũng báo cao 0
    await AdMob.addListener(BannerAdPluginEvents.SizeChanged, ({ height }) => reserveSpace(height));
    if (isPremium()) return; // vừa mua / khôi phục gói trong lúc chờ khởi tạo
    // Banner còn từ trang trước: dùng tiếp, không tải lại (AdMob tự làm mới theo chu kỳ)
    const { height } = await AdMob.getBannerSize();
    if (height > 0) { reserveSpace(height); return; }
    await AdMob.showBanner({
      adId: AD_UNITS.banner,
      adSize: BannerAdSize.ADAPTIVE_BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: 0,
      isTesting: TESTING,
    });
  } catch { reserveSpace(0); /* không có quảng cáo thì thôi */ }
}

// Chừa chỗ dưới trang để banner không che thanh tab / nút (0 = không có banner); nhớ lại cho trang sau
function reserveSpace(height) {
  const px = Math.round(height || 0);
  document.documentElement.style.setProperty('--ad-offset', `${px}px`);
  document.body.classList.toggle('has-banner', px > 0);
  saveStore(HEIGHT_KEY, { px });
}

// Trang Cài đặt: nơi luật yêu cầu thì hiện nút đổi lựa chọn đồng ý quảng cáo
export async function setupPrivacyOptions(btn) {
  if (!isNative() || isPremium()) return;
  await init(); // chờ hộp hỏi đồng ý (nếu có) xong đã
  try {
    const info = await AdMob.requestConsentInfo();
    if (info.privacyOptionsRequirementStatus !== 'REQUIRED') return;
    btn.hidden = false;
    btn.onclick = () => AdMob.showPrivacyOptionsForm().catch(() => {});
  } catch { /* không hỏi được thì ẩn nút */ }
}
