// Trang chủ: lưới trò chơi theo thể loại, trò trả phí có ổ khoá.
import { tr, localizeDom } from '../core/i18n.js';
import { GAMES, gameInfo, appIcon, skillIcon, skillName } from '../core/catalog.js';
import { loadStore } from '../core/store.js';

import { applySettings } from '../core/settings.js';
import { initCloud } from '../core/cloud.js';
import { setupBanner } from '../core/ads.js';
import { isLocked, refreshPremium, showPaywall, skillFreeCount } from '../core/premium.js';

const $ = (id) => document.getElementById(id);
applySettings();
localizeDom();

// Game chia nhóm theo kỹ năng: mỗi nhóm có tiêu đề (icon + tên + số game) và lưới icon riêng; kỷ lục là huy hiệu nhỏ
function renderCards() {
  const tile = (g) => {
    const best = loadStore(g.key).best || 0;
    // Trò thuộc gói trả phí: có ổ khoá, chạm vào mở bảng thanh toán thay vì vào trò
    if (isLocked(g.key)) {
      return `<button class="tile locked" data-lock="${g.key}" aria-label="${g.title} – ${tr('locked', 'đang khoá')}">
        ${appIcon(g)}<span class="name">${g.short}</span>
        <span class="lock" role="img" aria-hidden="true">🔒</span></button>`;
    }
    return `<a class="tile" href="games/${g.key}.html" aria-label="${g.title}">${appIcon(g)}
      ${best ? `<span class="badge">★ ${best}</span>` : ''}<span class="name">${g.short}</span></a>`;
  };
  const skills = [...new Set(GAMES.map((g) => g.skill))];
  $('cards').innerHTML = skills.map((skill) => {
    const games = GAMES.filter((g) => g.skill === skill);
    const [free, all] = skillFreeCount(skill);
    // Nhóm còn trò khoá: tiêu đề ghi "mở 2/6" để người dùng hiểu vì sao có ổ khoá
    const lockN = free < all ? ` · ${tr('unlocked', 'mở')} ${free}/${all}` : '';
    return `<section class="group" style="--c:${games[0].color}">
      <h3 class="group-title"><span class="group-ico" aria-hidden="true">${skillIcon(skill)}</span>${skillName(skill)}${lockN}<span class="group-n" title="${games.length} ${tr('games', 'trò chơi')}">${games.length}</span></h3>
      <div class="grid">${games.map(tile).join('')}</div></section>`;
  }).join('');
  // Chạm thẻ đang khoá: mở bảng thanh toán
  $('cards').querySelectorAll('[data-lock]').forEach((b) => { b.onclick = () => showPaywall(b.dataset.lock, planChanged); });
}

// Gói đổi trạng thái: vẽ lại lưới, gỡ hoặc hiện lại banner
function planChanged() { renderCards(); setupBanner(); }

renderCards();
// Đã đăng nhập Google: đồng bộ khi mở trang chủ, có dữ liệu mới từ máy khác thì vẽ lại
initCloud({ sync: true, merged: renderCards });
// Hỏi Google Play gói còn hiệu lực không (không có mạng thì giữ trạng thái đã lưu)
const wasLocked = isLocked(GAMES.at(-1).key);
refreshPremium().then(() => { if (isLocked(GAMES.at(-1).key) !== wasLocked) planChanged(); }).catch(() => {});
// Mở thẳng trang của một trò đang khoá: runner đưa về đây kèm ?khoa=<key>
const lockedKey = new URLSearchParams(location.search).get('khoa');
if (lockedKey) {
  history.replaceState(null, '', 'index.html');
  if (gameInfo(lockedKey) && isLocked(lockedKey)) showPaywall(lockedKey, planChanged);
}
setupBanner(); // banner AdMob dưới thanh tab (chỉ trong app Android)
