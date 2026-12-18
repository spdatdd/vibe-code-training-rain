// Trang chủ: khối "Bài tập hôm nay", lịch 7 ngày, thẻ 5 game có màu + hình riêng.
import { tr, localizeDom } from '../core/i18n.js';
import { GAMES, gameInfo, appIcon, skillIcon, skillName } from '../core/catalog.js';
import { loadStore } from '../core/store.js';
import { loadDaily, nextDailyGame, lastDays } from '../core/daily.js';

import { applySettings } from '../core/settings.js';
import { initCloud } from '../core/cloud.js';
import { setupBanner } from '../core/ads.js';
import { isLocked, showPaywall, skillFreeCount } from '../core/premium.js';

const $ = (id) => document.getElementById(id);
applySettings();
localizeDom();

// Lịch 7 ngày: ngày đã xong bài tập có dấu ✓, không phạt ngày bỏ
export const weekHtml = () => `<div class="week">${lastDays().map((d) =>
  `<div class="day ${d.done ? 'done' : ''}"><span>${d.label}</span><b>${d.done ? '✓' : '·'}</b></div>`).join('')}</div>`;

function renderDaily() {
  const d = loadDaily();
  const next = nextDailyGame(d);
  $('daily-progress').textContent = `${d.done.length}/${d.games.length}`;
  $('daily-games').innerHTML = d.games.map((k) => {
    const g = gameInfo(k);
    const done = d.done.includes(k);
    return `<div class="tile ${done ? 'done' : ''}">${appIcon(g)}${done ? '<span class="check">✓</span>' : ''}
      <span class="name">${g.short}</span></div>`;
  }).join('');
  const btn = $('daily-start');
  if (next) {
    btn.href = `games/${next}.html?bai-tap=1`;
    const lbl = d.done.length ? tr('Continue', 'Chơi tiếp') : tr('Start', 'Bắt đầu');
    btn.innerHTML = `▶<small class="cap">${lbl}</small>`;
    btn.setAttribute('aria-label', lbl);
    btn.title = btn.getAttribute('aria-label');
    btn.hidden = false;
    $('daily-done').hidden = true;
  } else {
    btn.hidden = true;
    $('daily-done').hidden = false;
  }
  $('daily-week').innerHTML = weekHtml();
}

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
  $('cards').querySelectorAll('[data-lock]').forEach((b) => { b.onclick = () => showPaywall(b.dataset.lock); });
}

// Màn chúc mừng khi vừa xong cả bài tập (?xong=1)
function maybeCongrats() {
  if (!new URLSearchParams(location.search).has('xong') || nextDailyGame(loadDaily())) return;
  $('congrats-week').innerHTML = weekHtml();
  $('congrats').hidden = false;
  $('congrats-close').onclick = () => {
    $('congrats').hidden = true;
    history.replaceState(null, '', 'index.html');
  };
}

renderDaily();
renderCards();
maybeCongrats();
// Đã đăng nhập Google: đồng bộ khi mở trang chủ, có dữ liệu mới từ máy khác thì vẽ lại
initCloud({ sync: true, merged: () => { renderDaily(); renderCards(); } });
setupBanner(); // banner AdMob dưới thanh tab (chỉ trong app Android)
