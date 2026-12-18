// Khoá trò chơi theo gói trả phí: mỗi kỹ năng mở 2 game miễn phí, các game còn lại có ổ khoá
// (chạm vào thì hiện bảng thanh toán 99.000đ/tháng). Bài tập hôm nay luôn chơi được.
import { GAMES, gameInfo } from './catalog.js';
import { loadStore, saveStore } from './store.js';
import { tr } from './i18n.js';

export const PREMIUM_KEY = 'premium';
export const PREMIUM_PRICE = 99000; // đồng/tháng
export const FREE_PER_SKILL = 2;

// Đã mua gói? (giá trị do cửa hàng ứng dụng xác nhận ghi vào đây)
export const isPremium = () => loadStore(PREMIUM_KEY).active === true;

// Mở tạm gói (dùng khi thanh toán xong; chưa nối cửa hàng nên chỉ lưu trên máy)
export function unlockPremium() {
  saveStore(PREMIUM_KEY, { active: true, since: new Date().toISOString() });
}

// 2 game miễn phí đầu tiên của mỗi kỹ năng (bài tập và Tiến bộ vẫn giữ mọi game)
const FREE = new Set(GAMES.filter((g, i, arr) =>
  arr.filter((x) => x.skill === g.skill).indexOf(g) < FREE_PER_SKILL).map((g) => g.key));

export const isFreeGame = (key) => FREE.has(key);
export const isLocked = (key) => !isPremium() && !isFreeGame(key);

// Số game mở khoá / tổng của một kỹ năng
export const skillFreeCount = (skill) =>
  [GAMES.filter((g) => g.skill === skill && isFreeGame(g.key)).length, GAMES.filter((g) => g.skill === skill).length];

export const priceText = () => `${PREMIUM_PRICE.toLocaleString('vi-VN')}đ`;

// Đóng bảng thanh toán (nút Đóng hoặc chạm nền tối)
function closePaywall() {
  const box = document.getElementById('paywall');
  const back = document.getElementById('paywall-back');
  if (box) box.hidden = true;
  if (back) back.hidden = true;
}

// Bảng thanh toán: mở từ thẻ có ổ khoá; bấm "Đóng" hoặc chạm nền để tắt
export function showPaywall(key) {
  const g = gameInfo(key);
  let back = document.getElementById('paywall-back');
  if (!back) {
    back = document.createElement('div');
    back.id = 'paywall-back';
    back.className = 'paywall-back';
    back.onclick = () => closePaywall();
    document.body.appendChild(back);
  }
  let box = document.getElementById('paywall');
  if (!box) {
    box = document.createElement('section');
    box.id = 'paywall';
    box.className = 'panel glass paywall';
    box.hidden = true;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    document.body.appendChild(box);
  }
  back.hidden = false;
  const title = tr('Unlock the full game pack', 'Mở khoá trọn bộ trò chơi');
  box.innerHTML = `
    <h2 class="big-ico" role="img" aria-label="Locked" title="Locked">🔒</h2>
    <h1>${title}</h1>
    <p class="sub">${g ? tr(`“${g.title}” is part of the paid pack.`, `“${g.title}” thuộc gói trả phí.`) : ''}
      ${tr('Each skill keeps 2 free games.', 'Mỗi kỹ năng vẫn giữ 2 trò miễn phí.')}</p>
    <p class="pay-price">${priceText()}<small>/ ${tr('month', 'tháng')}</small></p>
    <ul class="pay-list">
      <li>${tr('All locked games in every skill', 'Mở hết các trò đang khoá ở mọi kỹ năng')}</li>
      <li>${tr('Cancel anytime', 'Huỷ gia hạn bất kỳ lúc nào')}</li>
    </ul>
    <div class="row">
      <button id="pay-close" class="big ghost icon-btn" aria-label="${tr('Close', 'Đóng')}" title="${tr('Close', 'Đóng')}">✕<small class="cap">${tr('Close', 'Đóng')}</small></button>
      <button id="pay-buy" class="big primary icon-btn" aria-label="${tr('Subscribe', 'Đăng ký')}" title="${tr('Subscribe', 'Đăng ký')}">💳<small class="cap">${tr('Subscribe', 'Đăng ký')}</small></button>
    </div>`;
  box.hidden = false;
  box.querySelector('#pay-close').onclick = () => closePaywall();
  box.onclick = (e) => { if (e.target === box) closePaywall(); };
  box.querySelector('#pay-buy').onclick = () => {
    // Chưa nối Google Play Billing: báo người dùng thay vì trừ tiền
    alert(tr('Online payment is not connected yet. Please come back soon!',
      'Cổng thanh toán chưa được kết nối. Vui lòng quay lại sau!'));
  };
}
