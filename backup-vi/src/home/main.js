// Trang chủ: khối "Bài tập hôm nay", lịch 7 ngày, thẻ 5 game có màu + hình riêng.
import { GAMES, gameInfo, appIcon } from '../core/catalog.js';
import { loadStore } from '../core/store.js';
import { loadDaily, nextDailyGame, lastDays } from '../core/daily.js';

import { applySettings } from '../core/settings.js';

const $ = (id) => document.getElementById(id);
applySettings();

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
    const lbl = d.done.length ? 'Chơi tiếp' : 'Bắt đầu';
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

// Lưới icon như màn hình điện thoại; kỷ lục là huy hiệu nhỏ
function renderCards() {
  $('cards').innerHTML = GAMES.map((g) => {
    const best = loadStore(g.key).best || 0;
    return `<a class="tile" href="games/${g.key}.html" aria-label="${g.title}">${appIcon(g)}
      ${best ? `<span class="badge">★ ${best}</span>` : ''}<span class="name">${g.short}</span></a>`;
  }).join('');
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
