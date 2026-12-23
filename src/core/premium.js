// Khoá trò chơi theo gói trả phí: mỗi kỹ năng mở 2 trò miễn phí, các trò còn lại có ổ khoá
// (chạm vào thì hiện bảng "Mở khoá toàn bộ"). Mua và kiểm tra gói: billing.js.
import { GAMES, gameInfo } from './catalog.js';
import { buyPremium, canBuy, isPremium, loadOffer, refreshPremium } from './billing.js';
import { tr } from './i18n.js';

export { canBuy, isPremium, refreshPremium };

const PRICE_TEXT = '49.000đ'; // hiện khi chưa lấy được giá thật từ Google Play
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

function closePaywall() {
  for (const id of ['paywall', 'paywall-back']) document.getElementById(id)?.remove();
}

const MESSAGES = {
  pending: () => tr('Payment is being processed. The games unlock once Google Play confirms it.', 'Đang chờ thanh toán. Trò chơi sẽ mở khi Google Play xác nhận.'),
  unavailable: () => tr('Google Play cannot sell this plan right now. Please try again later.', 'Google Play chưa bán được gói này. Vui lòng thử lại sau.'),
  error: () => tr('Payment did not go through. Check your connection and try again.', 'Chưa thanh toán được. Kiểm tra mạng rồi thử lại.'),
  none: () => tr('No active plan found on this Google Play account.', 'Không thấy gói nào còn hiệu lực trên tài khoản Google Play này.'),
};

// Bảng mở khoá. key: trò vừa chạm (có thể bỏ trống); onUnlock: gọi khi gói đã có hiệu lực
export function showPaywall(key, onUnlock = () => {}) {
  closePaywall();
  const g = key && gameInfo(key);
  const back = document.createElement('div');
  back.id = 'paywall-back';
  back.className = 'paywall-back';
  back.onclick = closePaywall;
  const box = document.createElement('section');
  box.id = 'paywall';
  box.className = 'panel glass paywall';
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  box.setAttribute('aria-labelledby', 'pay-title');
  const native = canBuy();
  const buyLabel = native ? tr('Unlock', 'Mở khoá') : tr('Get the app', 'Tải ứng dụng');
  box.innerHTML = `
    <h1 id="pay-title">🔓 ${tr('Unlock all games', 'Mở khoá toàn bộ')}</h1>
    <p class="sub">${g ? tr(`“${g.title}” is in the paid plan. `, `“${g.title}” thuộc gói trả phí. `) : ''}${
      tr(`All ${GAMES.length} games, instead of ${FREE.size} free ones, with no ads.`, `Chơi đủ ${GAMES.length} trò thay vì ${FREE.size}, không quảng cáo.`)}</p>
    <p class="pay-price"><span id="pay-price">${PRICE_TEXT}</span><small>/${tr('month', 'tháng')}</small></p>
    <p class="note">${native
      ? tr('Renews every month until you cancel. Cancel anytime in Google Play.', 'Tự gia hạn mỗi tháng cho đến khi bạn huỷ. Huỷ bất cứ lúc nào trong Google Play.')
      : tr('The plan is sold in the Android app and unlocks games there.', 'Gói được bán trong app Android và mở khoá trò chơi trên app đó.')}</p>
    <p id="pay-msg" class="note" role="alert" hidden></p>
    <button id="pay-buy" class="big primary">${buyLabel}</button>
    <div class="row">
      ${native ? `<button id="pay-restore" class="ghost small">${tr('Already bought', 'Đã mua rồi')}</button>` : ''}
      <button id="pay-close" class="ghost small">${tr('Not now', 'Để sau')}</button>
    </div>`;
  document.body.append(back, box);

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
  if (!native) {
    $('pay-buy').onclick = () => window.open(STORE_URL, '_blank', 'noopener');
    return;
  }
  $('pay-buy').onclick = (e) => run(e.currentTarget, buyPremium);
  $('pay-restore').onclick = (e) => run(e.currentTarget, () => refreshPremium().then((ok) => (ok ? 'ok' : 'none'), () => 'error'));
  loadOffer().then((o) => { if (o?.priceString) $('pay-price').textContent = o.priceString; }).catch(() => {});
}
