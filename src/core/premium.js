// Khoá trò chơi theo gói trả phí: mỗi kỹ năng mở 2 trò miễn phí, các trò còn lại có ổ khoá
// (chạm vào thì hiện bảng "Mở khoá toàn bộ"). Mua và kiểm tra gói: billing.js.
import { GAMES, gameInfo } from './catalog.js';
import { buyPremium, canBuy, isPremium, loadOffer, refreshPremium } from './billing.js';
import { tr } from './i18n.js';

export { canBuy, isPremium, refreshPremium };

const WEB_PRICE = '49.000đ'; // chỉ bản web (không hỏi được giá); app luôn lấy giá thật từ Google Play
const FREE_PER_SKILL = 2;
const STORE_URL = 'https://play.google.com/store/apps/details?id=com.renluyennao.app';

// 2 trò đầu tiên của mỗi kỹ năng trong catalog
const FREE = new Set(GAMES.filter((g) =>
  GAMES.filter((x) => x.skill === g.skill).indexOf(g) < FREE_PER_SKILL).map((g) => g.key));

export const isFreeGame = (key) => FREE.has(key);
export const isLocked = (key) => !isPremium() && !isFreeGame(key);

// Số trò đang mở / tổng của một kỹ năng
export const skillFreeCount = (skill) =>
  [GAMES.filter((g) => g.skill === skill && !isLocked(g.key)).length, GAMES.filter((g) => g.skill === skill).length];

let lastFocus = null; // nút đã mở bảng: đóng bảng thì trả con trỏ về đó

// Nút Back của Android đóng bảng bằng cách bấm #pay-close (MainActivity.java)
function closePaywall() {
  document.removeEventListener('keydown', onKey);
  for (const id of ['paywall', 'paywall-back']) document.getElementById(id)?.remove();
  if (lastFocus?.isConnected) lastFocus.focus();
  lastFocus = null;
}

// Escape đóng bảng; Tab chỉ đi vòng trong bảng
function onKey(e) {
  if (e.key === 'Escape') { closePaywall(); return; }
  if (e.key !== 'Tab') return;
  const box = document.getElementById('paywall');
  const items = [...box.querySelectorAll('button:not(:disabled), a[href]')];
  const at = items.indexOf(document.activeElement);
  if (e.shiftKey ? at <= 0 : at === items.length - 1) {
    e.preventDefault();
    items.at(e.shiftKey ? -1 : 0).focus();
  }
}

const MESSAGES = {
  pending: () => tr('Payment is being processed. The games unlock once Google Play confirms it.', 'Đang chờ thanh toán. Trò chơi sẽ mở khi Google Play xác nhận.'),
  unavailable: () => tr('Google Play cannot sell this plan right now. Please try again later.', 'Google Play chưa bán được gói này. Vui lòng thử lại sau.'),
  error: () => tr('Payment did not go through. Check your connection and try again.', 'Chưa thanh toán được. Kiểm tra mạng rồi thử lại.'),
  noprice: () => tr('Could not get the price from Google Play. Check your connection and try again.', 'Chưa lấy được giá từ Google Play. Kiểm tra mạng rồi thử lại.'),
  none: () => tr('No active plan found on this Google Play account.', 'Không thấy gói nào còn hiệu lực trên tài khoản Google Play này.'),
};

// Bảng mở khoá. key: trò vừa chạm (có thể bỏ trống); onUnlock: gọi khi gói đã có hiệu lực
export function showPaywall(key, onUnlock = () => {}) {
  closePaywall();
  lastFocus = document.activeElement;
  const g = key && gameInfo(key);
  const back = document.createElement('div');
  back.id = 'paywall-back';
  back.className = 'paywall-back';
  back.onclick = closePaywall;
  const box = document.createElement('section');
  box.id = 'paywall';
  box.className = 'panel glass paywall';
  box.tabIndex = -1;
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-labelledby', 'pay-title');
  const native = canBuy();
  const buyLabel = native ? tr('Unlock', 'Mở khoá') : tr('Get the app', 'Tải ứng dụng');
  box.innerHTML = `
    <h1 id="pay-title">🔓 ${tr('Unlock all games', 'Mở khoá toàn bộ')}</h1>
    <p class="sub">${g ? tr(`“${g.title}” is in the paid plan. `, `“${g.title}” thuộc gói trả phí. `) : ''}${
      tr(`All ${GAMES.length} games, instead of ${FREE.size} free ones, with no ads.`, `Chơi đủ ${GAMES.length} trò thay vì ${FREE.size}, không quảng cáo.`)}</p>
    <p class="pay-price"><span id="pay-price">${native ? '…' : WEB_PRICE}</span><small>/${tr('month', 'tháng')}</small></p>
    <p class="note">${native
      ? tr('Renews every month until you cancel. Cancel anytime in Google Play.', 'Tự gia hạn mỗi tháng cho đến khi bạn huỷ. Huỷ bất cứ lúc nào trong Google Play.')
      : tr('The plan is sold in the Android app and unlocks games there.', 'Gói được bán trong app Android và mở khoá trò chơi trên app đó.')}</p>
    <p id="pay-msg" class="note" role="alert" hidden></p>
    <button id="pay-buy" class="big primary">${buyLabel}</button>
    <div class="row">
      ${native ? `<button id="pay-restore" class="ghost small">${tr('Already bought', 'Đã mua rồi')}</button>` : ''}
      <button id="pay-close" class="ghost small">${tr('Not now', 'Để sau')}</button>
    </div>
    <p class="pay-links"><a href="cai-dat.html#dieu-khoan">${tr('Plan terms', 'Điều khoản gói')}</a>
      <a href="cai-dat.html#quyen-rieng-tu">${tr('Privacy', 'Quyền riêng tư')}</a></p>`;
  document.body.append(back, box);
  document.addEventListener('keydown', onKey);
  box.focus();

  const $ = (id) => box.querySelector(`#${id}`);
  const say = (kind) => { $('pay-msg').textContent = MESSAGES[kind](); $('pay-msg').hidden = false; };
  const run = async (btn, work) => {
    const label = btn.textContent;
    const buttons = [$('pay-buy'), $('pay-restore')];
    buttons.forEach((b) => { b.disabled = true; });
    btn.textContent = tr('Please wait…', 'Vui lòng chờ…');
    $('pay-msg').hidden = true;
    const result = await work();
    btn.textContent = label;
    buttons.forEach((b) => { b.disabled = false; });
    if (result === 'ok') { closePaywall(); onUnlock(); } else if (result !== 'cancel') say(result);
  };

  $('pay-close').onclick = closePaywall;
  // Đang ở trang Cài đặt thì liên kết chỉ đổi #: phải đóng bảng mới thấy nội dung
  box.querySelectorAll('.pay-links a').forEach((a) => a.addEventListener('click', closePaywall));
  if (!native) {
    $('pay-buy').onclick = () => window.open(STORE_URL, '_blank', 'noopener');
    return;
  }
  $('pay-buy').onclick = (e) => run(e.currentTarget, buyPremium);
  $('pay-restore').onclick = (e) => run(e.currentTarget, () => refreshPremium().then((ok) => (ok ? 'ok' : 'none'), () => 'error'));
  // Không có giá thật thì ẩn dòng giá, không đoán
  const noPrice = (kind) => { box.querySelector('.pay-price').hidden = true; if ($('pay-msg').hidden) say(kind); };
  loadOffer().then((o) => {
    if (o?.priceString) $('pay-price').textContent = o.priceString;
    else noPrice('unavailable');
  }).catch(() => noPrice('noprice'));
}
